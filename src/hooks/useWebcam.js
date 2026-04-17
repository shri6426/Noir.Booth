/**
 * useWebcam.js
 * Manages getUserMedia stream lifecycle.
 */
import { useRef, useEffect, useCallback, useState } from 'react';

export function useWebcam() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 }, 
          height: { ideal: 720 }, // 16:9 is more common for laptops
          facingMode: 'user' 
        },
        audio: false,
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Use a more robust check for video readiness
        const handleReady = () => {
          videoRef.current.play().catch(() => {});
          setReady(true);
        };

        if (videoRef.current.readyState >= 2) {
          handleReady();
        } else {
          videoRef.current.onloadeddata = handleReady;
          videoRef.current.onloadedmetadata = handleReady;
        }

        // Final fallback to ensure 'ready' doesn't hang
        setTimeout(() => {
          if (streamRef.current && !ready) setReady(true);
        }, 1500);
      }
    } catch (err) {
      console.error('Webcam error:', err);
      setError(err.message || 'Camera access denied or device not found');
    }
  }, [ready]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setReady(false);
  }, []);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  return { videoRef, ready, error, startCamera, stopCamera };
}
