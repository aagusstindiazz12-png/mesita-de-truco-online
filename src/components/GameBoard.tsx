import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  calculateEnvidoPoints,
  formatEnvidoCall,
  formatTrucoCall,
  GameAction,
  getAvailableActions,
  getEnvidoAcceptedPoints,
  MatchState,
  PlayerId,
} from '../utils/trucoEngine';
import { BOT_PROFILES, BotPersonaId } from '../utils/trucoAI';
import { CardSVG } from './CardSVG';
import { AshtrayProp, BotAvatarSVG, MatchstickScoreboard } from './TableProps';
import { Flag, RotateCcw, ArrowRight, Trophy } from 'lucide-react';

interface GameBoardProps {
  state: MatchState;
  viewer: PlayerId;
  opponentName: string;
  opponentAvatar: BotPersonaId | 'online';
  dialogueQuote: string | null;
  isOpponentThinking: boolean;
  onAction: (action: GameAction) => void;
  onReturnToLobby: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  state,
  viewer,
  opponentName,
  opponentAvatar,
  dialogueQuote,
  isOpponentThinking,
  onAction,
  onReturnToLobby,
}) => {
  const opponent: PlayerId = viewer === 'p1' ? 'p2' : 'p1';
  const actions = getAvailableActions(state, viewer);
  const myScore = state.scores[viewer];
  const oppScore = state.scores[opponent];
  const myCards = state.hands[viewer];
  const oppCardsCount = state.hands[opponent].length;
  const myEnvido = calculateEnvidoPoints(state.initialHands[viewer]);

  const isMyTurn =
    state.turn === viewer &&
    state.phase !== 'HAND_OVER' &&
    state.phase !== 'GAME_OVER';

  const trucoStakeLabel =
    state.trucoLevel === 1
      ? 'Vale 1 pt'
      : state.trucoLevel === 2
        ? 'Truco · 2 pts'
        : state.trucoLevel === 3
          ? 'Retruco · 3 pts'
          : 'Vale Cuatro · 4 pts';

  const pendingCallBanner = (() => {
    if (state.phase === 'ENVIDO_RESPONSE' && state.pendingEnvido) {
      const seqText = state.pendingEnvido.sequence.map(formatEnvidoCall).join(' → ');
      const pts = getEnvidoAcceptedPoints(
        state.pendingEnvido.sequence,
        state.scores,
        state.targetScore
      );
      const who =
        state.pendingEnvido.caller === viewer ? 'Cantaste' : `${opponentName} cantó`;
      return `${who}: ${seqText} (${pts} pts)`;
    }
    if (state.phase === 'TRUCO_RESPONSE' && state.pendingTruco) {
      const who =
        state.pendingTruco.caller === viewer ? 'Cantaste' : `${opponentName} cantó`;
      return `${who}: ¡${formatTrucoCall(state.pendingTruco.call)}!`;
    }
    return null;
  })();

  return (
    <div className="w-full max-w-[1400px] mx-auto px-2 sm:px-4 pb-4 flex flex-col gap-3">
      {/* Compact Hand Context Header */}
      <div className="bg-[#23140E]/95 border border-[#6E4D2A]/45 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#D6C3AA]">
          <span className="font-mono-tabular">Mano #{state.handNumber}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#EAB64D]">{trucoStakeLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Tu Envido: {myEnvido}</span>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#D6C3AA]">
          <span>
            {state.mano === viewer ? 'Sos Mano' : `${opponentName} es Mano`}
          </span>
          {state.trucoOwner && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#EAB64D]">
                {state.trucoOwner === viewer
                  ? 'Tenés el quiero'
                  : `${opponentName} tiene el quiero`}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 3-Column Arena: [Left: Cantos y Respuestas] — [Center: Mesa] — [Right: Fósforos Vertical] */}
      <div className="flex flex-col md:flex-row gap-3.5 items-stretch">
        {/* Left Side Panel: Cantos y Respuestas del Contrario */}
        <aside
          aria-label="Cantos y respuestas"
          className="order-2 md:order-1 bg-[#1E120C] border border-[#6E4D2A]/60 rounded-2xl p-3.5 shadow-xl flex flex-col justify-between gap-3 w-full md:w-[208px] lg:w-[232px] shrink-0"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#6E4D2A]/40 pb-2">
              <span className="font-display text-base font-bold text-[#EAB64D]">Cantos</span>
              <span className="text-xs text-[#C7B39B] font-medium">{trucoStakeLabel}</span>
            </div>

            {/* Highlighted prompt when opponent sang and awaits your response */}
            {(actions.canQuiero || actions.canNoQuiero) && pendingCallBanner && (
              <div className="bg-[#2B170F] border border-[#D99B26]/65 rounded-xl p-3 text-center">
                <div className="text-[11px] font-medium text-[#EAB64D] mb-0.5">
                  Te cantaron
                </div>
                <div className="text-sm font-bold text-[#F5EFE6] leading-snug">
                  {pendingCallBanner}
                </div>
              </div>
            )}

            {/* Response Buttons: Quiero / No Quiero */}
            {(actions.canQuiero || actions.canNoQuiero) && (
              <div className="flex flex-col gap-2">
                {actions.canQuiero && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({
                        type:
                          state.phase === 'ENVIDO_RESPONSE'
                            ? 'RESPOND_ENVIDO'
                            : 'RESPOND_TRUCO',
                        player: viewer,
                        accept: true,
                      })
                    }
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#1F7A4C] hover:bg-[#258D58] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ¡Quiero!
                  </button>
                )}
                {actions.canNoQuiero && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({
                        type:
                          state.phase === 'ENVIDO_RESPONSE'
                            ? 'RESPOND_ENVIDO'
                            : 'RESPOND_TRUCO',
                        player: viewer,
                        accept: false,
                      })
                    }
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#9E2A2B] hover:bg-[#B43334] text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    No Quiero
                  </button>
                )}
              </div>
            )}

            {/* Envido Cantos */}
            {(actions.canEnvido || actions.canRealEnvido || actions.canFaltaEnvido) && (
              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-medium text-[#A9957F]">
                  Envido (Tenés {myEnvido})
                </div>
                {actions.canEnvido && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_ENVIDO', player: viewer, call: 'envido' })
                    }
                    className="min-h-[42px] w-full px-3.5 py-2 rounded-xl bg-[#3B261C] hover:bg-[#4C3124] border border-[#C8932B]/55 text-[#F5EFE6] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Envido
                  </button>
                )}
                {actions.canRealEnvido && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_ENVIDO', player: viewer, call: 'real_envido' })
                    }
                    className="min-h-[42px] w-full px-3.5 py-2 rounded-xl bg-[#3B261C] hover:bg-[#4C3124] border border-[#C8932B]/55 text-[#F5EFE6] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Real Envido
                  </button>
                )}
                {actions.canFaltaEnvido && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_ENVIDO', player: viewer, call: 'falta_envido' })
                    }
                    className="min-h-[42px] w-full px-3.5 py-2 rounded-xl bg-[#4A2E1A] hover:bg-[#5E3A21] border border-[#D99B26]/70 text-[#F8DF9D] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Falta Envido ({actions.faltaEnvidoPoints})
                  </button>
                )}
              </div>
            )}

            {/* Truco Cantos */}
            {(actions.canTruco || actions.canRetruco || actions.canValeCuatro) && (
              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-medium text-[#A9957F]">Truco</div>
                {actions.canTruco && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_TRUCO', player: viewer, call: 'truco' })
                    }
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ¡Truco!
                  </button>
                )}
                {actions.canRetruco && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_TRUCO', player: viewer, call: 'retruco' })
                    }
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ¡Quiero Retruco!
                  </button>
                )}
                {actions.canValeCuatro && (
                  <button
                    type="button"
                    onClick={() =>
                      onAction({ type: 'SING_TRUCO', player: viewer, call: 'vale_cuatro' })
                    }
                    className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#E08A1E] hover:bg-[#C97816] text-[#1A0F0A] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ¡Vale Cuatro!
                  </button>
                )}
              </div>
            )}

            {!isMyTurn &&
              state.phase !== 'HAND_OVER' &&
              state.phase !== 'GAME_OVER' && (
                <div className="bg-[#150C08]/75 border border-[#6E4D2A]/30 rounded-xl p-3 text-xs text-[#C7B39B] leading-relaxed text-center">
                  Turno de <strong className="text-[#F5EFE6]">{opponentName}</strong>. Esperá su jugada o canto.
                </div>
              )}
          </div>

          {/* Fold (Irse al Mazo) */}
          {actions.canFold && (
            <button
              type="button"
              onClick={() => onAction({ type: 'FOLD', player: viewer })}
              className="min-h-[42px] w-full px-3.5 py-2 rounded-xl bg-transparent hover:bg-[#5E1A1C]/45 border border-[#9E2A2B]/55 text-[#F2B3B3] font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flag className="w-4 h-4" />
              Irse al Mazo
            </button>
          )}
        </aside>

        {/* Center Column: Mahogany & Green Baize Card Table */}
        <div className="order-1 md:order-2 flex-1 min-w-0 flex flex-col gap-3">
          <div className="mahogany-frame rounded-2xl p-2 sm:p-3.5 relative flex-1 flex flex-col">
            <div className="baize-surface rounded-xl border border-[#D99B26]/25 relative overflow-hidden min-h-[490px] sm:min-h-[560px] flex-1 flex flex-col justify-between p-3 sm:p-5">
          {/* Decorative Corner Ashtray with CSS Smoke */}
          <div className="hidden sm:block absolute bottom-4 right-5 z-0 opacity-90">
            <AshtrayProp />
          </div>

          {/* Opponent Area */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BotAvatarSVG persona={opponentAvatar} className="w-11 h-11 sm:w-12 sm:h-12" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-bold text-[#F5EFE6]">
                    {opponentName}
                  </span>
                  {state.turn === opponent &&
                    state.phase !== 'HAND_OVER' &&
                    state.phase !== 'GAME_OVER' && (
                      <span className="text-xs text-[#EAB64D] font-medium">
                        {isOpponentThinking ? '· Pensando...' : '· Su turno'}
                      </span>
                    )}
                </div>
                <div className="text-xs text-[#B4C8BA]">
                  {oppCardsCount} {oppCardsCount === 1 ? 'carta en mano' : 'cartas en mano'}
                  {state.trucoOwner === opponent ? ' · Tiene el quiero' : ''}
                </div>
              </div>
            </div>

            {/* Opponent Dialogue Bubble */}
            <div className="min-h-[40px] flex items-center justify-center sm:justify-end">
              <AnimatePresence mode="wait">
                {dialogueQuote && (
                  <motion.div
                    key={dialogueQuote}
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium max-w-xs sm:max-w-sm ${
                      opponentAvatar !== 'online'
                        ? BOT_PROFILES[opponentAvatar].bubbleClass
                        : 'bg-[#F6EFE2] text-[#231710] border border-[#C8932B]/60 shadow-md'
                    }`}
                  >
                    “{dialogueQuote}”
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Opponent Face-Down Cards */}
            <div className="flex items-center justify-center -space-x-4 sm:-space-x-3">
              {Array.from({ length: oppCardsCount }).map((_, idx) => (
                <div
                  key={`opp-card-${idx}`}
                  style={{
                    transform: `rotate(${(idx - (oppCardsCount - 1) / 2) * 5}deg)`,
                  }}
                >
                  <CardSVG faceDown size="sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Center Battle Zone: 3 Round Slots + Pending Canto Banner */}
          <div className="relative z-10 my-4 flex flex-col items-center justify-center gap-3">
            {/* Active Canto / Envido Result Banner */}
            <AnimatePresence mode="wait">
              {pendingCallBanner ? (
                <motion.div
                  key={pendingCallBanner}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="bg-[#28150E]/95 border border-[#D99B26]/70 text-[#F8E6BF] px-4 py-2 rounded-lg text-sm sm:text-base font-semibold tracking-wide shadow-lg text-center"
                >
                  {pendingCallBanner}
                </motion.div>
              ) : state.envidoResultText ? (
                <motion.div
                  key={state.envidoResultText}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs sm:text-sm text-[#E9D7B7] bg-[#0B2418]/80 border border-[#D99B26]/30 px-3.5 py-1.5 rounded-lg text-center"
                >
                  {state.envidoResultText}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* 3 Trick / Baza Slots */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-6 items-center justify-items-center w-full max-w-[540px]">
              {[0, 1, 2].map((rIdx) => {
                const oppPlayed = state.playedCards[opponent][rIdx];
                const myPlayed = state.playedCards[viewer][rIdx];
                const outcome = state.roundOutcomes[rIdx];
                const isCurrentRound = state.roundIndex === rIdx && state.phase === 'PLAYING';

                const outcomeLabel =
                  outcome === viewer
                    ? 'Ganaste'
                    : outcome === opponent
                      ? 'Perdiste'
                      : outcome === 'tie'
                        ? 'Parda'
                        : isCurrentRound
                          ? `${rIdx + 1}ª en juego`
                          : `${rIdx + 1}ª ronda`;

                const outcomeColor =
                  outcome === viewer
                    ? 'text-[#7BE0A8]'
                    : outcome === opponent
                      ? 'text-[#F29C9C]'
                      : outcome === 'tie'
                        ? 'text-[#EAB64D]'
                        : isCurrentRound
                          ? 'text-[#F5EFE6]'
                          : 'text-[#89A594]';

                return (
                  <div
                    key={`round-${rIdx}`}
                    className={`flex flex-col items-center gap-1.5 rounded-xl p-2 sm:p-2.5 w-full transition-colors ${
                      isCurrentRound
                        ? 'bg-[#0C2B1C]/70 border border-[#D99B26]/40'
                        : 'bg-[#092216]/45 border border-white/10'
                    }`}
                  >
                    <span className={`text-[11px] sm:text-xs font-medium ${outcomeColor}`}>
                      {outcomeLabel}
                    </span>

                    {/* Opponent Played Card */}
                    <div className="h-[94px] sm:h-[112px] flex items-center justify-center">
                      {oppPlayed ? (
                        <motion.div
                          initial={{ opacity: 0, y: -16, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CardSVG card={oppPlayed} size="sm" />
                        </motion.div>
                      ) : (
                        <div className="w-[66px] h-[94px] sm:w-[78px] sm:h-[112px] rounded-xl border border-dashed border-white/15 bg-black/15" />
                      )}
                    </div>

                    {/* Viewer Played Card */}
                    <div className="h-[94px] sm:h-[112px] flex items-center justify-center">
                      {myPlayed ? (
                        <motion.div
                          initial={{ opacity: 0, y: 16, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CardSVG card={myPlayed} size="sm" />
                        </motion.div>
                      ) : (
                        <div className="w-[66px] h-[94px] sm:w-[78px] sm:h-[112px] rounded-xl border border-dashed border-white/15 bg-black/15" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Player Hand & Turn Status */}
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="text-xs sm:text-sm text-[#D8E5DC] flex items-center gap-2">
              {state.phase === 'HAND_OVER' || state.phase === 'GAME_OVER' ? (
                <span className="font-semibold text-[#EAB64D]">{state.handEndReason}</span>
              ) : isMyTurn ? (
                <span className="font-semibold text-[#EAB64D]">
                  {state.phase === 'ENVIDO_RESPONSE'
                    ? 'Tu turno: respondé al Envido'
                    : state.phase === 'TRUCO_RESPONSE'
                      ? 'Tu turno: respondé al Truco'
                      : 'Tu turno: tirá una carta o cantá'}
                </span>
              ) : (
                <span className="text-[#A8BEB0]">Esperando a {opponentName}...</span>
              )}
              {state.trucoOwner === viewer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs text-[#EAB64D]">Tenés el quiero</span>
                </>
              )}
            </div>

            {/* Player Fanned Cards */}
            <div className="flex items-end justify-center gap-1.5 sm:gap-3 pt-2 min-h-[135px] sm:min-h-[164px]">
              {myCards.map((card, idx) => {
                const fanAngle = (idx - (myCards.length - 1) / 2) * 5;
                const canClick = actions.canPlayCard && actions.playableCardIds.includes(card.id);
                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.05 }}
                    style={{ transform: `rotate(${fanAngle}deg)` }}
                  >
                    <CardSVG
                      card={card}
                      size="md"
                      playable={canClick}
                      dimmed={state.phase === 'PLAYING' && !canClick}
                      onClick={() =>
                        onAction({ type: 'PLAY_CARD', player: viewer, cardId: card.id })
                      }
                      ariaLabel={`Jugar ${card.rank} de ${card.suit}`}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Hand Over / Game Over Inline Card Overlay */}
          <AnimatePresence>
            {(state.phase === 'HAND_OVER' || state.phase === 'GAME_OVER') && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 bg-[#100906]/75 backdrop-blur-[2px] flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.94, y: 8 }}
                  animate={{ scale: 1, y: 0 }}
                  className="bg-[#23140E] border border-[#C8932B]/65 rounded-2xl p-6 max-w-md w-full text-center shadow-2xl"
                >
                  {state.phase === 'GAME_OVER' ? (
                    <>
                      <div className="mx-auto w-12 h-12 rounded-full bg-[#D99B26]/20 border border-[#D99B26]/50 flex items-center justify-center mb-3">
                        <Trophy className="w-6 h-6 text-[#EAB64D]" />
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5EFE6] mb-1">
                        {state.matchWinner === viewer
                          ? '¡Ganaste el Partido!'
                          : `Ganó ${opponentName}`}
                      </h2>
                      <p className="text-sm text-[#D6C3AA] mb-4">{state.handEndReason}</p>
                      <div className="font-mono-tabular text-xl font-bold text-[#EAB64D] mb-6">
                        Vos {myScore} — {oppScore} {opponentName}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            onAction({ type: 'NEW_MATCH', targetScore: state.targetScore })
                          }
                          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Volver a Jugar
                        </button>
                        <button
                          type="button"
                          onClick={onReturnToLobby}
                          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#342017] hover:bg-[#42291E] text-[#F5EFE6] border border-[#6E4D2A]/50 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Volver al Café
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="font-display text-2xl font-bold text-[#F5EFE6] mb-1">
                        {state.handWinner === viewer
                          ? '¡Mano para vos!'
                          : `Mano para ${opponentName}`}
                      </h3>
                      <p className="text-sm text-[#D6C3AA] mb-2">{state.handEndReason}</p>
                      {state.envidoResultText && (
                        <p className="text-xs text-[#EAB64D] mb-4">{state.envidoResultText}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => onAction({ type: 'NEXT_HAND' })}
                        className="mt-2 min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#D99B26] hover:bg-[#C68A1E] text-[#1A0F0A] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Repartir Siguiente Mano
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

        </div>

        {/* Right Side Panel: Vertical Matchstick Scoreboard (Anotador de Fósforos) */}
        <div className="order-3 flex">
          <MatchstickScoreboard
            myName="Vos"
            oppName={opponentName}
            myScore={myScore}
            oppScore={oppScore}
            targetScore={state.targetScore}
            myIsMano={state.mano === viewer}
          />
        </div>
      </div>

      {/* Compact Recent History Line */}
      {state.history.length > 0 && (
        <div className="text-xs text-[#9C8873] px-1 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <span className="text-[#C7B39B] font-medium shrink-0">Mesa:</span>
          {state.history.slice(0, 3).map((entry, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span className={idx === 0 ? 'text-[#E5D3BA]' : ''}>{entry}</span>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};
