import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { MagicalNotch } from './components/MagicalNotch';
import { Polaroid } from './components/Polaroid';
import { FairyDust } from './components/FairyDust';
import { BirdEggAnimation } from './components/BirdEggAnimation';
import { audioManager } from './utils/AudioManager';
import './App.css';

export interface PhotoRecord {
  id: string;
  src: string;
  isIncinerating?: boolean;
}

function App() {
  const [activeDevelopingImage, setActiveDevelopingImage] = useState<PhotoRecord | null>(null);
  const [animatingBirdImage, setAnimatingBirdImage] = useState<PhotoRecord | null>(null);
  const [capturedAlbum, setCapturedAlbum] = useState<PhotoRecord[]>([]);
  const [showLightLeak, setShowLightLeak] = useState(false);
  
  const [environmentMode, setEnvironmentMode] = useState<'blush' | 'midnight'>('blush');
  const [hoveredPhotoId, setHoveredPhotoId] = useState<string | null>(null);
  const [cameraFilter, setCameraFilter] = useState<string>('vintage');

  const handleVoiceCommand = (cmd: string) => {
    if (cmd === 'midnight') setEnvironmentMode('midnight');
    else if (cmd === 'blush') setEnvironmentMode('blush');
    else if (cmd === 'shuffle') {
      setCapturedAlbum(prev => [...prev].sort(() => Math.random() - 0.5));
    }
    else if (cmd === 'burn' && hoveredPhotoId) {
      audioManager.playCrack(); // pseudo burn sound
      setCapturedAlbum(prev => prev.map(p => p.id === hoveredPhotoId ? { ...p, isIncinerating: true } : p));
      setTimeout(() => {
        setCapturedAlbum(prev => prev.filter(p => p.id !== hoveredPhotoId));
      }, 1000);
    }
    else if (['1920', '1990', 'future', 'vintage'].includes(cmd)) {
      setCameraFilter(cmd);
    }
  };

  const handlePhotoCaptured = (imageSrc: string) => {
    setActiveDevelopingImage({ id: crypto.randomUUID(), src: imageSrc }); 
    setShowLightLeak(true);
    setTimeout(() => setShowLightLeak(false), 800);
  };

  const handlePhotoDeveloped = () => {
    if (activeDevelopingImage) {
      setAnimatingBirdImage(activeDevelopingImage);
      setActiveDevelopingImage(null);
    }
  };

  const handleAnimationComplete = () => {
    if (animatingBirdImage) {
      setCapturedAlbum(prev => [animatingBirdImage, ...prev]);
      setAnimatingBirdImage(null);
    }
  };

  return (
    <LayoutGroup>
      <div className={`fixed inset-0 transition-colors duration-2000 ${environmentMode === 'midnight' ? 'bg-[#05051a]' : 'blush-background'}`} />
      {environmentMode === 'midnight' && (
        <div className="fixed inset-0 pointer-events-none opacity-50 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-screen animate-pulse" />
      )}
      <FairyDust />
      
      <main className="relative w-full h-[100dvh] flex flex-col items-center overflow-hidden z-10">
        
        {/* iOS Glassmorphic Filter Shortcuts */}
        <div className="absolute top-12 right-6 z-50 flex flex-col gap-4 pointer-events-auto">
          {['vintage', '1920', '1990', 'future'].map((filter) => (
            <button
              key={filter}
              onClick={() => setCameraFilter(filter)}
              className={`w-14 h-14 rounded-full backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] flex items-center justify-center transition-all duration-300 ${
                cameraFilter === filter 
                  ? 'bg-white/40 scale-110 shadow-[0_0_20px_rgba(255,255,255,0.4)]' 
                  : 'bg-white/10 hover:bg-white/20 hover:scale-105'
              }`}
            >
              <span className="text-white text-[10px] font-bold uppercase tracking-widest drop-shadow-md">
                {filter === 'vintage' ? 'NORM' : filter}
              </span>
            </button>
          ))}
        </div>

        {/* The Magical Notch */}
        <div className="w-full pt-16 flex justify-center shrink-0 z-40">
          <MagicalNotch 
            onPhotoCaptured={handlePhotoCaptured} 
            canCapture={!activeDevelopingImage && !animatingBirdImage}
            onLimitReached={() => {}}
            onVoiceCommand={handleVoiceCommand}
            cameraFilter={cameraFilter}
          />
        </div>

        <div className="absolute top-40 w-full flex justify-center pointer-events-none z-0 px-6">
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: capturedAlbum.length > 0 ? 0 : 1 }}
            className="text-4xl font-['Caveat',_'Brush_Script_MT',_cursive] font-medium text-white/80 tracking-widest drop-shadow-lg"
          >
            Tap the magic notch to begin
          </motion.h2>
        </div>

        {/* Active Developing Polaroid */}
        {activeDevelopingImage && (
          <div className="absolute inset-0 flex justify-center items-center w-full z-30 pointer-events-none">
            <div className="pointer-events-auto">
              <Polaroid 
                id={activeDevelopingImage.id}
                imageSrc={activeDevelopingImage.src} 
                isAlbumMode={false}
                onDone={handlePhotoDeveloped}
              />
            </div>
          </div>
        )}

        {/* The Magical Bird/Egg Transformation Sequence */}
        {animatingBirdImage && (
          <BirdEggAnimation 
            id={animatingBirdImage.id}
            imageSrc={animatingBirdImage.src} 
            onComplete={handleAnimationComplete} 
          />
        )}

        {/* Glassmorphic Dock for Album */}
        <div className="absolute bottom-10 w-full max-w-6xl px-8 z-10 pointer-events-none">
          <div className="relative w-full overflow-hidden rounded-[40px] border border-white/20 bg-white/10 backdrop-blur-2xl shadow-[0_30px_100px_-20px_rgba(255,204,230,0.5)] pointer-events-auto">
            <div className="w-full overflow-x-auto flex flex-row items-center py-12 px-6 scrollbar-hide snap-x" style={{ minHeight: '300px' }}>
              <AnimatePresence>
                {capturedAlbum.length === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full text-center text-white/50 tracking-widest text-sm uppercase">
                    Album Empty
                  </motion.div>
                )}
                {capturedAlbum.map((photo) => (
                  <motion.div 
                    key={photo.id} 
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={photo.isIncinerating ? { scale: 1.2, opacity: 0, filter: 'blur(10px) brightness(200%) hue-rotate(-50deg)' } : { opacity: 0 }}
                    transition={{ duration: photo.isIncinerating ? 1 : 0.5 }}
                    className="snap-center shrink-0 mx-4"
                    onMouseEnter={() => setHoveredPhotoId(photo.id)}
                    onMouseLeave={() => setHoveredPhotoId(null)}
                  >
                    <Polaroid 
                      id={photo.id}
                      imageSrc={photo.src} 
                      isAlbumMode={true}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showLightLeak && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="fixed inset-0 z-[200] pointer-events-none mix-blend-screen"
            style={{
              background: 'radial-gradient(circle at 70% 30%, rgba(255,100,50,0.8) 0%, rgba(255,200,0,0.4) 40%, transparent 70%), radial-gradient(circle at 20% 80%, rgba(255,50,50,0.6) 0%, transparent 50%)'
            }}
          />
        )}
        {showLightLeak && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-white z-[201] pointer-events-none"
          />
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}

export default App;
