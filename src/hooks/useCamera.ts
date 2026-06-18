import { useState, useRef, useCallback, useEffect } from 'react';
import { applyVintageFilter } from '../utils/vintageFilter';

export const useCamera = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const startCamera = useCallback(async () => {
    try {
      // Try to get back camera on mobile, otherwise default
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      setError(err.message || 'Failed to access camera');
    }
  }, []);

  const stopCamera = useCallback(() => {
    setStream(prevStream => {
      if (prevStream) {
        prevStream.getTracks().forEach(track => track.stop());
      }
      return null;
    });
  }, []);

  const capturePhoto = useCallback((filterType: string = 'vintage') => {
    if (videoRef.current) {
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      return applyVintageFilter(videoRef.current, filterType);
    }
    return null;
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return { startCamera, stopCamera, capturePhoto, videoRef, error, isRunning: !!stream, stream };
};
