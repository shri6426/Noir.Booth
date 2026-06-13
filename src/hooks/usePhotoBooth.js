/**
 * usePhotoBooth.js
 * Core state machine: idle → countdown → capturing → strip → done
 */
import { useState, useRef, useCallback } from 'react';
import { captureFrame } from '../utils/canvasUtils';
import { playShutterSound, playCountdownBeep } from '../utils/audioUtils';

export const STATES = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  CAPTURING: 'capturing',
  STRIP: 'strip',
};

const TOTAL_PHOTOS = 4;
const BETWEEN_SHOT_DELAY = 1200; // ms between shots
const COUNTDOWN_FROM = 3;

export function usePhotoBooth(videoRef, filter, stickersRef) {
  const [state, setState] = useState(STATES.IDLE);
  const [countdown, setCountdown] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [flash, setFlash] = useState(false);
  const [currentShot, setCurrentShot] = useState(0);
  const abortRef = useRef(false);

  const triggerFlash = useCallback(() => {
    setFlash(true);
    setTimeout(() => setFlash(false), 300);
  }, []);

  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  const startSession = useCallback(async () => {
    abortRef.current = false;
    setPhotos([]);
    setCurrentShot(0);
    setState(STATES.COUNTDOWN);

    // Per-shot loop
    const captured = [];
    for (let shot = 0; shot < TOTAL_PHOTOS; shot++) {
      if (abortRef.current) break;

      setCurrentShot(shot);

      // Countdown 3 → 2 → 1
      for (let i = COUNTDOWN_FROM; i >= 1; i--) {
        if (abortRef.current) break;
        setCountdown(i);
        playCountdownBeep(i === 1 ? 880 : 440);
        await wait(900);
      }
      setCountdown(null);

      if (abortRef.current) break;

      // Capture
      setState(STATES.CAPTURING);
      triggerFlash();
      playShutterSound();

      const rect = videoRef.current ? videoRef.current.getBoundingClientRect() : null;
      const displayWidth = rect ? rect.width : 640;
      const displayHeight = rect ? rect.height : 480;

      const dataUrl = captureFrame(
        videoRef.current,
        filter,
        stickersRef.current || [],
        true,
        displayWidth,
        displayHeight
      );
      captured.push(dataUrl);
      setPhotos([...captured]);

      // Brief pause between shots (except last)
      if (shot < TOTAL_PHOTOS - 1) {
        setState(STATES.COUNTDOWN);
        await wait(BETWEEN_SHOT_DELAY);
      }
    }

    if (!abortRef.current) {
      setState(STATES.STRIP);
    }
  }, [videoRef, filter, stickersRef, triggerFlash]);

  const retake = useCallback(() => {
    abortRef.current = true;
    setPhotos([]);
    setCountdown(null);
    setCurrentShot(0);
    setState(STATES.IDLE);
  }, []);

  return {
    state,
    countdown,
    photos,
    flash,
    currentShot,
    startSession,
    retake,
  };
}
