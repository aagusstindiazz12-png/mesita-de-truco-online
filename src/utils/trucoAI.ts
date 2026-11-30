import {
  calculateEnvidoPoints,
  Card,
  GameAction,
  getAvailableActions,
  MatchState,
  PlayerId,
} from './trucoEngine';
import {
  BOT_PROFILES,
  BotPersonaId,
  pickBotDialogue,
} from './botDialogues';

export type { BotPersonaId };
export { BOT_PROFILES };

export interface BotDecision {
  action: GameAction;
  quote?: string;
}

function evaluateHandStrength(cards: Card[]): number {
  if (cards.length === 0) return 0;
  const sorted = [...cards].sort((a, b) => b.power - a.power);
  const top = sorted[0]?.power ?? 0;
  const second = sorted[1]?.power ?? 0;
  return top * 1.45 + second * 0.95;
}

export function decideBotMove(
  state: MatchState,
  botId: PlayerId,
  personaId: BotPersonaId,
  lastQuote?: string | null
): BotDecision | null {
  const actions = getAvailableActions(state, botId);
  const persona = BOT_PROFILES[personaId];
  const oppId: PlayerId = botId === 'p1' ? 'p2' : 'p1';

  if (state.turn !== botId || state.phase === 'HAND_OVER' || state.phase === 'GAME_OVER') {
    return null;
  }

  const envidoPts = calculateEnvidoPoints(state.initialHands[botId]);
  const myCards = state.hands[botId];
  const strength = evaluateHandStrength(myCards);
  const oppCardThisRound = state.playedCards[oppId][state.roundIndex];

  // 1. Responding to ENVIDO
  if (state.phase === 'ENVIDO_RESPONSE' && state.pendingEnvido) {
    const seq = state.pendingEnvido.sequence;
    const isFalta = seq.includes('falta_envido');
    const isReal = seq.includes('real_envido');

    if (envidoPts >= 31) {
      if (actions.canFaltaEnvido && envidoPts >= 32 && Math.random() < persona.aggression) {
        return {
          action: { type: 'SING_ENVIDO', player: botId, call: 'falta_envido' },
          quote: pickBotDialogue(personaId, 'singEnvido', lastQuote),
        };
      }
      if (actions.canRealEnvido && envidoPts >= 30 && Math.random() < 0.55) {
        return {
          action: { type: 'SING_ENVIDO', player: botId, call: 'real_envido' },
          quote: pickBotDialogue(personaId, 'singEnvido', lastQuote),
        };
      }
      if (actions.canEnvido && seq.length === 1 && Math.random() < 0.45) {
        return {
          action: { type: 'SING_ENVIDO', player: botId, call: 'envido' },
          quote: pickBotDialogue(personaId, 'singEnvido', lastQuote),
        };
      }
      return {
        action: { type: 'RESPOND_ENVIDO', player: botId, accept: true },
        quote: pickBotDialogue(personaId, 'acceptEnvido', lastQuote),
      };
    }

    if (envidoPts >= 26 && (!isFalta || Math.random() < 0.35)) {
      if (isReal && envidoPts < 28 && Math.random() > persona.aggression) {
        return {
          action: { type: 'RESPOND_ENVIDO', player: botId, accept: false },
          quote: pickBotDialogue(personaId, 'declineEnvido', lastQuote),
        };
      }
      return {
        action: { type: 'RESPOND_ENVIDO', player: botId, accept: true },
        quote: pickBotDialogue(personaId, 'acceptEnvido', lastQuote),
      };
    }

    if (envidoPts >= 23 && seq.length === 1 && Math.random() < persona.bluffRate * 0.6) {
      return {
        action: { type: 'RESPOND_ENVIDO', player: botId, accept: true },
        quote: pickBotDialogue(personaId, 'acceptEnvido', lastQuote),
      };
    }

    return {
      action: { type: 'RESPOND_ENVIDO', player: botId, accept: false },
      quote: pickBotDialogue(personaId, 'declineEnvido', lastQuote),
    };
  }

  // 2. Responding to TRUCO / RETRUCO / VALE CUATRO
  if (state.phase === 'TRUCO_RESPONSE' && state.pendingTruco) {
    // "El envido está primero"
    if (actions.canEnvido && envidoPts >= 27 && Math.random() < 0.78) {
      const call = envidoPts >= 31 && Math.random() < 0.5 ? 'real_envido' : 'envido';
      return {
        action: { type: 'SING_ENVIDO', player: botId, call },
        quote: pickBotDialogue(personaId, 'singEnvido', lastQuote),
      };
    }

    const level = state.pendingTruco.level;
    const round1WonByBot = state.roundOutcomes[0] === botId;
    const round1LostByBot = state.roundOutcomes[0] === oppId;
    const adjustedStrength =
      strength + (round1WonByBot ? 4 : 0) - (round1LostByBot ? 3 : 0);

    const threshold = level === 2 ? 18.5 : level === 3 ? 22.5 : 25.5;

    if (adjustedStrength >= threshold + 5.5) {
      if (actions.canRetruco && Math.random() < persona.aggression) {
        return {
          action: { type: 'SING_TRUCO', player: botId, call: 'retruco' },
          quote: pickBotDialogue(personaId, 'singRetruco', lastQuote),
        };
      }
      if (actions.canValeCuatro && Math.random() < persona.aggression) {
        return {
          action: { type: 'SING_TRUCO', player: botId, call: 'vale_cuatro' },
          quote: pickBotDialogue(personaId, 'singRetruco', lastQuote),
        };
      }
    }

    if (Math.random() < persona.bluffRate * 0.35 && actions.canRetruco) {
      return {
        action: { type: 'SING_TRUCO', player: botId, call: 'retruco' },
        quote: pickBotDialogue(personaId, 'singRetruco', lastQuote),
      };
    }

    if (adjustedStrength >= threshold || (level === 2 && Math.random() < persona.bluffRate * 0.45)) {
      return {
        action: { type: 'RESPOND_TRUCO', player: botId, accept: true },
        quote: pickBotDialogue(personaId, 'acceptTruco', lastQuote),
      };
    }

    return {
      action: { type: 'RESPOND_TRUCO', player: botId, accept: false },
      quote: pickBotDialogue(personaId, 'declineTruco', lastQuote),
    };
  }

  // 3. Normal PLAYING turn
  if (actions.canEnvido && (envidoPts >= 26 || Math.random() < persona.bluffRate * 0.55)) {
    const call = envidoPts >= 32 && Math.random() < 0.4 ? 'real_envido' : 'envido';
    return {
      action: { type: 'SING_ENVIDO', player: botId, call },
      quote: pickBotDialogue(personaId, 'singEnvido', lastQuote),
    };
  }

  if (
    actions.canFold &&
    state.roundIndex >= 1 &&
    state.roundOutcomes[0] === oppId &&
    oppCardThisRound &&
    myCards.every((c) => c.power < oppCardThisRound.power) &&
    state.trucoLevel === 1
  ) {
    return {
      action: { type: 'FOLD', player: botId },
      quote: pickBotDialogue(personaId, 'fold', lastQuote),
    };
  }

  const round1WonByBot = state.roundOutcomes[0] === botId;
  const effectiveStrength = strength + (round1WonByBot ? 4 : 0);

  if (
    actions.canTruco &&
    ((effectiveStrength >= 21.5 && Math.random() < persona.aggression) ||
      (state.roundIndex === 2 && (myCards[0]?.power ?? 0) >= 10 && Math.random() < 0.75) ||
      (Math.random() < persona.bluffRate * 0.35 && state.roundIndex >= 1))
  ) {
    return {
      action: { type: 'SING_TRUCO', player: botId, call: 'truco' },
      quote: pickBotDialogue(personaId, 'singTruco', lastQuote),
    };
  }

  if (actions.canRetruco && effectiveStrength >= 24 && Math.random() < persona.aggression * 0.85) {
    return {
      action: { type: 'SING_TRUCO', player: botId, call: 'retruco' },
      quote: pickBotDialogue(personaId, 'singRetruco', lastQuote),
    };
  }

  if (actions.canValeCuatro && effectiveStrength >= 27 && Math.random() < persona.aggression) {
    return {
      action: { type: 'SING_TRUCO', player: botId, call: 'vale_cuatro' },
      quote: pickBotDialogue(personaId, 'singRetruco', lastQuote),
    };
  }

  const sortedAsc = [...myCards].sort((a, b) => a.power - b.power);
  const sortedDesc = [...sortedAsc].reverse();

  let chosen: Card;
  if (oppCardThisRound) {
    const winningCards = sortedAsc.filter((c) => c.power > oppCardThisRound.power);
    if (winningCards.length > 0) {
      chosen = winningCards[0];
    } else {
      const tying = sortedAsc.find((c) => c.power === oppCardThisRound.power);
      chosen = tying && state.roundOutcomes[0] === botId ? tying : sortedAsc[0];
    }
  } else {
    if (state.roundIndex === 0) {
      chosen =
        sortedDesc.length >= 2 && sortedDesc[0].power >= 13
          ? sortedDesc[1]
          : sortedDesc[0];
    } else {
      chosen = sortedDesc[0];
    }
  }

  const cardQuote =
    chosen.power >= 13 && Math.random() < 0.75
      ? pickBotDialogue(personaId, 'strongCard', lastQuote)
      : undefined;

  return {
    action: { type: 'PLAY_CARD', player: botId, cardId: chosen.id },
    quote: cardQuote,
  };
}
