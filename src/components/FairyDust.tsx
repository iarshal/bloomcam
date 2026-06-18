import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DustParticle {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const FairyDust: React.FC = () => {
  const [particles, setParticles] = useState<DustParticle[]>([]);

  useEffect(() => {
    let particleCount = 0;
    const handleMouseMove = (e: MouseEvent) => {
      if (Math.random() > 0.4) {
        const newParticle = {
          id: particleCount++,
          x: e.clientX,
          y: e.clientY,
          size: Math.random() * 6 + 2
        };
        
        setParticles(prev => [...prev, newParticle].slice(-30));
        
        setTimeout(() => {
          setParticles(prev => prev.filter(p => p.id !== newParticle.id));
        }, 1500);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, scale: 1, x: p.x, y: p.y }}
            animate={{ 
              opacity: 0, 
              scale: 0, 
              y: p.y - 50 - Math.random() * 50,
              x: p.x + (Math.random() * 40 - 20)
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              background: 'radial-gradient(circle at 30% 30%, #fff, #ffd700)',
              boxShadow: '0 0 10px #ffd700, 0 0 20px #ff00ff'
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
