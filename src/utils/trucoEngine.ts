export type Suit = 'espadas' | 'bastos' | 'oros' | 'copas';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;
export type PlayerId = 'p1' | 'p2';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  power: number;
  envidoValue: number;
}

export type EnvidoCall = 'envido' | 'real_envido' | 'falta_envido';
export type TrucoCall = 'truco' | 'retruco' | 'vale_cuatro';
export type TrucoLevel = 1 | 2 | 3 | 4;
export type RoundOutcome = 'p1' | 'p2' | 'tie' | null;
export type HandPhase = 'PLAYING' | 'ENVIDO_RESPONSE' | 'TRUCO_RESPONSE' | 'HAND_OVER' | 'GAME_OVER';

export interface PendingTruco {
  level: 2 | 3 | 4;
  call: TrucoCall;
  caller: PlayerId;
  responder: PlayerId;
}

export interface PendingEnvido {
  sequence: EnvidoCall[];
  caller: PlayerId;
  responder: PlayerId;
  prevTrucoPending: PendingTruco | null;
}

export interface GameEvent {
  id: number;
  actor: PlayerId;
  type: 'card' | 'canto' | 'response' | 'fold' | 'result';
  text: string;
}

export interface MatchState {
  targetScore: 15 | 30;
  scores: { p1: number; p2: number };
  handNumber: number;
  mano: PlayerId;
  turn: PlayerId;
  phase: HandPhase;
  roundIndex: 0 | 1 | 2;
  initialHands: { p1: Card[]; p2: Card[] };
  hands: { p1: Card[]; p2: Card[] };
  playedCards: { p1: (Card | null)[]; p2: (Card | null)[] };
  roundOutcomes: [RoundOutcome, RoundOutcome, RoundOutcome];
  roundLead: [PlayerId, PlayerId | null, PlayerId | null];
  envidoPlayed: boolean;
  pendingEnvido: PendingEnvido | null;
  envidoResultText: string | null;
  trucoLevel: TrucoLevel;
  trucoOwner: PlayerId | null;
  pendingTruco: PendingTruco | null;
  handWinner: PlayerId | null;
  handEndReason: string | null;
  matchWinner: PlayerId | null;
  lastEvent: GameEvent | null;
  eventCounter: number;
  history: string[];
}

export type GameAction =
  | { type: 'PLAY_CARD'; player: PlayerId; cardId: string }
  | { type: 'SING_ENVIDO'; player: PlayerId; call: EnvidoCall }
  | { type: 'RESPOND_ENVIDO'; player: PlayerId; accept: boolean }
  | { type: 'SING_TRUCO'; player: PlayerId; call: TrucoCall }
  | { type: 'RESPOND_TRUCO'; player: PlayerId; accept: boolean }
  | { type: 'FOLD'; player: PlayerId }
  | { type: 'NEXT_HAND' }
  | { type: 'NEW_MATCH'; targetScore?: 15 | 30 };

export interface AvailableActions {
  canPlayCard: boolean;
  playableCardIds: string[];
  canEnvido: boolean;
  canRealEnvido: boolean;
  canFaltaEnvido: boolean;
  canTruco: boolean;
  canRetruco: boolean;
  canValeCuatro: boolean;
  canQuiero: boolean;
  canNoQuiero: boolean;
  canFold: boolean;
  faltaEnvidoPoints: number;
}

export const SUITS: Suit[] = ['espadas', 'bastos', 'oros', 'copas'];
export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

export const SUIT_LABELS: Record<Suit, string> = {
  espadas: 'Espadas (Cigarrillos)',
  bastos: 'Bastos (Cigarrillos de Marihuana)',
  oros: 'Oros (Ceniceros)',
  copas: 'Copas (Copitas de Vino)',
};

export const SUIT_SHORT: Record<Suit, string> = {
  espadas: 'Espada',
  bastos: 'Basto',
  oros: 'Oro',
  copas: 'Copa',
};

export function otherPlayer(player: PlayerId): PlayerId {
  return player === 'p1' ? 'p2' : 'p1';
}

export function getCardPower(suit: Suit, rank: Rank): number {
  if (rank === 1 && suit === 'espadas') return 14;
  if (rank === 1 && suit === 'bastos') return 13;
  if (rank === 7 && suit === 'espadas') return 12;
  if (rank === 7 && suit === 'oros') return 11;
  if (rank === 3) return 10;
  if (rank === 2) return 9;
  if (rank === 1) return 8; // 1 de oros / 1 de copas
  if (rank === 12) return 7;
  if (rank === 11) return 6;
  if (rank === 10) return 5;
  if (rank === 7) return 4; // 7 de bastos / 7 de copas
  if (rank === 6) return 3;
  if (rank === 5) return 2;
  return 1; // 4
}

export function getCardEnvidoValue(rank: Rank): number {
  return rank >= 10 ? 0 : rank;
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${rank}-${suit}`,
        suit,
        rank,
        power: getCardPower(suit, rank),
        envidoValue: getCardEnvidoValue(rank),
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function calculateEnvidoPoints(cards: Card[]): number {
  const bySuit: Record<Suit, number[]> = {
    espadas: [],
    bastos: [],
    oros: [],
    copas: [],
  };

  for (const card of cards) {
    bySuit[card.suit].push(card.envidoValue);
  }

  let best = 0;
  for (const suit of SUITS) {
    const vals = bySuit[suit].sort((a, b) => b - a);
    if (vals.length >= 2) {
      const score = 20 + vals[0] + vals[1];
      if (score > best) best = score;
    } else if (vals.length === 1) {
      if (vals[0] > best) best = vals[0];
    }
  }
  return best;
}

export function getFaltaEnvidoPoints(scores: { p1: number; p2: number }, targetScore: 15 | 30): number {
  const leader = Math.max(scores.p1, scores.p2);
  return Math.max(1, targetScore - leader);
}

export function getEnvidoAcceptedPoints(
  sequence: EnvidoCall[],
  scores: { p1: number; p2: number },
  targetScore: 15 | 30
): number {
  if (sequence.includes('falta_envido')) {
    return getFaltaEnvidoPoints(scores, targetScore);
  }
  return sequence.reduce((sum, call) => sum + (call === 'real_envido' ? 3 : 2), 0);
}

export function getEnvidoDeclinedPoints(sequence: EnvidoCall[]): number {
  if (sequence.length <= 1) return 1;
  return sequence
    .slice(0, -1)
    .reduce((sum, call) => sum + (call === 'real_envido' ? 3 : 2), 0);
}

export function formatEnvidoCall(call: EnvidoCall): string {
  switch (call) {
    case 'envido':
      return 'Envido';
    case 'real_envido':
      return 'Real Envido';
    case 'falta_envido':
      return 'Falta Envido';
  }
}

export function formatTrucoCall(call: TrucoCall): string {
  switch (call) {
    case 'truco':
      return 'Truco';
    case 'retruco':
      return 'Quiero Retruco';
    case 'vale_cuatro':
      return 'Quiero Vale Cuatro';
  }
}

export function formatCardName(card: Card): string {
  const rankName =
    card.rank === 1
      ? 'Ancho'
      : card.rank === 10
        ? 'Sota'
        : card.rank === 11
          ? 'Caballo'
          : card.rank === 12
            ? 'Rey'
            : String(card.rank);
  return `${rankName} de ${SUIT_SHORT[card.suit]}`;
}

export function evaluateHandWinner(
  outcomes: [RoundOutcome, RoundOutcome, RoundOutcome],
  mano: PlayerId
): PlayerId | null {
  const [r1, r2, r3] = outcomes;

  // Parda en primera: define la segunda (o tercera si segunda también empata)
  if (r1 === 'tie') {
    if (r2 === 'p1' || r2 === 'p2') return r2;
    if (r2 === 'tie') {
      if (r3 === 'p1' || r3 === 'p2') return r3;
      if (r3 === 'tie') return mano;
    }
    return null;
  }

  // Primera ganada por alguien
  if (r1 === 'p1' || r1 === 'p2') {
    if (r2 === r1) return r1; // Ganó primera y segunda
    if (r2 === 'tie') return r1; // Parda en segunda: gana el ganador de primera
    if (r2 && r2 !== r1) {
      // 1-1: define tercera
      if (r3 === 'p1' || r3 === 'p2') return r3;
      if (r3 === 'tie') return r1; // Parda en tercera: gana el ganador de primera
    }
  }

  return null;
}

function getExpectedPlayTurn(state: MatchState): PlayerId {
  const lead = state.roundLead[state.roundIndex] ?? state.mano;
  if (state.playedCards[lead][state.roundIndex] === null) {
    return lead;
  }
  return otherPlayer(lead);
}

export function createInitialMatch(targetScore: 15 | 30 = 30, startingMano: PlayerId = 'p1'): MatchState {
  const deck = shuffleDeck(createDeck());
  const p1Cards = deck.slice(0, 3);
  const p2Cards = deck.slice(3, 6);

  return {
    targetScore,
    scores: { p1: 0, p2: 0 },
    handNumber: 1,
    mano: startingMano,
    turn: startingMano,
    phase: 'PLAYING',
    roundIndex: 0,
    initialHands: { p1: [...p1Cards], p2: [...p2Cards] },
    hands: { p1: [...p1Cards], p2: [...p2Cards] },
    playedCards: { p1: [null, null, null], p2: [null, null, null] },
    roundOutcomes: [null, null, null],
    roundLead: [startingMano, null, null],
    envidoPlayed: false,
    pendingEnvido: null,
    envidoResultText: null,
    trucoLevel: 1,
    trucoOwner: null,
    pendingTruco: null,
    handWinner: null,
    handEndReason: null,
    matchWinner: null,
    lastEvent: null,
    eventCounter: 0,
    history: [`Mano #1 a ${targetScore} puntos.`],
  };
}

export function dealNextHand(prev: MatchState): MatchState {
  const nextMano = otherPlayer(prev.mano);
  const deck = shuffleDeck(createDeck());
  const p1Cards = deck.slice(0, 3);
  const p2Cards = deck.slice(3, 6);
  const nextHandNum = prev.handNumber + 1;

  return {
    ...prev,
    handNumber: nextHandNum,
    mano: nextMano,
    turn: nextMano,
    phase: 'PLAYING',
    roundIndex: 0,
    initialHands: { p1: [...p1Cards], p2: [...p2Cards] },
    hands: { p1: [...p1Cards], p2: [...p2Cards] },
    playedCards: { p1: [null, null, null], p2: [null, null, null] },
    roundOutcomes: [null, null, null],
    roundLead: [nextMano, null, null],
    envidoPlayed: false,
    pendingEnvido: null,
    envidoResultText: null,
    trucoLevel: 1,
    trucoOwner: null,
    pendingTruco: null,
    handWinner: null,
    handEndReason: null,
    lastEvent: null,
    history: [`Mano #${nextHandNum}`],
  };
}

export function getAvailableActions(state: MatchState, player: PlayerId): AvailableActions {
  const faltaEnvidoPoints = getFaltaEnvidoPoints(state.scores, state.targetScore);
  const empty: AvailableActions = {
    canPlayCard: false,
    playableCardIds: [],
    canEnvido: false,
    canRealEnvido: false,
    canFaltaEnvido: false,
    canTruco: false,
    canRetruco: false,
    canValeCuatro: false,
    canQuiero: false,
    canNoQuiero: false,
    canFold: false,
    faltaEnvidoPoints,
  };

  if (state.phase === 'HAND_OVER' || state.phase === 'GAME_OVER' || state.turn !== player) {
    return empty;
  }

  if (state.phase === 'ENVIDO_RESPONSE' && state.pendingEnvido) {
    const seq = state.pendingEnvido.sequence;
    const last = seq[seq.length - 1];
    return {
      ...empty,
      canQuiero: true,
      canNoQuiero: true,
      canEnvido: seq.length === 1 && last === 'envido',
      canRealEnvido: last === 'envido',
      canFaltaEnvido: last !== 'falta_envido',
    };
  }

  if (state.phase === 'TRUCO_RESPONSE' && state.pendingTruco) {
    const canOverrideEnvido =
      !state.envidoPlayed &&
      state.roundIndex === 0 &&
      state.pendingTruco.level === 2;

    return {
      ...empty,
      canQuiero: true,
      canNoQuiero: true,
      canRetruco: state.pendingTruco.level === 2,
      canValeCuatro: state.pendingTruco.level === 3,
      canEnvido: canOverrideEnvido,
      canRealEnvido: canOverrideEnvido,
      canFaltaEnvido: canOverrideEnvido,
    };
  }

  if (state.phase === 'PLAYING') {
    const canSingEnvido =
      !state.envidoPlayed &&
      state.roundIndex === 0 &&
      state.playedCards[player][0] === null;

    return {
      ...empty,
      canPlayCard: state.hands[player].length > 0,
      playableCardIds: state.hands[player].map((c) => c.id),
      canEnvido: canSingEnvido,
      canRealEnvido: canSingEnvido,
      canFaltaEnvido: canSingEnvido,
      canTruco: state.trucoLevel === 1,
      canRetruco: state.trucoLevel === 2 && state.trucoOwner === player,
      canValeCuatro: state.trucoLevel === 3 && state.trucoOwner === player,
      canFold: true,
    };
  }

  return empty;
}

function appendLog(
  state: MatchState,
  actor: PlayerId,
  type: GameEvent['type'],
  text: string
): Pick<MatchState, 'lastEvent' | 'eventCounter' | 'history'> {
  const nextCounter = state.eventCounter + 1;
  return {
    eventCounter: nextCounter,
    lastEvent: { id: nextCounter, actor, type, text },
    history: [text, ...state.history].slice(0, 8),
  };
}

export function applyGameAction(
  state: MatchState,
  action: GameAction,
  playerNames: Record<PlayerId, string> = { p1: 'Vos', p2: 'Rival' }
): MatchState {
  if (action.type === 'NEW_MATCH') {
    return createInitialMatch(action.targetScore ?? state.targetScore, 'p1');
  }

  if (action.type === 'NEXT_HAND') {
    if (state.phase !== 'HAND_OVER') return state;
    return dealNextHand(state);
  }

  const actions = getAvailableActions(state, action.player);

  if (action.type === 'PLAY_CARD') {
    if (!actions.canPlayCard || !actions.playableCardIds.includes(action.cardId)) {
      return state;
    }

    const player = action.player;
    const card = state.hands[player].find((c) => c.id === action.cardId);
    if (!card) return state;

    const rIdx = state.roundIndex;
    const nextHands = {
      ...state.hands,
      [player]: state.hands[player].filter((c) => c.id !== action.cardId),
    };
    const nextPlayed = {
      p1: [...state.playedCards.p1],
      p2: [...state.playedCards.p2],
    };
    nextPlayed[player][rIdx] = card;

    const log = appendLog(
      state,
      player,
      'card',
      `${playerNames[player]} jugó ${formatCardName(card)}`
    );

    const opp = otherPlayer(player);
    const bothPlayed = nextPlayed[opp][rIdx] !== null;

    if (!bothPlayed) {
      return {
        ...state,
        hands: nextHands,
        playedCards: nextPlayed,
        turn: opp,
        ...log,
      };
    }

    // Both players played in round rIdx
    const p1Card = nextPlayed.p1[rIdx]!;
    const p2Card = nextPlayed.p2[rIdx]!;
    const outcome: RoundOutcome =
      p1Card.power > p2Card.power ? 'p1' : p2Card.power > p1Card.power ? 'p2' : 'tie';

    const nextOutcomes: [RoundOutcome, RoundOutcome, RoundOutcome] = [...state.roundOutcomes] as [
      RoundOutcome,
      RoundOutcome,
      RoundOutcome,
    ];
    nextOutcomes[rIdx] = outcome;

    const winner = evaluateHandWinner(nextOutcomes, state.mano);

    if (winner) {
      const pts = state.trucoLevel;
      const nextScores = {
        ...state.scores,
        [winner]: Math.min(state.targetScore, state.scores[winner] + pts),
      };
      const isMatchOver = nextScores[winner] >= state.targetScore;
      const reason =
        outcome === 'tie'
          ? `Parda en ${rIdx + 1}ª ronda · Ganó ${playerNames[winner]} (+${pts})`
          : `${playerNames[winner]} ganó la mano (+${pts} pt${pts > 1 ? 's' : ''})`;

      return {
        ...state,
        hands: nextHands,
        playedCards: nextPlayed,
        roundOutcomes: nextOutcomes,
        envidoPlayed: true,
        scores: nextScores,
        handWinner: winner,
        handEndReason: reason,
        matchWinner: isMatchOver ? winner : null,
        phase: isMatchOver ? 'GAME_OVER' : 'HAND_OVER',
        ...appendLog(
          { ...state, ...log },
          winner,
          'result',
          reason
        ),
      };
    }

    // Continue to next round
    const nextRound = (rIdx + 1) as 0 | 1 | 2;
    const nextLead: PlayerId = outcome === 'tie' ? state.mano : outcome;
    const nextLeads: [PlayerId, PlayerId | null, PlayerId | null] = [...state.roundLead] as [
      PlayerId,
      PlayerId | null,
      PlayerId | null,
    ];
    nextLeads[nextRound] = nextLead;

    const roundMsg =
      outcome === 'tie'
        ? `Parda en ${rIdx + 1}ª ronda`
        : `${playerNames[outcome]} ganó la ${rIdx + 1}ª ronda`;

    return {
      ...state,
      hands: nextHands,
      playedCards: nextPlayed,
      roundOutcomes: nextOutcomes,
      roundIndex: nextRound,
      roundLead: nextLeads,
      envidoPlayed: true,
      turn: nextLead,
      ...appendLog({ ...state, ...log }, outcome === 'tie' ? player : outcome, 'card', roundMsg),
    };
  }

  if (action.type === 'SING_ENVIDO') {
    const valid =
      (action.call === 'envido' && actions.canEnvido) ||
      (action.call === 'real_envido' && actions.canRealEnvido) ||
      (action.call === 'falta_envido' && actions.canFaltaEnvido);
    if (!valid) return state;

    const player = action.player;
    const opp = otherPlayer(player);
    const label = formatEnvidoCall(action.call);

    // Chaining inside ENVIDO_RESPONSE
    if (state.phase === 'ENVIDO_RESPONSE' && state.pendingEnvido) {
      const nextSeq = [...state.pendingEnvido.sequence, action.call];
      const nextPending: PendingEnvido = {
        sequence: nextSeq,
        caller: player,
        responder: opp,
        prevTrucoPending: state.pendingEnvido.prevTrucoPending,
      };
      return {
        ...state,
        pendingEnvido: nextPending,
        turn: opp,
        ...appendLog(state, player, 'canto', `${playerNames[player]} cantó ${label}`),
      };
    }

    // Overriding Truco in Round 1 ("El envido está primero")
    const prevTruco = state.phase === 'TRUCO_RESPONSE' ? state.pendingTruco : null;
    const nextPending: PendingEnvido = {
      sequence: [action.call],
      caller: player,
      responder: opp,
      prevTrucoPending: prevTruco,
    };

    const cantoText = prevTruco
      ? `${playerNames[player]}: ¡El ${label} está primero!`
      : `${playerNames[player]} cantó ${label}`;

    return {
      ...state,
      phase: 'ENVIDO_RESPONSE',
      pendingEnvido: nextPending,
      pendingTruco: null,
      turn: opp,
      ...appendLog(state, player, 'canto', cantoText),
    };
  }

  if (action.type === 'RESPOND_ENVIDO') {
    if (state.phase !== 'ENVIDO_RESPONSE' || !state.pendingEnvido || !actions.canQuiero) {
      return state;
    }

    const player = action.player;
    const { sequence, caller, prevTrucoPending } = state.pendingEnvido;

    let winner: PlayerId;
    let pts: number;
    let resultText: string;

    if (action.accept) {
      const p1Pts = calculateEnvidoPoints(state.initialHands.p1);
      const p2Pts = calculateEnvidoPoints(state.initialHands.p2);
      pts = getEnvidoAcceptedPoints(sequence, state.scores, state.targetScore);

      if (p1Pts > p2Pts) winner = 'p1';
      else if (p2Pts > p1Pts) winner = 'p2';
      else winner = state.mano;

      const tieTag = p1Pts === p2Pts ? ' (gana por mano)' : '';
      resultText = `Envido: ${playerNames.p1} ${p1Pts} vs ${playerNames.p2} ${p2Pts} · Ganó ${playerNames[winner]} (+${pts})${tieTag}`;
    } else {
      winner = caller;
      pts = getEnvidoDeclinedPoints(sequence);
      resultText = `${playerNames[player]} no quiso el envido · ${playerNames[winner]} (+${pts})`;
    }

    const nextScores = {
      ...state.scores,
      [winner]: Math.min(state.targetScore, state.scores[winner] + pts),
    };
    const isMatchOver = nextScores[winner] >= state.targetScore;

    if (isMatchOver) {
      return {
        ...state,
        scores: nextScores,
        envidoPlayed: true,
        pendingEnvido: null,
        envidoResultText: resultText,
        handWinner: winner,
        handEndReason: resultText,
        matchWinner: winner,
        phase: 'GAME_OVER',
        ...appendLog(state, player, 'result', resultText),
      };
    }

    if (prevTrucoPending) {
      return {
        ...state,
        scores: nextScores,
        envidoPlayed: true,
        pendingEnvido: null,
        envidoResultText: resultText,
        pendingTruco: prevTrucoPending,
        phase: 'TRUCO_RESPONSE',
        turn: prevTrucoPending.responder,
        ...appendLog(state, player, 'response', resultText),
      };
    }

    return {
      ...state,
      scores: nextScores,
      envidoPlayed: true,
      pendingEnvido: null,
      envidoResultText: resultText,
      phase: 'PLAYING',
      turn: getExpectedPlayTurn(state),
      ...appendLog(state, player, 'response', resultText),
    };
  }

  if (action.type === 'SING_TRUCO') {
    const valid =
      (action.call === 'truco' && actions.canTruco) ||
      (action.call === 'retruco' && actions.canRetruco) ||
      (action.call === 'vale_cuatro' && actions.canValeCuatro);
    if (!valid) return state;

    const player = action.player;
    const opp = otherPlayer(player);
    const level: 2 | 3 | 4 =
      action.call === 'truco' ? 2 : action.call === 'retruco' ? 3 : 4;

    // If raising directly from TRUCO_RESPONSE without saying Quiero first,
    // the previous level is now implicitly accepted!
    const implicitLevel: TrucoLevel =
      state.phase === 'TRUCO_RESPONSE' && state.pendingTruco
        ? ((state.pendingTruco.level - 1) as TrucoLevel)
        : state.trucoLevel;

    const nextTrucoLevel: TrucoLevel =
      state.phase === 'TRUCO_RESPONSE' && state.pendingTruco
        ? state.pendingTruco.level
        : implicitLevel;

    return {
      ...state,
      trucoLevel: nextTrucoLevel,
      phase: 'TRUCO_RESPONSE',
      pendingTruco: {
        level,
        call: action.call,
        caller: player,
        responder: opp,
      },
      turn: opp,
      ...appendLog(state, player, 'canto', `${playerNames[player]} cantó ${formatTrucoCall(action.call)}`),
    };
  }

  if (action.type === 'RESPOND_TRUCO') {
    if (state.phase !== 'TRUCO_RESPONSE' || !state.pendingTruco || !actions.canQuiero) {
      return state;
    }

    const player = action.player;
    const { level, caller } = state.pendingTruco;

    if (action.accept) {
      return {
        ...state,
        trucoLevel: level,
        trucoOwner: player,
        pendingTruco: null,
        phase: 'PLAYING',
        turn: getExpectedPlayTurn(state),
        ...appendLog(state, player, 'response', `${playerNames[player]} dijo ¡Quiero!`),
      };
    }

    // Declined Truco
    const pts = level - 1;
    const nextScores = {
      ...state.scores,
      [caller]: Math.min(state.targetScore, state.scores[caller] + pts),
    };
    const isMatchOver = nextScores[caller] >= state.targetScore;
    const reason = `${playerNames[player]} no quiso · ${playerNames[caller]} (+${pts} pt${pts > 1 ? 's' : ''})`;

    return {
      ...state,
      scores: nextScores,
      pendingTruco: null,
      handWinner: caller,
      handEndReason: reason,
      matchWinner: isMatchOver ? caller : null,
      phase: isMatchOver ? 'GAME_OVER' : 'HAND_OVER',
      ...appendLog(state, player, 'result', reason),
    };
  }

  if (action.type === 'FOLD') {
    if (!actions.canFold) return state;

    const player = action.player;
    const winner = otherPlayer(player);
    const untouchedR1 =
      state.roundIndex === 0 &&
      !state.envidoPlayed &&
      state.playedCards.p1[0] === null &&
      state.playedCards.p2[0] === null;

    const pts = untouchedR1 && state.trucoLevel === 1 ? 2 : state.trucoLevel;
    const nextScores = {
      ...state.scores,
      [winner]: Math.min(state.targetScore, state.scores[winner] + pts),
    };
    const isMatchOver = nextScores[winner] >= state.targetScore;
    const reason = `${playerNames[player]} se fue al mazo · ${playerNames[winner]} (+${pts} pt${pts > 1 ? 's' : ''})`;

    return {
      ...state,
      scores: nextScores,
      handWinner: winner,
      handEndReason: reason,
      matchWinner: isMatchOver ? winner : null,
      phase: isMatchOver ? 'GAME_OVER' : 'HAND_OVER',
      ...appendLog(state, player, 'fold', reason),
    };
  }

  return state;
}
