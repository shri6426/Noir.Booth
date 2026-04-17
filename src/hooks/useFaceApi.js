/**
 * useFaceApi.js
 * Loads face-api.js models and runs a continuous detection loop.
 * Returns current face detections with landmarks.
 */
import { useEffect, useRef, useState, useCallback } from 'react';

let modelsLoaded = false;

export function useFaceApi(videoRef, enabled = true) {
  const [detections, setDetections] = useState(null);
  const [modelsReady, setModelsReady] = useState(false);
  const rafRef = useRef(null);
  const faceApiRef = useRef(null);

  // Dynamically import face-api to keep initial bundle small
  useEffect(() => {
    if (modelsLoaded) {
      setModelsReady(true);
      return;
    }
    import('face-api.js').then(async (faceapi) => {
      faceApiRef.current = faceapi;
      const MODEL_URL = '/models';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
        ]);
        modelsLoaded = true;
        setModelsReady(true);
      } catch (e) {
        console.warn('face-api models failed to load:', e);
      }
    });
  }, []);

  const detect = useCallback(async () => {
    const faceapi = faceApiRef.current;
    const video = videoRef.current;
    if (!faceapi || !video || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(detect);
      return;
    }
    try {
      const result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
        .withFaceLandmarks(true);
      setDetections(result || null);
    } catch (_) {}
    rafRef.current = requestAnimationFrame(detect);
  }, [videoRef]);

  useEffect(() => {
    if (!modelsReady || !enabled) return;
    rafRef.current = requestAnimationFrame(detect);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [modelsReady, enabled, detect]);

  return { detections, modelsReady };
}
