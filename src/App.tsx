import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyGameAction,
  Card,
  createInitialMatch,
  GameAction,
  MatchState,
} from './utils/trucoEngine';
import { BOT_PROFILES, BotPersonaId, decideBotMove } from './utils/trucoAI';
import { pickBotDialogue } from './utils/botDialogues';
import { soundFX } from './utils/soundEffects';
import { useMultiplayerSync } from './hooks/useMultiplayerSync';
import { CardSVG } from './components/CardSVG';
import { GameBoard } from './components/GameBoard';
import { BotAvatarSVG, AshtrayProp } from './components/TableProps';
import {
  BookOpen,
  Check,
  Copy,
  Mic,
  MicOff,
  Users,
  Volume2,
  VolumeX,
  X,
  ArrowLeft,
} from 'lucide-react';

type AppScreen = 'LOBBY' | 'BOT_GAME' | 'ONLINE_WAIT' | 'ONLINE_GAME';

const SHOWCASE_CARDS: Card[] = [
  { id: '1-espadas', suit: 'espadas', rank: 1, power: 14, envidoValue: 1 },
  { id: '1-bastos', suit: 'bastos', rank: 1, power: 13, envidoValue: 1 },
  { id: '1-oros', suit: 'oros', rank: 1, power: 8, envidoValue: 1 },
  { id: '1-copas', suit: 'copas', rank: 1, power: 8, envidoValue: 1 },
];

const BOT_ORDER: BotPersonaId[] = ['cheto', 'turro', 'villero', 'gaucho', 'mayor'];

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('LOBBY');
  const [targetScore, setTargetScore] = useState<15 | 30>(30);
  const [botPersona, setBotPersona] = useState<BotPersonaId>('turro');
  const [muted, setMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showRules, setShowRules] = useState(false);

  // Bot game state
  const [botMatch, setBotMatch] = useState<MatchState>(() => createInitialMatch(30, 'p1'));
  const [botQuote, setBotQuote] = useState<string | null>(null);
  const [isBotThinking, setIsBotThinking] = useState(false);

  // Online room state
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const {
    roomCode,
    localPlayer,
    roomStatus,
    roomState,
    errorMsg,
    transportConfig,
    createRoom,
    joinRoom,
    dispatchAction: dispatchOnlineAction,
    leaveRoom,
  } = useMultiplayerSync();

  const lastSoundEventRef = useRef<number>(0);

  // Check URL ?room= on first mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setJoinCodeInput(roomParam.toUpperCase());
    }
  }, []);

  // Warm up browser speech synthesis voices on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      soundFX.stopSpeech();
    };
  }, []);

  // Transition online wait -> online game when guest connects
  useEffect(() => {
    if (screen === 'ONLINE_WAIT' && roomStatus === 'CONNECTED' && roomState) {
      soundFX.playDeal();
      setScreen('ONLINE_GAME');
    }
  }, [screen, roomStatus, roomState]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    soundFX.setVoiceEnabled(next);
  };

  const triggerSoundForState = useCallback((next: MatchState, prevEventId: number) => {
    if (!next.lastEvent) {
      if (next.handNumber > 1 && prevEventId !== 0) {
        soundFX.playDeal();
      }
      return;
    }
    if (next.lastEvent.id === prevEventId) return;

    const ev = next.lastEvent;
    if (ev.type === 'card') {
      soundFX.playCardSlap();
    } else if (ev.type === 'canto') {
      soundFX.playCanto(ev.text.toLowerCase().includes('envido') ? 'envido' : 'truco');
    } else if (ev.type === 'response') {
      soundFX.playCanto(ev.text.toLowerCase().includes('no quiso') ? 'no_quiero' : 'quiero');
    } else if (ev.type === 'result' || ev.type === 'fold') {
      soundFX.playVictory(next.phase === 'GAME_OVER');
    }
  }, []);

  // Sound observer for Online mode
  useEffect(() => {
    if (screen !== 'ONLINE_GAME' || !roomState) return;
    const m = roomState.matchState;
    triggerSoundForState(m, lastSoundEventRef.current);
    lastSoundEventRef.current = m.lastEvent?.id ?? 0;
  }, [screen, roomState, triggerSoundForState]);

  const speakAndSetQuote = useCallback(
    (quote: string, persona: BotPersonaId) => {
      setBotQuote(quote);
      soundFX.speakBotLine(quote, persona);
    },
    []
  );

  const prevBotPhaseRef = useRef(botMatch.phase);
  const prevBotEventIdRef = useRef<number>(0);

  const startBotGame = (persona: BotPersonaId = botPersona) => {
    setBotPersona(persona);
    const fresh = createInitialMatch(targetScore, 'p1');
    prevBotPhaseRef.current = fresh.phase;
    prevBotEventIdRef.current = 0;
    setBotMatch(fresh);
    soundFX.playDeal();
    const introQuote = pickBotDialogue(persona, 'start');
    speakAndSetQuote(introQuote, persona);
    setScreen('BOT_GAME');
  };

  const handleBotGameAction = useCallback(
    (action: GameAction) => {
      if (action.type === 'NEXT_HAND') {
        soundFX.playDeal();
        setBotQuote(null);
      } else if (action.type === 'NEW_MATCH') {
        soundFX.playDeal();
        const intro = pickBotDialogue(botPersona, 'start');
        speakAndSetQuote(intro, botPersona);
      }

      setBotMatch((prev) => {
        const names = { p1: 'Vos', p2: BOT_PROFILES[botPersona].nickname };
        return applyGameAction(prev, action, names);
      });
    },
    [botPersona, speakAndSetQuote]
  );

  // Observe botMatch state transitions for sound effects & end-of-hand bot reactions
  useEffect(() => {
    if (screen !== 'BOT_GAME') return;
    triggerSoundForState(botMatch, prevBotEventIdRef.current);
    prevBotEventIdRef.current = botMatch.lastEvent?.id ?? 0;

    const prevPhase = prevBotPhaseRef.current;
    prevBotPhaseRef.current = botMatch.phase;

    if (
      (botMatch.phase === 'HAND_OVER' || botMatch.phase === 'GAME_OVER') &&
      prevPhase !== botMatch.phase &&
      botMatch.handWinner
    ) {
      const endEvent = botMatch.handWinner === 'p2' ? 'winHand' : 'loseHand';
      const endLine = pickBotDialogue(botPersona, endEvent);
      const timer = window.setTimeout(() => {
        speakAndSetQuote(endLine, botPersona);
      }, 260);
      return () => window.clearTimeout(timer);
    }
  }, [screen, botMatch, botPersona, speakAndSetQuote, triggerSoundForState]);

  // Bot automated turn loop
  useEffect(() => {
    if (screen !== 'BOT_GAME') return;
    if (
      botMatch.turn !== 'p2' ||
      botMatch.phase === 'HAND_OVER' ||
      botMatch.phase === 'GAME_OVER'
    ) {
      setIsBotThinking(false);
      return;
    }

    setIsBotThinking(true);
    const delay = 700 + Math.floor(Math.random() * 340);
    const timer = window.setTimeout(() => {
      const decision = decideBotMove(botMatch, 'p2', botPersona, botQuote);
      setIsBotThinking(false);
      if (decision) {
        if (decision.quote) {
          speakAndSetQuote(decision.quote, botPersona);
        }
        handleBotGameAction(decision.action);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [screen, botMatch, botPersona, botQuote, speakAndSetQuote, handleBotGameAction]);

  const handleCreateOnlineRoom = () => {
    const code = createRoom(targetScore, 'Anfitrión');
    setCopiedCode(false);
    setScreen('ONLINE_WAIT');
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());
  };

  const handleJoinOnlineRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = joinRoom(joinCodeInput, 'Invitado');
    if (ok) {
      setScreen('ONLINE_WAIT');
    }
  };

  const handleLeaveGame = () => {
    soundFX.stopSpeech();
    if (screen === 'ONLINE_WAIT' || screen === 'ONLINE_GAME') {
      leaveRoom();
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
    setScreen('LOBBY');
  };

  const copyRoomLink = () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    void navigator.clipboard?.writeText(url);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#160D09] text-[#F5EFE6]">
      {/* 3-Zone Top Navigation Bar */}
      <header className="w-full border-b border-[#6E4D2A]/35 bg-[#1B100B]/95 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-[1200px] mx-auto px-4 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={handleLeaveGame}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F5EFE6] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#EAB64D] transition-colors"
          >
            El Campito del Chacho
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-[#D6C3AA]">
            <button
              type="button"
              onClick={() => setShowRules(true)}
              className="hover:text-[#F5EFE6] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#D99B26]" />
              <span>Reglas y Baraja</span>
            </button>
            <button
              type="button"
              onClick={toggleVoice}
              className="hover:text-[#F5EFE6] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              aria-label={voiceEnabled ? 'Silenciar voz de rivales' : 'Activar voz de rivales'}
            >
              {voiceEnabled && !muted ? (
                <Mic className="w-4 h-4 text-[#D99B26]" />
              ) : (
                <MicOff className="w-4 h-4 text-[#C26D6D]" />
              )}
              <span className="hidden sm:inline">
                {voiceEnabled && !muted ? 'Voz' : 'Sin Voz'}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="hover:text-[#F5EFE6] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-[#C26D6D]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#D99B26]" />
              )}
              <span className="hidden sm:inline">{muted ? 'Sin Sonido' : 'Sonido'}</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            {screen === 'LOBBY' ? (
              <button
                type="button"
                onClick={() => startBotGame(botPersona)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Partida Rápida
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLeaveGame}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#342017] hover:bg-[#462B1F] border border-[#6E4D2A]/50 text-[#F5EFE6] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Salir de la Mesa
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center py-4 sm:py-6">
        {screen === 'LOBBY' && (
          <div className="w-full max-w-[1140px] mx-auto px-4 flex flex-col gap-8">
            {/* Hero & Showcase Split */}
            <section className="mahogany-frame rounded-2xl p-2 sm:p-3">
              <div className="baize-surface rounded-xl border border-[#D99B26]/25 p-6 sm:p-10 relative overflow-hidden">
                <div className="hidden lg:block absolute bottom-4 right-6 opacity-90">
                  <AshtrayProp />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="text-xs sm:text-sm text-[#EAB64D] font-medium">
                      Truco Argentino 1 vs 1 · Baraja Porteña
                    </div>
                    <h1
                      className="font-display text-3xl sm:text-5xl font-bold text-[#F5EFE6] leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      Mesa de madera, paño verde y cuatro palos de café.
                    </h1>
                    <p className="text-sm sm:text-base text-[#D3E0D7] leading-relaxed max-w-xl">
                      Jugá al Truco clásico con una baraja española ilustrada en cigarrillos,
                      porros de marihuana, ceniceros de bar y copitas de vino. Elegí a cuántos
                      puntos y sentate frente a la IA o abrí una sala online.
                    </p>

                    {/* Match Points Selector */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <span className="text-xs sm:text-sm text-[#D6C3AA] font-medium">
                        Modalidad:
                      </span>
                      <div className="inline-flex p-1 rounded-lg bg-[#160D09]/80 border border-[#6E4D2A]/50">
                        <button
                          type="button"
                          onClick={() => setTargetScore(15)}
                          className={`min-h-[38px] px-4 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            targetScore === 15
                              ? 'bg-[#D99B26] text-[#1A0F0A]'
                              : 'text-[#D6C3AA] hover:text-white'
                          }`}
                        >
                          A 15 Puntos
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetScore(30)}
                          className={`min-h-[38px] px-4 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            targetScore === 30
                              ? 'bg-[#D99B26] text-[#1A0F0A]'
                              : 'text-[#D6C3AA] hover:text-white'
                          }`}
                        >
                          A 30 (Malas y Buenas)
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Fanned Thematic Deck Showcase */}
                  <div className="lg:col-span-6 flex items-center justify-center py-4">
                    <div className="flex items-center justify-center -space-x-6 sm:-space-x-4">
                      {SHOWCASE_CARDS.map((c, idx) => (
                        <div
                          key={c.id}
                          style={{
                            transform: `rotate(${(idx - 1.5) * 8}deg) translateY(${
                              Math.abs(idx - 1.5) * 6
                            }px)`,
                          }}
                          className="transition-transform duration-200 hover:-translate-y-3"
                        >
                          <CardSVG card={c} size="md" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Game Modes: Single-Player vs Bot & Online Multiplayer */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Contra la IA */}
              <div className="lg:col-span-7 bg-[#23140E] border border-[#6E4D2A]/45 rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F5EFE6] mb-1">
                    Mano a Mano contra el Bar
                  </h2>
                  <p className="text-sm text-[#C7B39B]">
                    Elegí tu rival. Evalúan la fuerza de la mano, mienten en el Envido y cantan
                    Retruco cuando huelen miedo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BOT_ORDER.map((id) => {
                    const p = BOT_PROFILES[id];
                    const active = botPersona === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setBotPersona(id)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                          active
                            ? 'bg-[#321E15] border-[#D99B26]'
                            : 'bg-[#1B100B] border-[#6E4D2A]/40 hover:border-[#C8932B]/60'
                        }`}
                      >
                        <BotAvatarSVG persona={id} className="w-12 h-12" />
                        <div className="min-w-0">
                          <div className="font-display text-base font-bold text-[#F5EFE6] leading-tight">
                            {p.name}
                          </div>
                          <div className="text-xs font-medium text-[#EAB64D]">
                            {p.nickname}
                          </div>
                          <div className="text-xs text-[#C7B39B] leading-snug mt-0.5">
                            {p.tagline}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => startBotGame(botPersona)}
                  className="min-h-[48px] w-full px-6 py-3 rounded-xl bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] font-bold text-base transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sentarse frente a {BOT_PROFILES[botPersona].nickname} ({targetScore} pts)
                </button>
              </div>

              {/* Sala Online (2 Pestañas / Tiempo Real) */}
              <div className="lg:col-span-5 bg-[#23140E] border border-[#6E4D2A]/45 rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 text-[#EAB64D] text-xs font-medium mb-1">
                    <Users className="w-4 h-4" />
                    <span>
                      {transportConfig.provider === 'local_broadcast'
                        ? 'Sala Rápida (2 Pestañas / Tiempo Real)'
                        : `Sincronización vía ${transportConfig.provider}`}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#F5EFE6] mb-1">
                    Sala Online
                  </h2>
                  <p className="text-sm text-[#C7B39B]">
                    Creá una mesa y abrí otra pestaña con el código para probar un duelo en tiempo
                    real al instante.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCreateOnlineRoom}
                    className="min-h-[46px] w-full px-5 py-2.5 rounded-xl bg-[#342017] hover:bg-[#442A1E] border border-[#C8932B]/60 text-[#F5EFE6] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Crear Sala Nueva ({targetScore} pts)
                  </button>

                  <form onSubmit={handleJoinOnlineRoom} className="flex gap-2">
                    <input
                      type="text"
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                      placeholder="Código (ej. BAR-482)"
                      aria-label="Código de sala"
                      className="flex-1 min-h-[46px] px-3.5 rounded-xl bg-[#160D09] border border-[#6E4D2A]/60 text-sm text-[#F5EFE6] placeholder-[#8E7A66] focus:outline-none focus:border-[#D99B26] font-mono-tabular uppercase"
                    />
                    <button
                      type="submit"
                      className="min-h-[46px] px-5 rounded-xl bg-[#1F7A4C] hover:bg-[#258D58] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Entrar
                    </button>
                  </form>

                  {errorMsg && <p className="text-xs text-[#F29C9C]">{errorMsg}</p>}
                </div>
              </div>
            </section>
          </div>
        )}

        {screen === 'BOT_GAME' && (
          <GameBoard
            state={botMatch}
            viewer="p1"
            opponentName={BOT_PROFILES[botPersona].nickname}
            opponentAvatar={botPersona}
            dialogueQuote={botQuote}
            isOpponentThinking={isBotThinking}
            onAction={handleBotGameAction}
            onReturnToLobby={handleLeaveGame}
          />
        )}

        {screen === 'ONLINE_WAIT' && (
          <div className="max-w-lg mx-auto px-4 w-full">
            <div className="bg-[#23140E] border border-[#C8932B]/55 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5EFE6]">
                {localPlayer === 'p1' ? 'Mesa Preparada' : 'Conectando a la Mesa...'}
              </h2>
              <p className="text-sm text-[#C7B39B]">
                {localPlayer === 'p1'
                  ? 'Compartí este código o abrí el enlace en una segunda pestaña del navegador para empezar.'
                  : `Buscando la sala ${roomCode}...`}
              </p>

              {roomCode && (
                <div className="bg-[#160D09] border border-[#6E4D2A]/60 rounded-xl p-4 flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-2xl font-bold tracking-wider text-[#EAB64D]">
                    {roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={copyRoomLink}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#342017] hover:bg-[#462B1F] text-xs sm:text-sm font-medium text-[#F5EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-4 h-4 text-[#7BE0A8]" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#D99B26]" />
                        Copiar Enlace
                      </>
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleLeaveGame}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-transparent hover:bg-white/5 border border-[#6E4D2A]/50 text-sm text-[#D6C3AA] transition-colors cursor-pointer"
              >
                Cancelar y Volver
              </button>
            </div>
          </div>
        )}

        {screen === 'ONLINE_GAME' && roomState && (
          <GameBoard
            state={roomState.matchState}
            viewer={localPlayer}
            opponentName={localPlayer === 'p1' ? roomState.guestName : roomState.hostName}
            opponentAvatar="online"
            dialogueQuote={
              roomState.matchState.lastEvent &&
              roomState.matchState.lastEvent.actor !== localPlayer
                ? roomState.matchState.lastEvent.text
                : null
            }
            isOpponentThinking={false}
            onAction={dispatchOnlineAction}
            onReturnToLobby={handleLeaveGame}
          />
        )}
      </main>

      {/* Rules & Deck Hierarchy Modal */}
      {showRules && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Reglas y Jerarquía del Truco Argentino"
        >
          <div className="bg-[#23140E] border border-[#C8932B]/60 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#6E4D2A]/40 flex items-center justify-between">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5EFE6]">
                Reglas y Baraja Porteña
              </h2>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="min-w-[40px] min-h-[40px] rounded-lg hover:bg-white/10 flex items-center justify-center text-[#D6C3AA] cursor-pointer"
                aria-label="Cerrar reglas"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#E5D6C0] leading-relaxed">
              <div>
                <h3 className="font-display text-lg font-bold text-[#EAB64D] mb-2">
                  Los Cuatro Palos del Café
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  <li>
                    <strong className="text-[#F5EFE6]">Espadas (Cigarrillos):</strong> Puchos
                    encendidos y el Ancho de Espadas dorado.
                  </li>
                  <li>
                    <strong className="text-[#F5EFE6]">Bastos (Marihuana):</strong> Cigarrillos
                    de marihuana armados y el Basto Mayor con hoja verde.
                  </li>
                  <li>
                    <strong className="text-[#F5EFE6]">Oros (Ceniceros):</strong> Ceniceros de
                    bar con pucho encendido y ceniza.
                  </li>
                  <li>
                    <strong className="text-[#F5EFE6]">Copas (Vino):</strong> Copitas de vino
                    tinto servidas en mesa de café.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-[#EAB64D] mb-2">
                  Jerarquía de Cartas (Mayor a Menor)
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-[#D6C3AA]">
                  <li>1 de Espadas (Cigarrillo Dorado — la más alta)</li>
                  <li>1 de Bastos (Basto Mayor)</li>
                  <li>7 de Espadas · 4. 7 de Oros</li>
                  <li>Todos los 3 · 6. Todos los 2</li>
                  <li>1 de Oros y 1 de Copas (empatados)</li>
                  <li>12 (Reyes) · 11 (Caballos) · 10 (Sotas)</li>
                  <li>7 de Bastos y 7 de Copas (empatados)</li>
                  <li>6 · 5 · 4 (de mayor a menor)</li>
                </ol>
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-[#D6C3AA]">
                <h3 className="font-display text-lg font-bold text-[#EAB64D]">
                  Envido, Truco y Parda
                </h3>
                <p>
                  <strong className="text-[#F5EFE6]">Envido:</strong> Se canta solo en la 1ª ronda
                  antes de jugar tu carta (o como “el envido está primero” ante un Truco en 1ª).
                  Dos cartas del mismo palo suman sus valores + 20 (las figuras 10, 11 y 12 valen
                  0). En empate gana quien es <em>Mano</em>.
                </p>
                <p>
                  <strong className="text-[#F5EFE6]">Truco (2) → Retruco (3) → Vale Cuatro (4):</strong>{' '}
                  Quien acepta (“Quiero”) se queda con el derecho exclusivo de subir la apuesta.
                </p>
                <p>
                  <strong className="text-[#F5EFE6]">Parda (Empate):</strong> Si empata la 1ª
                  ronda, define la 2ª. Si empata la 2ª o la 3ª, gana quien ganó la 1ª ronda.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
