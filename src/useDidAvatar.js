import { useState, useRef, useCallback, useEffect } from 'react';
import * as sdk from '@d-id/client-sdk';

// ─── D-ID avatar as a render/voice layer only ────────────────────────
// This hook wraps @d-id/client-sdk. We DON'T use D-ID's built-in chat/LLM —
// the avatar only renders video and speaks whatever text we pass to speak().
// Answers come from our own /api/ask backend (see PORTFOLIO-AI-AVATAR-PLAN.md).
//
// If the avatar can't connect or D-ID errors (e.g. out of streaming credits),
// `speechDisabled` flips true and the app falls back to a pure text chatbot.
// ─────────────────────────────────────────────────────────────────────

const AGENT_ID = import.meta.env.VITE_DID_AGENT_ID;
const CLIENT_KEY = import.meta.env.VITE_DID_CLIENT_KEY;

export function useDidAvatar() {
  const [connectionState, setConnectionState] = useState('idle');
  const [speechDisabled, setSpeechDisabled] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [log, setLog] = useState([]);
  // 'START' while the avatar is actively speaking; 'STOP' when idle.
  const [videoState, setVideoState] = useState('STOP');
  // Pre-rendered idle-face video URL — shown as the resting visual so visitors
  // see the real face even when live streaming is blank (e.g. D-ID trial plan).
  const [idleVideoUrl, setIdleVideoUrl] = useState(null);

  const videoRef = useRef(null);
  const agentManagerRef = useRef(null);

  const addLog = useCallback((line) => {
    const stamp = new Date().toLocaleTimeString();
    setLog((prev) => [...prev, `[${stamp}] ${line}`]);
    // eslint-disable-next-line no-console
    console.log('[AI Shmuel Twin]', line);
  }, []);

  const connect = useCallback(async () => {
    if (agentManagerRef.current) return;

    if (!AGENT_ID || !CLIENT_KEY) {
      // No D-ID config → run as text-only chatbot rather than failing.
      setSpeechDisabled(true);
      setErrorMsg(
        'No D-ID config (VITE_DID_AGENT_ID / VITE_DID_CLIENT_KEY). Running in text-only mode.'
      );
      addLog('D-ID not configured — text-only chatbot mode.');
      return;
    }

    setErrorMsg(null);
    setConnectionState('connecting');
    addLog('Creating agent manager…');

    const callbacks = {
      onSrcObjectReady(stream) {
        if (videoRef.current) videoRef.current.srcObject = stream;
        addLog('Video stream ready.');
      },
      onConnectionStateChange(state) {
        setConnectionState(state);
        addLog(`Connection state: ${state}`);
      },
      onVideoStateChange(state) {
        setVideoState(state);
        addLog(`Video state: ${state}`);
      },
      onError(error, errorData) {
        const detail =
          errorData && Object.keys(errorData).length ? ` ${JSON.stringify(errorData)}` : '';
        const msg = `${error?.message ?? error}${detail}`;
        setErrorMsg(msg);
        addLog(`ERROR: ${msg}`);
        // Any D-ID error (commonly: out of credits) → degrade to text mode.
        setSpeechDisabled(true);
      },
    };

    try {
      const agentManager = await sdk.createAgentManager(AGENT_ID, {
        auth: { type: 'key', clientKey: CLIENT_KEY },
        callbacks,
        streamOptions: { compatibilityMode: 'auto', streamWarmup: true },
      });
      agentManagerRef.current = agentManager;
      addLog(
        `Agent loaded: ${agentManager.agent?.preview_name ?? agentManager.agent?.id ?? 'unknown'}`
      );

      // Grab the pre-rendered idle-face video so we can show the real face as
      // the resting visual (the live stream is blank on D-ID trial plans).
      const idleFromSdk = agentManager.agent?.presenter?.idle_video;
      if (idleFromSdk) {
        setIdleVideoUrl(idleFromSdk);
      } else {
        fetch(`https://api.d-id.com/agents/${AGENT_ID}`, {
          headers: { Authorization: `Client-Key ${CLIENT_KEY}` },
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => {
            if (j?.presenter?.idle_video) setIdleVideoUrl(j.presenter.idle_video);
          })
          .catch(() => {});
      }
      await agentManager.connect();
      addLog('connect() resolved.');
    } catch (err) {
      setErrorMsg(err?.message ?? String(err));
      addLog(`connect() failed: ${err?.message ?? err} — falling back to text mode.`);
      setConnectionState('fail');
      setSpeechDisabled(true);
      agentManagerRef.current = null;
    }
  }, [addLog]);

  // Make the avatar speak arbitrary text. Returns true if it actually spoke,
  // false if we're in text-only mode (caller should render the answer instead).
  const speak = useCallback(
    async (text) => {
      if (speechDisabled || !agentManagerRef.current || connectionState !== 'connected') {
        return false;
      }
      try {
        await agentManagerRef.current.speak({ type: 'text', input: text });
        return true;
      } catch (err) {
        setErrorMsg(err?.message ?? String(err));
        addLog(`speak() failed: ${err?.message ?? err} — falling back to text.`);
        setSpeechDisabled(true);
        return false;
      }
    },
    [speechDisabled, connectionState, addLog]
  );

  const disconnect = useCallback(async () => {
    try {
      await agentManagerRef.current?.disconnect();
    } finally {
      agentManagerRef.current = null;
      setConnectionState('idle');
      addLog('Disconnected.');
    }
  }, [addLog]);

  useEffect(() => {
    return () => {
      agentManagerRef.current?.disconnect().catch(() => {});
    };
  }, []);

  return {
    videoRef,
    connectionState,
    speechDisabled,
    errorMsg,
    log,
    videoState,
    idleVideoUrl,
    connect,
    disconnect,
    speak,
  };
}
