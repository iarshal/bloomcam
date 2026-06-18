import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface PolaroidProps {
  imageSrc: string;
  onDeveloped?: () => void;
}

export const Polaroid: React.FC<PolaroidProps> = ({ imageSrc, onDeveloped }) => {
  const [developmentProgress, setDevelopmentProgress] = useState(0);

  useEffect(() => {
    let shakeCount = 0;
    let lastTime = new Date().getTime();
    let lastX = 0, lastY = 0, lastZ = 0;

    const handleMotion = (event: DeviceMotionEvent) => {
      const current = event.accelerationIncludingGravity;
      if (!current || developmentProgress >= 1) return;

      const currentTime = new Date().getTime();
      const diffTime = currentTime - lastTime;

      if (diffTime > 100) {
        const x = current.x || 0;
        const y = current.y || 0;
        const z = current.z || 0;

        const speed = Math.abs(x + y + z - lastX - lastY - lastZ) / diffTime * 10000;

        if (speed > 500) {
          shakeCount++;
          // Approx 15 good shakes to develop
          const progress = Math.min(1, shakeCount / 15);
          setDevelopmentProgress(progress);

          if (progress === 1 && onDeveloped) {
            onDeveloped();
          }
        }

        lastX = x;
        lastY = y;
        lastZ = z;
        lastTime = currentTime;
      }
    };

    // Note: iOS 13+ requires requesting permission for DeviceMotionEvent
    // For this prototype, we'll listen directly, but fallback to auto-develop if no motion detected
    window.addEventListener('devicemotion', handleMotion);

    // Fallback: auto-develop slowly over 10 seconds if no shake is used (e.g. on desktop)
    const fallbackTimer = setInterval(() => {
      setDevelopmentProgress(p => {
        const next = Math.min(1, p + 0.1);
        if (next === 1 && onDeveloped) onDeveloped();
        return next;
      });
    }, 1000);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      clearInterval(fallbackTimer);
    };
  }, [developmentProgress, onDeveloped]);

  return (
    <motion.div
      initial={{ y: -50, opacity: 0, rotate: -5 }}
      animate={{ y: 150, opacity: 1, rotate: Math.random() * 10 - 5 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
      style={{
        width: '320px',
        height: '400px',
        background: '#fff',
        padding: '20px',
        paddingBottom: '80px',
        boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
        position: 'absolute',
        top: 0,
        left: '50%',
        marginLeft: '-160px',
        zIndex: 10
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#000' }}>
        <img
          src={imageSrc}
          alt="Vintage Capture"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* The white "undeveloped" film that fades out */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: '#fff',
            opacity: 1 - developmentProgress,
            transition: 'opacity 0.2s ease-out'
          }}
        />
      </div>
    </motion.div>
  );
};
