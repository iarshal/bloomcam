import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCamera } from '../hooks/useCamera';
import { audioManager } from '../utils/AudioManager';

interface MagicalNotchProps {
  onPhotoCaptured: (imageSrc: string) => void;
  canCapture: boolean;
  onLimitReached: () => void;
  onVoiceCommand?: (command: string) => void;
  cameraFilter: string;
}

type NotchState = 'COMPACT' | 'SIRI_ANIMATING' | 'CAMERA_ACTIVE';

export const MagicalNotch: React.FC<MagicalNotchProps> = ({ onPhotoCaptured, canCapture, onLimitReached, onVoiceCommand, cameraFilter }) => {
  const [notchState, setNotchState] = useState<NotchState>('COMPACT');
  const { startCamera, stopCamera, capturePhoto, videoRef, stream } = useCamera();

  useEffect(() => {
    if (notchState === 'SIRI_ANIMATING') {
      const timer = setTimeout(() => {
        setNotchState('CAMERA_ACTIVE');
      }, 1500);
      return () => clearTimeout(timer);
    } else if (notchState === 'COMPACT') {
      stopCamera();
    } else if (notchState === 'CAMERA_ACTIVE') {
      startCamera();
    }
  }, [notchState, startCamera, stopCamera]);

  useEffect(() => {
    if (notchState === 'CAMERA_ACTIVE' && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [notchState, stream]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
      
      // Existing Bloom spell
      if (transcript.includes('bloom') || transcript.includes('blue')) {
        if (notchState === 'COMPACT' && canCapture) {
          setNotchState('SIRI_ANIMATING');
        } else if (notchState === 'CAMERA_ACTIVE') {
          handleCapture(new MouseEvent('click') as any);
        }
      }

      // New Spells
      if (onVoiceCommand) {
        if (transcript.includes('midnight')) onVoiceCommand('midnight');
        else if (transcript.includes('blush') || transcript.includes('day') || transcript.includes('morning')) onVoiceCommand('blush');
        else if (transcript.includes('shuffle')) onVoiceCommand('shuffle');
        else if (transcript.includes('burn')) onVoiceCommand('burn');
        else if (transcript.includes('1920')) onVoiceCommand('1920');
        else if (transcript.includes('1990')) onVoiceCommand('1990');
        else if (transcript.includes('future')) onVoiceCommand('future');
      }
    };

    recognition.start();

    return () => {
      recognition.stop();
    };
  }, [notchState, canCapture, onVoiceCommand]);

  const handleTap = async () => {
    if (notchState === 'COMPACT') {
      if (!canCapture) {
        onLimitReached();
        return;
      }
      if (typeof (DeviceMotionEvent as any) !== 'undefined' && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        try {
          await (DeviceMotionEvent as any).requestPermission();
        } catch (e) {
          console.error(e);
        }
      }
      setNotchState('SIRI_ANIMATING');
    }
  };

  const handleCapture = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioManager.playShutter();
    const photo = capturePhoto(cameraFilter);
    if (photo) {
      onPhotoCaptured(photo);
      setNotchState('COMPACT');
    }
  };

  const handleClose = () => {
    setNotchState('COMPACT');
  };

  return (
    <>
      {notchState !== 'COMPACT' && (
        <div 
          onClick={handleClose}
          className="fixed inset-0 z-40"
        />
      )}
      
      <motion.div
        layout
        onClick={handleTap}
        initial={{ borderRadius: 32, x: "-50%", left: "50%" }}
        animate={{
          width: notchState === 'COMPACT' ? 200 : 350,
          height: notchState === 'COMPACT' ? 36 : 480,
          borderRadius: notchState === 'COMPACT' ? 32 : 44,
          x: "-50%", 
          left: "50%"
        }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className={`fixed top-4 z-50 bg-black overflow-hidden flex flex-col items-center shadow-2xl shadow-black/50 ${notchState === 'COMPACT' ? 'justify-center cursor-pointer hover:bg-zinc-900 transition-colors' : 'justify-between cursor-default'}`}
      >
        <AnimatePresence mode="wait">
          {notchState === 'COMPACT' && (
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="w-full h-full flex justify-center items-center px-4"
            >
            </motion.div>
          )}

          {notchState === 'SIRI_ANIMATING' && (
            <motion.div
              key="siri"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full relative flex items-center justify-center bg-black"
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 0.9, 1.5, 1],
                  rotate: [0, 90, 180, 270, 360],
                  filter: ['blur(40px) hue-rotate(0deg)', 'blur(50px) hue-rotate(90deg)', 'blur(40px) hue-rotate(180deg)', 'blur(60px) hue-rotate(270deg)', 'blur(40px) hue-rotate(360deg)']
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-32 h-32 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-cyan-500 opacity-80"
              />
            </motion.div>
          )}

          {notchState === 'CAMERA_ACTIVE' && (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="w-full h-full relative"
            >
              <video 
                ref={videoRef}
                autoPlay 
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100 opacity-90"
              />
              
              <div className="absolute bottom-6 w-full flex flex-col items-center justify-center">
                <button
                  onClick={handleCapture}
                  className="w-16 h-16 rounded-full bg-transparent border-4 border-white/80 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="w-12 h-12 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
                </button>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-center text-white/80 text-xl font-['Caveat',_'Brush_Script_MT',_cursive]"
                >
                  Tap circle or say "Bloom" to capture.
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};
