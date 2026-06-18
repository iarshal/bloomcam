import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { audioManager } from '../utils/AudioManager';

interface BirdEggAnimationProps {
  id?: string;
  imageSrc: string;
  onComplete: () => void;
}

type Stage = 'polaroid' | 'flower' | 'egg';

export const BirdEggAnimation: React.FC<BirdEggAnimationProps> = ({ id, imageSrc, onComplete }) => {
  const controls = useAnimation();
  const [stage, setStage] = useState<Stage>('polaroid');

  useEffect(() => {
    let mounted = true;

    const runSequence = async () => {
      // Small pause before magic starts
      await new Promise(r => setTimeout(r, 800));
      if (!mounted) return;

      // 1. Polaroid -> Flower
      audioManager.playSparkle();
      await controls.start({
        scale: 0.3,
        borderRadius: '50%',
        backgroundColor: '#ffcce6', // pink
        rotate: 360,
        transition: { duration: 0.8, ease: "easeInOut" }
      });
      if (!mounted) return;
      
      setStage('flower');
      
      // 2. Flight (Fluttering around)
      audioManager.playFlutter();
      await controls.start({
        x: [0, 250, -200, 0],
        y: [0, -200, -100, 350], // End up dropping towards the dock
        rotate: [360, 400, 320, 360],
        transition: { duration: 1.8, ease: "easeInOut" }
      });
      if (!mounted) return;

      // 3. The Egg
      audioManager.playPop();
      setStage('egg');
      await controls.start({
        scale: 0.4,
        borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', // Egg shape
        backgroundColor: '#ffffff',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        y: 400, // Hard drop into the dock area
        transition: { duration: 0.3, type: "spring", stiffness: 200 }
      });
      if (!mounted) return;

      // Rest in the dock as an egg for a moment
      await new Promise(r => setTimeout(r, 600));
      if (!mounted) return;

      // 4. Hatching (Crack & Wiggle)
      audioManager.playCrack();
      await controls.start({
        rotate: [0, -25, 25, -20, 20, 0],
        x: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.4 }
      });
      if (!mounted) return;

      // 5. Rebirth (Explode back into photo inside App.tsx)
      audioManager.playSiriPaste();
      await controls.start({
        scale: 1.5,
        opacity: 0,
        filter: 'brightness(200%)',
        transition: { duration: 0.3, ease: "easeIn" }
      });
      if (!mounted) return;

      onComplete();
    };

    runSequence();

    return () => {
      mounted = false;
    };
  }, [controls, onComplete]);

  return (
    <div className="absolute inset-0 flex justify-center items-center pointer-events-none z-50">
      <motion.div
        animate={controls}
        initial={{ 
          scale: 1, 
          borderRadius: '0%', 
          backgroundColor: '#ffffff',
          x: 0, y: 0, rotate: 0 
        }}
        className="flex items-center justify-center overflow-hidden shadow-2xl"
        style={{
          width: '320px',
          height: '420px',
        }}
      >
        {stage === 'polaroid' && (
          <div className="w-full h-full p-4 pb-20 bg-white">
            <img src={imageSrc} className="w-full h-full object-cover bg-[#111]" alt="" />
          </div>
        )}
        
        {stage === 'flower' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0 }} 
            animate={{ opacity: 1, scale: 1 }} 
            className="text-8xl"
          >
            🌸
          </motion.div>
        )}

        {stage === 'egg' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="w-full h-full bg-gradient-to-br from-white to-gray-200"
          />
        )}
      </motion.div>
    </div>
  );
};
