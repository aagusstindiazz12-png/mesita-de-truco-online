import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyGameAction,
  createInitialMatch,
  GameAction,
  MatchState,
  PlayerId,
} from '../utils/trucoEngine';

export type RoomStatus = 'IDLE' | 'WAITING_FOR_GUEST' | 'CONNECTED';

export interface MultiplayerRoomState {
  roomCode: string;
  matchState: MatchState;
  hostName: string;
  guestName: string;
  guestConnected: boolean;
  updatedAt: number;
}

type SyncEnvelope =
  | { kind: 'JOIN_REQUEST'; roomCode: string; guestName: string; senderId: string }
  | { kind: 'SYNC_STATE'; roomCode: string; payload: MultiplayerRoomState; senderId: string }
  | { kind: 'GUEST_ACTION'; roomCode: string; action: GameAction; senderId: string }
  | { kind: 'LEAVE_ROOM'; roomCode: string; role: PlayerId; senderId: string };

export interface MultiplayerTransportConfig {
  /**
   * Para conectar multijugador remoto en producción (Vercel):
   * 1) Supabase Realtime: configurá VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Vercel
   *    y suscribite a un canal `supabase.channel('truco:' + roomCode)` usando `.send({ type: 'broadcast' })`.
   * 2) Firebase Realtime Database: configurá VITE_FIREBASE_DATABASE_URL y escuchá `/rooms/${roomCode}`.
   *
   * Por defecto utiliza BroadcastChannel + localStorage para partidas instantáneas en 2 pestañas locales.
   */
  provider: 'local_broadcast' | 'supabase' | 'firebase';
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  firebaseDatabaseUrl?: string;
}

const STORAGE_PREFIX = 'cafe_el_ancho_room_';
const CHANNEL_PREFIX = 'cafe_el_ancho_bc_';

function generateRoomCode(): string {
  const words = ['BAR', 'CAFE', 'TANGO', 'PUCHO', 'COPA'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${word}-${num}`;
}

export function detectConfiguredTransport(): MultiplayerTransportConfig {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const firebaseDatabaseUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined;

  if (supabaseUrl && supabaseAnonKey) {
    return { provider: 'supabase', supabaseUrl, supabaseAnonKey };
  }
  if (firebaseDatabaseUrl) {
    return { provider: 'firebase', firebaseDatabaseUrl };
  }
  return { provider: 'local_broadcast' };
}

export function useMultiplayerSync() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [localPlayer, setLocalPlayer] = useState<PlayerId>('p1');
  const [roomStatus, setRoomStatus] = useState<RoomStatus>('IDLE');
  const [roomState, setRoomState] = useState<MultiplayerRoomState | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const clientIdRef = useRef<string>(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `client-${Math.random().toString(36).slice(2, 10)}`
  );
  const channelRef = useRef<BroadcastChannel | null>(null);
  const roomStateRef = useRef<MultiplayerRoomState | null>(null);
  roomStateRef.current = roomState;

  const localPlayerRef = useRef<PlayerId>(localPlayer);
  localPlayerRef.current = localPlayer;

  const transportConfig = detectConfiguredTransport();

  const persistAndBroadcast = useCallback((nextRoom: MultiplayerRoomState) => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${nextRoom.roomCode}`, JSON.stringify(nextRoom));
    } catch {
      // Ignore quota errors in restricted sandboxes
    }
    const envelope: SyncEnvelope = {
      kind: 'SYNC_STATE',
      roomCode: nextRoom.roomCode,
      payload: nextRoom,
      senderId: clientIdRef.current,
    };
    channelRef.current?.postMessage(envelope);
    try {
      localStorage.setItem(
        `${STORAGE_PREFIX}event_${nextRoom.roomCode}`,
        JSON.stringify({ ...envelope, ts: Date.now() })
      );
    } catch {
      // Ignore
    }
  }, []);

  const sendEnvelope = useCallback((envelope: SyncEnvelope) => {
    channelRef.current?.postMessage(envelope);
    try {
      localStorage.setItem(
        `${STORAGE_PREFIX}event_${envelope.roomCode}`,
        JSON.stringify({ ...envelope, ts: Date.now() })
      );
    } catch {
      // Ignore
    }
  }, []);

  const handleIncomingEnvelope = useCallback(
    (envelope: SyncEnvelope) => {
      if (envelope.senderId === clientIdRef.current) return;

      const currentRoom = roomStateRef.current;

      if (envelope.kind === 'JOIN_REQUEST' && localPlayerRef.current === 'p1') {
        if (!currentRoom || currentRoom.roomCode !== envelope.roomCode) return;
        const updated: MultiplayerRoomState = {
          ...currentRoom,
          guestName: envelope.guestName || 'Invitado',
          guestConnected: true,
          updatedAt: Date.now(),
        };
        setRoomState(updated);
        setRoomStatus('CONNECTED');
        persistAndBroadcast(updated);
        return;
      }

      if (envelope.kind === 'SYNC_STATE') {
        if (localPlayerRef.current === 'p2') {
          setRoomState(envelope.payload);
          setRoomStatus(envelope.payload.guestConnected ? 'CONNECTED' : 'WAITING_FOR_GUEST');
        }
        return;
      }

      if (envelope.kind === 'GUEST_ACTION' && localPlayerRef.current === 'p1') {
        if (!currentRoom || currentRoom.roomCode !== envelope.roomCode) return;
        const names: Record<PlayerId, string> = {
          p1: currentRoom.hostName,
          p2: currentRoom.guestName,
        };
        const nextMatch = applyGameAction(currentRoom.matchState, envelope.action, names);
        const updated: MultiplayerRoomState = {
          ...currentRoom,
          matchState: nextMatch,
          updatedAt: Date.now(),
        };
        setRoomState(updated);
        persistAndBroadcast(updated);
        return;
      }

      if (envelope.kind === 'LEAVE_ROOM') {
        if (localPlayerRef.current === 'p1' && envelope.role === 'p2' && currentRoom) {
          const updated: MultiplayerRoomState = {
            ...currentRoom,
            guestConnected: false,
            updatedAt: Date.now(),
          };
          setRoomState(updated);
          setRoomStatus('WAITING_FOR_GUEST');
        } else if (localPlayerRef.current === 'p2' && envelope.role === 'p1') {
          setErrorMsg('El anfitrión cerró la mesa.');
          setRoomStatus('IDLE');
        }
      }
    },
    [persistAndBroadcast]
  );

  // Subscribe to BroadcastChannel + storage fallback when roomCode is active
  useEffect(() => {
    if (!roomCode) return;

    const channelName = `${CHANNEL_PREFIX}${roomCode}`;
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(channelName);
      bc.onmessage = (ev: MessageEvent<SyncEnvelope>) => {
        handleIncomingEnvelope(ev.data);
      };
      channelRef.current = bc;
    }

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === `${STORAGE_PREFIX}event_${roomCode}` && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue) as SyncEnvelope;
          handleIncomingEnvelope(parsed);
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('storage', onStorage);
      if (bc) {
        bc.close();
      }
      channelRef.current = null;
    };
  }, [roomCode, handleIncomingEnvelope]);

  const createRoom = useCallback(
    (targetScore: 15 | 30, hostName = 'Anfitrión') => {
      const code = generateRoomCode();
      const initialMatch = createInitialMatch(targetScore, 'p1');
      const initialRoom: MultiplayerRoomState = {
        roomCode: code,
        matchState: initialMatch,
        hostName,
        guestName: 'Rival Online',
        guestConnected: false,
        updatedAt: Date.now(),
      };

      setErrorMsg(null);
      setLocalPlayer('p1');
      setRoomCode(code);
      setRoomState(initialRoom);
      setRoomStatus('WAITING_FOR_GUEST');

      try {
        localStorage.setItem(`${STORAGE_PREFIX}${code}`, JSON.stringify(initialRoom));
      } catch {
        // Ignore
      }
      return code;
    },
    []
  );

  const joinRoom = useCallback(
    (rawCode: string, guestName = 'Invitado') => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setErrorMsg('Ingresá un código de sala válido.');
        return false;
      }

      setErrorMsg(null);
      setLocalPlayer('p2');
      setRoomCode(code);

      // Check localStorage immediately in case Host created it in another tab
      try {
        const saved = localStorage.getItem(`${STORAGE_PREFIX}${code}`);
        if (saved) {
          const parsed = JSON.parse(saved) as MultiplayerRoomState;
          setRoomState({ ...parsed, guestName, guestConnected: true });
          setRoomStatus('CONNECTED');
        } else {
          setRoomStatus('WAITING_FOR_GUEST');
        }
      } catch {
        setRoomStatus('WAITING_FOR_GUEST');
      }

      // Send join request right after channel mounts
      setTimeout(() => {
        const env: SyncEnvelope = {
          kind: 'JOIN_REQUEST',
          roomCode: code,
          guestName,
          senderId: clientIdRef.current,
        };
        if (typeof BroadcastChannel !== 'undefined') {
          const tempBc = new BroadcastChannel(`${CHANNEL_PREFIX}${code}`);
          tempBc.postMessage(env);
          tempBc.close();
        }
        try {
          localStorage.setItem(
            `${STORAGE_PREFIX}event_${code}`,
            JSON.stringify({ ...env, ts: Date.now() })
          );
        } catch {
          // Ignore
        }
      }, 60);

      return true;
    },
    []
  );

  const dispatchAction = useCallback(
    (action: GameAction) => {
      const currentRoom = roomStateRef.current;
      if (!currentRoom) return;

      if (localPlayerRef.current === 'p1') {
        const names: Record<PlayerId, string> = {
          p1: currentRoom.hostName,
          p2: currentRoom.guestName,
        };
        const nextMatch = applyGameAction(currentRoom.matchState, action, names);
        const updated: MultiplayerRoomState = {
          ...currentRoom,
          matchState: nextMatch,
          updatedAt: Date.now(),
        };
        setRoomState(updated);
        persistAndBroadcast(updated);
      } else {
        sendEnvelope({
          kind: 'GUEST_ACTION',
          roomCode: currentRoom.roomCode,
          action,
          senderId: clientIdRef.current,
        });
      }
    },
    [persistAndBroadcast, sendEnvelope]
  );

  const leaveRoom = useCallback(() => {
    if (roomCode) {
      sendEnvelope({
        kind: 'LEAVE_ROOM',
        roomCode,
        role: localPlayerRef.current,
        senderId: clientIdRef.current,
      });
    }
    setRoomCode(null);
    setRoomState(null);
    setRoomStatus('IDLE');
    setErrorMsg(null);
  }, [roomCode, sendEnvelope]);

  return {
    roomCode,
    localPlayer,
    roomStatus,
    roomState,
    errorMsg,
    transportConfig,
    createRoom,
    joinRoom,
    dispatchAction,
    leaveRoom,
  };
}
