import { useCallback, useEffect, useRef, useState } from 'react';

function playBeep(freq = 660, durationMs = 90) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close().catch(() => {});
    }, durationMs);
  } catch {
    // Ignore audio context restrictions
  }
}

export interface CameraController {
  videoRef: React.RefObject<HTMLVideoElement>;
  cameraActive: boolean;
  cameraError: string | null;
  facingMode: 'user' | 'environment';
  mirrorPreview: boolean;
  timerSec: 0 | 3 | 5;
  countdown: number | null;
  startCamera: (requestedFacing?: 'user' | 'environment') => Promise<void>;
  stopCamera: () => void;
  handleShutterClick: () => void;
  handleSwitchCamera: () => void;
  toggleMirror: () => void;
  cycleTimer: () => void;
}

export function useCamera(onCaptureCanvas: (canvas: HTMLCanvasElement) => void): CameraController {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirrorPreview, setMirrorPreview] = useState(true);
  const [timerSec, setTimerSec] = useState<0 | 3 | 5>(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const clearCountdown = useCallback(() => {
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setCountdown(null);
  }, []);

  const stopCamera = useCallback(() => {
    clearCountdown();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, [clearCountdown]);

  const startCamera = useCallback(
    async (requestedFacing?: 'user' | 'environment') => {
      const targetFacing = requestedFacing ?? facingMode;
      setCameraError(null);
      stopCamera();

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera API is unavailable in this browser. Upload a photo or use the demo portrait'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: targetFacing,
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
          audio: false,
        });

        streamRef.current = stream;
        setMirrorPreview(targetFacing === 'user');
        setCameraActive(true);
      } catch (err) {
        const message =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow camera access or upload a photo'
            : 'Could not access your camera. Check device permissions or upload an image';
        setCameraError(message);
      }
    },
    [facingMode, stopCamera]
  );

  // Attach stream once <video> mounts inside StudioCanvas
  useEffect(() => {
    if (!cameraActive || !streamRef.current || !videoRef.current) return;
    const videoEl = videoRef.current;
    videoEl.srcObject = streamRef.current;
    videoEl.play().catch(() => {});
  }, [cameraActive]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const captureFrameNow = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;

    if (mirrorPreview) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    playBeep(880, 120);
    stopCamera();
    onCaptureCanvas(canvas);
  }, [mirrorPreview, onCaptureCanvas, stopCamera]);

  const handleShutterClick = useCallback(() => {
    if (countdown !== null) return;
    if (timerSec === 0) {
      captureFrameNow();
      return;
    }

    let remaining: number = timerSec;
    setCountdown(remaining);
    playBeep(520, 70);

    countdownIntervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearCountdown();
        captureFrameNow();
      } else {
        setCountdown(remaining);
        playBeep(520, 70);
      }
    }, 1000);
  }, [captureFrameNow, clearCountdown, countdown, timerSec]);

  const handleSwitchCamera = useCallback(() => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    if (cameraActive) {
      startCamera(next);
    }
  }, [cameraActive, facingMode, startCamera]);

  const toggleMirror = useCallback(() => {
    setMirrorPreview((m) => !m);
  }, []);

  const cycleTimer = useCallback(() => {
    setTimerSec((prev) => (prev === 0 ? 3 : prev === 3 ? 5 : 0));
  }, []);

  return {
    videoRef,
    cameraActive,
    cameraError,
    facingMode,
    mirrorPreview,
    timerSec,
    countdown,
    startCamera,
    stopCamera,
    handleShutterClick,
    handleSwitchCamera,
    toggleMirror,
    cycleTimer,
  };
}
