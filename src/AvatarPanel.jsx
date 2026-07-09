import { useState, useEffect } from 'react';
import { styles, badgeStyle } from './styles';

// Presentational avatar panel: the D-ID video + connection controls.
//
// Two stacked video layers:
//  - base: the pre-rendered idle-face video (real face, shown at rest). This is
//    what visitors see on D-ID trial plans, where the live stream is blank.
//  - overlay: the live D-ID stream, shown only while actually speaking
//    (videoState === 'START'), so a paid plan's talking head still appears.
//
// The box adopts the currently-shown video's NATIVE aspect ratio (with
// object-fit: contain) so the whole image is always visible — never cropped,
// never stretched — and it adapts if the live/idle streams differ in shape.
//
// If there's no visual at all (D-ID not configured / never connected and no idle
// video), we fall back to the plain text-mode banner.
export default function AvatarPanel({
  videoRef,
  connectionState,
  speechDisabled,
  idleVideoUrl,
  videoState,
  onConnect,
  onDisconnect,
}) {
  const isConnected = connectionState === 'connected';
  const talking = videoState === 'START';
  const hasVisual = idleVideoUrl || connectionState === 'connected' || connectionState === 'connecting';

  // Track each layer's native aspect ratio so the box can match whichever is
  // showing. The live stream can change resolution (idle → talking), so we also
  // listen for its 'resize' event.
  const [idleAspect, setIdleAspect] = useState(null);
  const [liveAspect, setLiveAspect] = useState(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    const update = () => {
      if (v.videoWidth && v.videoHeight) setLiveAspect(v.videoWidth / v.videoHeight);
    };
    v.addEventListener('loadedmetadata', update);
    v.addEventListener('resize', update);
    update();
    return () => {
      v.removeEventListener('loadedmetadata', update);
      v.removeEventListener('resize', update);
    };
  }, [videoRef, connectionState]);

  const aspect = (talking ? liveAspect || idleAspect : idleAspect || liveAspect) || 1;

  if (!hasVisual) {
    return (
      <div style={styles.textModeBanner}>
        💬 <strong>Text mode.</strong> The video avatar is unavailable (no D-ID
        connection or out of streaming credits), so I'll answer in text. Everything
        else works the same.
      </div>
    );
  }

  return (
    <>
      <div style={{ ...styles.videoWrap, aspectRatio: String(aspect) }}>
        {idleVideoUrl && (
          <video
            key={idleVideoUrl}
            src={idleVideoUrl}
            autoPlay
            loop
            muted
            playsInline
            onLoadedMetadata={(e) =>
              setIdleAspect(e.target.videoWidth / e.target.videoHeight || null)
            }
            style={{ ...styles.videoLayer, opacity: talking ? 0 : 1 }}
          />
        )}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{ ...styles.videoLayer, opacity: talking ? 1 : 0 }}
        />
        <span style={{ ...styles.badge, ...badgeStyle(connectionState) }}>
          {connectionState}
        </span>
      </div>

      {speechDisabled ? (
        <div style={styles.textModeNote}>
          💬 Voice is unavailable right now — I'll answer in text below.
        </div>
      ) : (
        <div style={styles.buttonRow}>
          <button
            onClick={onConnect}
            disabled={connectionState === 'connecting' || isConnected}
            style={{
              ...styles.button,
              ...(connectionState === 'connecting' || isConnected ? styles.buttonDisabled : {}),
            }}
          >
            {isConnected ? 'Connected' : 'Connect'}
          </button>
          <button
            onClick={onDisconnect}
            disabled={connectionState === 'idle'}
            style={{
              ...styles.button,
              ...styles.buttonGhost,
              ...(connectionState === 'idle' ? styles.buttonDisabled : {}),
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </>
  );
}
