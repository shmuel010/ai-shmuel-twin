import { useState, useCallback, useRef, useEffect } from 'react';
import AvatarPanel from './AvatarPanel';
import ChatPanel from './ChatPanel';
import { useDidAvatar } from './useDidAvatar';
import { ask } from './ask';
import { styles } from './styles';

// ─── Floating AI-twin launcher ───────────────────────────────────────
// A bottom-right button that opens a compact panel with the D-ID avatar
// (face + voice) and a chat. Answers come from our /api/ask brain; if D-ID
// is unavailable (e.g. out of streaming credits) it degrades to text chat.
// The panel auto-connects + greets the first time it's opened.
//
// Engagement: a dismissible teaser bubble pops up shortly after load (once per
// session) to invite a click; the panel offers suggested starter questions.
// ─────────────────────────────────────────────────────────────────────

const GREETING =
  "Hi, I'm Shmuel's AI twin. Ask me anything about his background, projects, or experience.";

// Clickable starter questions shown until the visitor asks something.
const SUGGESTIONS = [
  'What did you build at TechSee?',
  'Tell me about Agentic Flow',
  "What's your tech stack?",
];

const TEASER_DELAY_MS = 4000;
const TEASER_DISMISSED_KEY = 'twin-teaser-dismissed';

export default function TwinLauncher() {
  const avatar = useDidAvatar();
  const { connectionState, speechDisabled, errorMsg, speak, connect, disconnect } = avatar;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const connectedOnce = useRef(false);

  const pushMessage = useCallback((role, text) => {
    setMessages((prev) => [...prev, { role, text }]);
  }, []);

  // Show the teaser once per session, a few seconds after load, unless the
  // visitor already opened or dismissed it.
  useEffect(() => {
    if (open) return;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TEASER_DISMISSED_KEY) === '1';
    } catch {
      // sessionStorage may be unavailable (private mode) — just show the teaser.
    }
    if (dismissed) return;
    const t = setTimeout(() => setShowTeaser(true), TEASER_DELAY_MS);
    return () => clearTimeout(t);
  }, [open]);

  const dismissTeaser = useCallback(() => {
    setShowTeaser(false);
    try {
      sessionStorage.setItem(TEASER_DISMISSED_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  // Connect the avatar, then greet (spoken if possible, otherwise as text).
  const handleConnect = useCallback(async () => {
    await connect();
    await speak(GREETING);
    pushMessage('avatar', GREETING);
  }, [connect, speak, pushMessage]);

  const handleOpen = useCallback(() => {
    setOpen(true);
    dismissTeaser();
    if (!connectedOnce.current) {
      connectedOnce.current = true;
      handleConnect();
    }
  }, [handleConnect, dismissTeaser]);

  // A question came in (typed, spoken, or via a suggestion chip): show it, get
  // an answer, speak it.
  const handleSend = useCallback(
    async (question) => {
      pushMessage('user', question);
      setBusy(true);
      try {
        const answer = await ask(question);
        pushMessage('avatar', answer);
        await speak(answer);
      } catch (err) {
        pushMessage('avatar', `Sorry — something went wrong: ${err?.message ?? err}`);
      } finally {
        setBusy(false);
      }
    },
    [pushMessage, speak]
  );

  if (!open) {
    return (
      <>
        {showTeaser && (
          <div style={styles.teaserWrap}>
            <div style={styles.teaser} onClick={handleOpen} role="button" aria-label="Open chat">
              <button
                style={styles.teaserClose}
                onClick={(e) => {
                  e.stopPropagation();
                  dismissTeaser();
                }}
                aria-label="Dismiss"
              >
                ×
              </button>
              👋 Curious about my work? <strong style={styles.teaserStrong}>Ask my AI twin</strong> —
              I'll answer as Shmuel.
            </div>
          </div>
        )}
        <button style={styles.launcher} onClick={handleOpen} aria-label="Chat with Shmuel's AI twin">
          <span style={styles.launcherDot} />
          Ask my AI twin
        </button>
      </>
    );
  }

  return (
    <div style={styles.panel} role="dialog" aria-label="Shmuel's AI twin">
      <div style={styles.panelHeader}>
        <div>
          <p style={styles.panelTitle}>Shmuel's AI Twin</p>
          <div style={styles.panelSubtitle}>ask about my work · powered by Claude</div>
        </div>
        <button style={styles.panelClose} onClick={() => setOpen(false)} aria-label="Close">
          ×
        </button>
      </div>

      <div style={styles.panelBody}>
        <AvatarPanel
          videoRef={avatar.videoRef}
          connectionState={connectionState}
          speechDisabled={speechDisabled}
          idleVideoUrl={avatar.idleVideoUrl}
          videoState={avatar.videoState}
          onConnect={handleConnect}
          onDisconnect={disconnect}
        />

        {errorMsg && !speechDisabled && <div style={styles.error}>{errorMsg}</div>}

        <ChatPanel
          messages={messages}
          onSend={handleSend}
          busy={busy}
          suggestions={SUGGESTIONS}
        />
      </div>
    </div>
  );
}
