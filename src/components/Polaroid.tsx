import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Download, Check } from 'lucide-react';
import { audioManager } from '../utils/AudioManager';

interface PolaroidProps {
  id?: string;
  imageSrc: string;
  isAlbumMode?: boolean;
  isIncinerating?: boolean;
  onDone?: () => void;
}

const fortunes = [
  "A mysterious aura of luck surrounds you today...",
  "Your smile will unlock a hidden door soon.",
  "The winds of time are whispering your name.",
  "Expect a magical encounter before midnight.",
  "Your creative spirit is glowing brightly.",
  "A forgotten memory will soon bring joy."
];

export const Polaroid: React.FC<PolaroidProps> = ({ id, imageSrc, isAlbumMode = false, isIncinerating = false, onDone }) => {
  const [developmentProgress, setDevelopmentProgress] = useState(isAlbumMode ? 1 : 0);
  const [isDeveloped, setIsDeveloped] = useState(isAlbumMode);
  const [downloaded, setDownloaded] = useState(false);
  const [fortune] = useState(() => fortunes[Math.floor(Math.random() * fortunes.length)]);
  const [displayedFortune, setDisplayedFortune] = useState("");

  // Holographic 3D Card State
  const rotateX = useSpring(0, { stiffness: 300, damping: 30 });
  const rotateY = useSpring(0, { stiffness: 300, damping: 30 });
  const glareOpacity = useSpring(0, { stiffness: 300, damping: 30 });
  const glareX = useSpring(50, { stiffness: 300, damping: 30 });
  const glareY = useSpring(50, { stiffness: 300, damping: 30 });

  useEffect(() => {
    if (isAlbumMode && !isIncinerating) {
      let i = 0;
      const timer = setInterval(() => {
        if (i <= fortune.length) {
          setDisplayedFortune(fortune.slice(0, i));
          i++;
        } else {
          clearInterval(timer);
        }
      }, 50);
      return () => clearInterval(timer);
    }
  }, [isAlbumMode, fortune, isIncinerating]);

  useEffect(() => {
    if (isAlbumMode) return;

    let hasTriggered = false;
    let animationId: number;

    const triggerComplete = () => {
      setIsDeveloped(true);
      audioManager.playSparkle();

      setTimeout(() => {
        if (onDone) onDone();
      }, 1500);
    };

    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        const ctx = audioManager.init();
        const source = ctx.createMediaStreamSource(stream);
        const analyzer = ctx.createAnalyser();
        analyzer.fftSize = 256;
        source.connect(analyzer);

        const dataArray = new Uint8Array(analyzer.frequencyBinCount);

        const checkVolume = () => {
          analyzer.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;

          if (average > 30) {
            const increment = (average - 20) / 1000; 
            setDevelopmentProgress(p => {
              const next = Math.min(1, p + increment);
              if (next === 1 && !hasTriggered) {
                hasTriggered = true;
                triggerComplete();
              }
              return next;
            });
          }
          
          animationId = requestAnimationFrame(checkVolume);
        };

        checkVolume();
      } catch (err) {
        console.error("Microphone access denied for blowing.", err);
        // Fallback
        const fallbackTimer = setInterval(() => {
          setDevelopmentProgress(p => {
            const next = Math.min(1, p + 0.1);
            if (next === 1 && !hasTriggered) {
              hasTriggered = true;
              triggerComplete();
              clearInterval(fallbackTimer);
            }
            return next;
          });
        }, 800);
      }
    };

    initAudio();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [isAlbumMode, onDone]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isAlbumMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    rotateY.set((x / rect.width - 0.5) * 30);
    rotateX.set((y / rect.height - 0.5) * -30);
    
    glareX.set((x / rect.width) * 100);
    glareY.set((y / rect.height) * 100);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    if (!isAlbumMode) return;
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = document.createElement('a');
    a.href = imageSrc;
    a.download = `bloom_capture_${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const initialAnimation = isAlbumMode 
    ? { scale: 0.8, opacity: 0 } 
    : { scale: 0.05, y: -400, opacity: 0 };
    
  const animateState = isAlbumMode 
    ? { scale: 1, opacity: 1, y: 0 } 
    : { scale: 1, y: 150, opacity: 1, rotate: Math.random() * 6 - 3 };

  return (
    <motion.div 
      layoutId={id ? `polaroid-${id}` : `polaroid-${imageSrc}`}
      initial={initialAnimation}
      animate={animateState}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      transition={{ 
        type: "spring", stiffness: isAlbumMode ? 40 : 60, damping: isAlbumMode ? 20 : 12,
        scale: { type: "spring", stiffness: 50, damping: 15 },
        layout: { type: "spring", stiffness: 50, damping: 15 }
      }}
      style={{
        width: '320px',
        height: '420px',
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={`relative rounded-sm shadow-2xl bg-[#fdfbf7] p-4 flex flex-col group cursor-pointer ${isAlbumMode ? 'hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-shadow' : ''}`}
    >
      <div className="relative w-full h-full overflow-hidden bg-[#111] pointer-events-none">
        <img 
          src={imageSrc} 
          alt="Vintage Capture" 
          className="w-full h-full object-cover"
        />
        
        {/* Fog mask */}
        {!isAlbumMode && (
          <div 
            className="absolute inset-0 bg-[#fdfbf7] backdrop-blur-2xl"
            style={{ 
              opacity: 1 - developmentProgress,
            }}
          />
        )}
      </div>

      <div className="h-20 w-full shrink-0 flex items-center justify-center pt-2 pb-1 relative pointer-events-none">
        {isAlbumMode && (
          <p className="font-['Caveat',_'Brush_Script_MT',_cursive] text-gray-800 text-lg leading-tight text-center px-2 opacity-80" style={{ transform: "translateZ(20px)" }}>
            {displayedFortune}
          </p>
        )}
      </div>

      {isAlbumMode && (
        <button 
          onClick={handleDownload}
          className="absolute bottom-4 right-4 p-2 rounded-full bg-black/5 text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/10 active:scale-95 pointer-events-auto"
        >
          {downloaded ? <Check size={20} className="text-green-600" /> : <Download size={20} />}
        </button>
      )}

      {/* Holographic Foil Glare */}
      {isAlbumMode && (
        <motion.div
          className="absolute inset-0 pointer-events-none mix-blend-color-dodge rounded-sm overflow-hidden"
          style={{ opacity: glareOpacity }}
        >
          <motion.div
            className="absolute inset-[-100%]"
            style={{
              background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.8) 10%, rgba(255,200,255,0.5) 40%, rgba(100,200,255,0.3) 60%, transparent 80%)`,
              backgroundSize: '200% 200%'
            }}
          />
          {/* Prismatic Rainbow overlay */}
          <motion.div
            className="absolute inset-[-100%] opacity-40 mix-blend-overlay"
            style={{
              background: `linear-gradient(135deg, rgba(255,0,0,1) 0%, rgba(255,154,0,1) 10%, rgba(208,222,33,1) 20%, rgba(79,220,74,1) 30%, rgba(63,218,216,1) 40%, rgba(47,201,226,1) 50%, rgba(28,127,238,1) 60%, rgba(95,21,242,1) 70%, rgba(186,12,248,1) 80%, rgba(251,7,217,1) 90%, rgba(255,0,0,1) 100%)`,
              backgroundPosition: `${glareX}% ${glareY}%`,
              backgroundSize: '300% 300%'
            }}
          />
        </motion.div>
      )}
    </motion.div>
  );
};
