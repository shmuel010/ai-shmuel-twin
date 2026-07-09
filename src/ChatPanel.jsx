import { useState, useRef, useEffect } from 'react';
import { styles } from './styles';
import { useSpeechInput } from './useSpeechInput';

// Chat transcript + text input + optional mic (voice) input.
// `messages` is [{ role: 'user' | 'avatar', text }]. `onSend(text)` is called
// on submit (typed or spoken). `busy` disables input while an answer is pending.
// `suggestions` are clickable starter questions shown until the visitor asks.
export default function ChatPanel({ messages, onSend, busy, suggestions = [] }) {
  const [value, setValue] = useState('');
  const transcriptRef = useRef(null);

  // Show starter chips until the visitor has asked their first question.
  const hasAsked = messages.some((m) => m.role === 'user');
  const showSuggestions = suggestions.length > 0 && !hasAsked;

  // Keep the newest message in view whenever the transcript grows or a reply
  // starts pending.
  useEffect(() => {
    const el = transcriptRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const submit = (text) => {
    const q = text.trim();
    if (!q || busy) return;
    setValue('');
    onSend(q);
  };

  const { supported: micSupported, listening, toggle } = useSpeechInput({
    onResult: (transcript) => submit(transcript),
  });

  return (
    <>
      <div style={styles.transcript} ref={transcriptRef}>
        {messages.length === 0 ? (
          <span style={styles.transcriptEmpty}>
            Ask me anything about Shmuel's background, projects, or experience…
          </span>
        ) : (
          messages.map((m, i) => (
            <div key={i} style={m.role === 'user' ? styles.bubbleUser : styles.bubbleAvatar}>
              {m.text}
            </div>
          ))
        )}
      </div>

      {showSuggestions && (
        <div style={styles.chipsRow}>
          {suggestions.map((q) => (
            <button
              key={q}
              type="button"
              style={styles.chip}
              disabled={busy}
              onClick={() => submit(q)}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        style={styles.inputRow}
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
      >
        <input
          style={styles.input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={busy ? 'Thinking…' : listening ? 'Listening…' : 'Type your question'}
          disabled={busy}
          aria-label="Your question"
        />
        {micSupported && (
          <button
            type="button"
            onClick={toggle}
            disabled={busy}
            title={listening ? 'Stop listening' : 'Ask by voice'}
            aria-label={listening ? 'Stop listening' : 'Ask by voice'}
            style={{ ...styles.micButton, ...(listening ? styles.micListening : {}) }}
          >
            {listening ? '■' : '🎤'}
          </button>
        )}
        <button
          type="submit"
          disabled={busy || !value.trim()}
          style={{
            ...styles.button,
            ...(busy || !value.trim() ? styles.buttonDisabled : {}),
          }}
        >
          Send
        </button>
      </form>
    </>
  );
}
