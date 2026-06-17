import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagicalNotch } from './components/MagicalNotch';
import { Polaroid } from './components/Polaroid';
import './App.css';

function App() {
  const [activeDevelopingImage, setActiveDevelopingImage] = useState<string | null>(null);
  const [capturedAlbum, setCapturedAlbum] = useState<string[]>([]);
  const [showLightLeak, setShowLightLeak] = useState(false);
  
  const handlePhotoCaptured = (imageSrc: string) => {
    setActiveDevelopingImage(imageSrc); 
    
    // Trigger Chemical Light Leak Flash
    setShowLightLeak(true);
    setTimeout(() => setShowLightLeak(false), 800);
  };

  const handlePhotoDone = () => {
    if (activeDevelopingImage) {
      setCapturedAlbum(prev => [activeDevelopingImage, ...prev]);
      setActiveDevelopingImage(null);
    }
  };

  return (
    <>
      <div className="blush-background" />
      
      <main className="relative w-full h-[100dvh] flex flex-col items-center overflow-hidden z-10">
        
        {/* The Magical Notch / Dynamic Island */}
        <div className="w-full pt-16 flex justify-center shrink-0">
          <MagicalNotch 
            onPhotoCaptured={handlePhotoCaptured} 
            canCapture={true}
            onLimitReached={() => {}}
          />
        </div>

        {/* Active Developing Polaroid (Genie Animation) */}
        {activeDevelopingImage && (
          <div className="absolute inset-0 flex justify-center items-center w-full z-30 pointer-events-none">
            <div className="pointer-events-auto">
              <Polaroid 
                imageSrc={activeDevelopingImage} 
                isAlbumMode={false}
                onDone={handlePhotoDone}
              />
            </div>
          </div>
        )}

        {/* Glassmorphic Dock for Album */}
        <div className="absolute bottom-10 w-full max-w-6xl px-8 z-10 pointer-events-none">
          <div className="relative w-full overflow-hidden rounded-[40px] border border-white/20 bg-white/10 backdrop-blur-2xl shadow-[0_30px_100px_-20px_rgba(255,204,230,0.5)] pointer-events-auto">
            <div className="w-full overflow-x-auto flex flex-row items-center py-12 px-6 scrollbar-hide snap-x">
              {capturedAlbum.map((imageSrc, index) => (
                <div key={`${imageSrc}-${index}`} className="snap-center shrink-0">
                  <Polaroid 
                    imageSrc={imageSrc} 
                    isAlbumMode={true}
                  />
                </div>
              ))}
              {capturedAlbum.length === 0 && (
                <div className="w-full flex items-center justify-center opacity-50 py-10">
                  <p className="text-white font-medium tracking-widest uppercase">Album Empty</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {capturedAlbum.length === 0 && !activeDevelopingImage && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center px-6 pointer-events-none flex flex-col items-center">
            <h2 className="text-5xl font-playfair italic font-medium text-black/90 drop-shadow-sm mb-4">Tap the notch to open camera.</h2>
            <p className="text-black/60 font-caveat text-3xl">Say "Bloom" to take a photo hands-free.</p>
          </div>
        )}
      </main>

      {/* Cinematic Chemical Light Leak Flash */}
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
    </>
  );
}

export default App;
