import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { evaluate, type CheckId, type Reading, type Tip } from '../lib/checks';
import type { DocSpec } from '../lib/specs';
import { loadVision, read, type Mask } from '../lib/vision';

export type GuideState = 'starting' | 'loading' | 'live' | 'manual' | 'denied' | 'none';
export interface Shot { image: HTMLCanvasElement; reading: Reading | null; mask: Mask | null }

const HOLD_MS = 900;
const BABY_HOLD_MS = 350;
const NO_CHECKS: Record<CheckId, boolean> = { light: false, wall: false, distance: false, level: false, eyes: false };

/** Runs the camera, coaches the person and takes the photo when every check holds. */
export function useGuide(opts: {
  on: boolean;
  spec: DocSpec;
  baby: boolean;
  skipWall: boolean;
  video: RefObject<HTMLVideoElement>;
  oval: RefObject<HTMLDivElement>;
  onShot: (s: Shot) => void;
}) {
  const { on, spec, baby, video, oval } = opts;
  // Read through a ref so choosing a new background doesn't restart the camera.
  const skipWall = useRef(opts.skipWall);
  skipWall.current = opts.skipWall;
  const [state, setState] = useState<GuideState>('starting');
  const [pass, setPass] = useState(NO_CHECKS);
  const [tip, setTip] = useState<Tip | null>('noFace');
  const [shooting, setShooting] = useState(false);
  const [rear, setRear] = useState<boolean | null>(null);
  const [attempt, setAttempt] = useState(0);
  const useRear = rear ?? baby;
  const onShot = useRef(opts.onShot);
  onShot.current = opts.onShot;
  const shoot = useRef<() => void>(() => {});

  useEffect(() => {
    if (!on) return;
    let alive = true;
    let stream: MediaStream | null = null;
    let timer = 0;
    let busy = false;
    let hasGuide = false;
    setState('starting');
    setPass(NO_CHECKS);
    setTip('noFace');
    setShooting(false);

    const take = async (auto: boolean) => {
      const v = video.current;
      if (busy || !v?.videoWidth) return;
      busy = true;
      setShooting(true);
      // The preview is mirrored, the photo is not: an ID photo has to show the real face.
      const image = document.createElement('canvas');
      image.width = v.videoWidth;
      image.height = v.videoHeight;
      image.getContext('2d')!.drawImage(v, 0, 0);
      let shot: Shot = { image, reading: null, mask: null };
      if (hasGuide) {
        try {
          shot = { image, ...(await read(image, image.width, image.height)) };
        } catch {
          // Keep the photo. The result screen asks for a check by eye.
        }
      }
      if (!alive) return;
      // A blink can land on the exact frame we took. Go back to coaching instead of keeping it.
      if (auto && (!shot.reading || evaluate(shot.reading, spec, { baby, skipWall: skipWall.current }).tip)) {
        busy = false;
        setShooting(false);
        return;
      }
      onShot.current(shot);
    };
    shoot.current = () => void take(false);

    const loop = async () => {
      let mask: Mask | null = null;
      let n = 0;
      let good = 0;
      let last: Tip | null = 'noFace';
      const step = async () => {
        if (!alive) return;
        const v = video.current;
        if (v && v.readyState >= 2 && !busy && !document.hidden) {
          try {
            const r = await read(v, v.videoWidth, v.videoHeight, n % 4 ? mask : null);
            if (!alive) return;
            n++;
            mask = r.mask;
            const box = v.getBoundingClientRect();
            const ring = oval.current?.getBoundingClientRect();
            const scale = Math.max(box.width / v.videoWidth, box.height / v.videoHeight);
            const res = evaluate(r.reading, spec, { baby, skipWall: skipWall.current, guide: ring && scale ? {
              cx: v.videoWidth / 2,
              top: (ring.top - box.top - (box.height - v.videoHeight * scale) / 2) / scale,
              height: ring.height / scale,
            } : undefined });
            setPass(res.pass);
            // Change the words only when two readings agree, so they don't flicker.
            if (res.tip === last || !res.tip) setTip(res.tip);
            last = res.tip;
            const now = performance.now();
            if (res.tip) good = 0;
            else if (!good) good = now;
            else if (now - good > (baby ? BABY_HOLD_MS : HOLD_MS)) {
              good = 0;
              await take(true);
            }
          } catch {
            hasGuide = false;
            setState('manual');
            return;
          }
        }
        timer = window.setTimeout(step, 70);
      };
      await step();
    };

    (async () => {
      const guide = loadVision().then(() => true, () => false);
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera');
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: useRear ? 'environment' : 'user', width: { ideal: 1920 }, height: { ideal: 1440 } },
        });
      } catch (e) {
        if (alive) setState((e as Error).name === 'NotAllowedError' ? 'denied' : 'none');
        return;
      }
      const v = video.current;
      if (!alive || !v) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      v.srcObject = stream;
      stream.getVideoTracks()[0].onended = () => alive && setState('none');
      await v.play().catch(() => {});
      if (!alive) return;
      setState('loading');
      hasGuide = await guide;
      if (!alive) return;
      setState(hasGuide ? 'live' : 'manual');
      if (hasGuide) void loop();
    })();

    return () => {
      alive = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [on, spec, baby, useRear, attempt, video, oval]);

  return {
    state, pass, tip, shooting, mirrored: !useRear,
    take: useCallback(() => shoot.current(), []),
    flip: () => setRear(!useRear),
    retry: () => setAttempt((n) => n + 1),
  };
}
