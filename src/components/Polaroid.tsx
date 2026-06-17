import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { audioManager } from '../utils/AudioManager';
import { Download, Check } from 'lucide-react';

interface PolaroidProps {
  imageSrc: string;
  isAlbumMode?: boolean;
  onDeveloped?: () => void;
  onDone?: () => void;
}

export const Polaroid: React.FC<PolaroidProps> = ({ imageSrc, isAlbumMode = false, onDeveloped, onDone }) => {
  const [developmentProgress, setDevelopmentProgress] = useState(isAlbumMode ? 1 : 0);
  const [isDeveloped, setIsDeveloped] = useState(isAlbumMode);

  // 3D Hover Physics
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);
  const glareOpacity = useTransform(mouseYSpring, [-0.5, 0.5], [0, 0.3]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["-100%", "100%"]);

  useEffect(() => {
    if (isAlbumMode) return;

    audioManager.playMotorWhir(1.0);

    let shakeCount = 0;
    let lastTime = new Date().getTime();
    let lastX = 0, lastY = 0, lastZ = 0;

    const handleMotion = (event: DeviceMotionEvent) => {
      const current = event.accelerationIncludingGravity;
      if (!current || isDeveloped) return;

      const currentTime = new Date().getTime();
      const diffTime = currentTime - lastTime;

      if (diffTime > 100) {
        const cx = current.x || 0;
        const cy = current.y || 0;
        const cz = current.z || 0;

        const speed = Math.abs(cx + cy + cz - lastX - lastY - lastZ) / diffTime * 10000;

        if (speed > 500) {
          shakeCount++;
          updateProgress(Math.min(1, shakeCount / 10));
        }

        lastX = cx;
        lastY = cy;
        lastZ = cz;
        lastTime = currentTime;
      }
    };

    window.addEventListener('devicemotion', handleMotion);

    const fallbackTimer = setInterval(() => {
      setDevelopmentProgress(p => {
        if (p >= 1) return 1;
        const next = Math.min(1, p + 0.1);
        if (next === 1) triggerComplete();
        return next;
      });
    }, 1500);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      clearInterval(fallbackTimer);
    };
  }, [isAlbumMode, isDeveloped]);

  const updateProgress = (progress: number) => {
    setDevelopmentProgress(progress);
    if (progress >= 1 && !isDeveloped) {
      triggerComplete();
    }
  };

  const triggerComplete = () => {
    setIsDeveloped(true);
    audioManager.playSnap();
    if (onDeveloped) onDeveloped();
  };

  const handleTap = () => {
    if (!isAlbumMode && developmentProgress < 1) {
      updateProgress(Math.min(1, developmentProgress + 0.2));
    }
  };

  const downloadImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = `bloom-cam-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAlbumMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    if (!isAlbumMode) return;
    x.set(0);
    y.set(0);
  };

  const initialAnimation = isAlbumMode 
    ? { scale: 0.8, opacity: 0 } 
    : { scale: 0, y: -200, opacity: 0 };
    
  const animateState = isAlbumMode 
    ? { scale: 1, opacity: 1, y: 0 } // remove random rotation to not conflict with 3d
    : { scale: 1, y: 150, opacity: 1, rotate: Math.random() * 6 - 3 };

  return (
    <motion.div 
      initial={initialAnimation}
      animate={animateState}
      transition={{ 
        type: "spring", stiffness: 40, damping: 20,
        scale: { type: "spring", stiffness: 50, damping: 15 }
      }}
      onClick={handleTap}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={isAlbumMode ? {
        width: '320px',
        height: '420px',
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000
      } : {
        width: '320px',
        height: '420px',
      }}
      className={`bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] p-4 pb-20 flex-shrink-0 ${!isAlbumMode ? 'absolute top-0 z-40 cursor-pointer' : 'relative z-10 cursor-default group mx-4'}`}
    >
      <div className="relative w-full h-full overflow-hidden bg-[#111] pointer-events-none">
        <img 
          src={imageSrc} 
          alt="Vintage Capture" 
          className="w-full h-full object-cover"
        />
        
        {/* Dynamic Glare Effect */}
        {isAlbumMode && (
          <motion.div 
            className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent mix-blend-overlay"
            style={{ opacity: glareOpacity, top: glareY }}
          />
        )}

        {!isAlbumMode && (
          <div 
            className="absolute inset-0 bg-[#f8f8f8] transition-opacity duration-300 ease-out"
            style={{ opacity: 1 - developmentProgress }}
          />
        )}
      </div>

        {/* Premium Done Button (Only when newly developed) */}
      {!isAlbumMode && isDeveloped && (
        <motion.button
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => { e.stopPropagation(); if (onDone) onDone(); }}
          className="absolute bottom-8 left-0 right-0 mx-auto w-1/2 py-2.5 bg-white/10 backdrop-blur-2xl border border-white/40 text-white rounded-full font-playfair text-lg shadow-[0_10px_40px_-10px_rgba(255,255,255,0.4)] flex flex-row items-center justify-center gap-2 hover:bg-white/20 transition-all pointer-events-auto"
        >
          <Check size={18} strokeWidth={2} /> <span>Done</span>
        </motion.button>
      )}

      {isAlbumMode && (
        <motion.button
          initial={{ opacity: 0 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={downloadImage}
          className="absolute bottom-6 right-6 w-12 h-12 bg-black/80 backdrop-blur-md text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto"
        >
          <Download size={20} />
        </motion.button>
      )}
    </motion.div>
  );
};
