import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraFeed } from './components/CameraFeed';
import { NoteWheel } from './components/wheel/NoteWheel';
import { detectHands, INDEX_FINGERTIP, initHandTracker } from './tracking/handTracker';
import { getWheelHit } from './lib/wheelMath';
import { noteToFrequency } from './lib/noteFrequencies';
import { SynthEngine } from './audio/SynthEngine';
import { useAppStore } from './state/appStore';

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const synthRef = useRef<SynthEngine | null>(null);
  const [ready, setReady] = useState(false);

  const wheels = useAppStore((s) => s.wheels);
  const activeNotes = useAppStore((s) => s.activeNotes);
  const setActiveNote = useAppStore((s) => s.setActiveNote);

  useEffect(() => {
    let stream: MediaStream;
    let rafId: number;

    async function setup() {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      await initHandTracker();
      synthRef.current = new SynthEngine();
      setReady(true);
      loop();
    }

    function loop() {
      rafId = requestAnimationFrame(loop);
      const video = videoRef.current;
      const container = containerRef.current;
      if (!video || !container || video.readyState < 2) return;

      const result = detectHands(video, performance.now());
      const containerRect = container.getBoundingClientRect();
      const seenWheelIds = new Set<string>();
      const { wheels: currentWheels, activeNotes: currentActiveNotes } = useAppStore.getState();

      if (result?.landmarks?.length) {
        result.landmarks.forEach((landmarks, handIdx) => {
          // MediaPipe reports handedness against the raw (unmirrored) frame,
          // so what it calls "Left" is the user's right hand in a selfie view.
          const handedness = result.handednesses[handIdx]?.[0]?.categoryName;
          const hand = handedness === 'Left' ? 'right' : 'left';

          const wheel = currentWheels.find((w) => w.hand === hand);
          if (!wheel) return;

          const el = wheelRefs.current[wheel.id];
          if (!el) return;
          const wheelRect = el.getBoundingClientRect();
          const cx = wheelRect.left - containerRect.left + wheelRect.width / 2;
          const cy = wheelRect.top - containerRect.top + wheelRect.height / 2;
          const outerR = wheelRect.width * 0.47;
          const innerR = wheelRect.width * 0.17;

          const tip = landmarks[INDEX_FINGERTIP];
          const px = (1 - tip.x) * containerRect.width; // mirror to match visual video
          const py = tip.y * containerRect.height;

          const hit = getWheelHit(px, py, cx, cy, outerR, innerR);
          seenWheelIds.add(wheel.id);

          if (hit.note !== currentActiveNotes[wheel.id]) {
            setActiveNote(wheel.id, hit.note);
            if (hit.note) {
              const freq = noteToFrequency(hit.note, wheel.octaveShift);
              synthRef.current?.noteOn(wheel.id, freq, wheel.waveform);
            } else {
              synthRef.current?.noteOff(wheel.id);
            }
          }
        });
      }

      currentWheels.forEach((w) => {
        if (!seenWheelIds.has(w.id) && currentActiveNotes[w.id]) {
          setActiveNote(w.id, null);
          synthRef.current?.noteOff(w.id);
        }
      });
    }

    setup();
    return () => {
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [setActiveNote]);

  const handleFirstInteraction = useCallback(() => synthRef.current?.resume(), []);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white" onClick={handleFirstInteraction}>
      <div
        ref={containerRef}
        className="relative mx-auto aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-black"
      >
        <CameraFeed ref={videoRef} />

        <div className="absolute inset-0 flex items-center justify-between px-6 md:px-16">
          {wheels.map((w) => (
            <div key={w.id} ref={(el) => { wheelRefs.current[w.id] = el; }}>
              <NoteWheel activeNote={activeNotes[w.id] ?? null} label={`${w.hand} hand`} size={260} />
            </div>
          ))}
        </div>

        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-sm text-white/60">
            Starting camera &amp; hand tracking… (click once to enable audio)
          </div>
        )}
      </div>
    </div>
  );
}