import React, { useState, useEffect } from 'react';
import { DynamicIsland } from './components/DynamicIsland';
import { Polaroid } from './components/Polaroid';
import { Paywall } from './components/Paywall';
import { PermissionsOverlay } from './components/PermissionsOverlay';
import './App.css';

const FREE_LIMIT = 3;

function App() {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [photoCount, setPhotoCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    const count = parseInt(localStorage.getItem('bloomcam_count') || '0', 10);
    const premium = localStorage.getItem('bloomcam_premium') === 'true';
    setPhotoCount(count);
    setIsPremium(premium);
  }, []);

  const handlePhotoCaptured = (imageSrc: string) => {
    setCapturedImage(imageSrc);

    const newCount = photoCount + 1;
    setPhotoCount(newCount);
    localStorage.setItem('bloomcam_count', newCount.toString());
  };

  const handleLimitReached = () => {
    setShowPaywall(true);
  };

  const handleUnlock = () => {
    setIsPremium(true);
    setShowPaywall(false);
    localStorage.setItem('bloomcam_premium', 'true');
  };

  const canCapture = isPremium || photoCount < FREE_LIMIT;

  return (
    <>
      <div className="blush-background" />

      {!permissionsGranted && (
        <PermissionsOverlay onGranted={() => setPermissionsGranted(true)} />
      )}

      {permissionsGranted && (
        <main className="relative w-full h-[100dvh] flex flex-col justify-center items-center overflow-hidden">

          {/* Dynamic Island runs at a high z-index so the polaroid can drop from behind it */}
          <DynamicIsland
            onPhotoCaptured={handlePhotoCaptured}
            canCapture={canCapture}
            onLimitReached={handleLimitReached}
          />

          {/* Polaroid container is relative so absolute positioning works within the center axis */}
          <div className="relative flex justify-center items-center mt-20">
            {capturedImage && (
              <Polaroid
                key={capturedImage}
                imageSrc={capturedImage}
                onDeveloped={() => console.log('Photo developed!')}
              />
            )}
          </div>

          <div className="absolute bottom-10 text-center z-0 px-6">
            <h2 className="text-xl font-semibold text-white tracking-tight">Pull island down to open camera.</h2>
            <p className="text-white/70 font-medium mt-1">Shake device to develop photos.</p>
            {!isPremium && (
              <p className="text-xs text-white/50 mt-4 font-semibold uppercase tracking-widest">
                {Math.max(0, FREE_LIMIT - photoCount)} free photos remaining
              </p>
            )}
          </div>
        </main>
      )}

      {showPaywall && <Paywall onUnlock={handleUnlock} />}
    </>
  );
}

export default App;
exit = {{ opacity: 0 }}
transition = {{ duration: 0.8, ease: "easeOut" }}
className = "fixed inset-0 z-[200] pointer-events-none mix-blend-screen"
style = {{
  background: 'radial-gradient(circle at 70% 30%, rgba(255,100,50,0.8) 0%, rgba(255,200,0,0.4) 40%, transparent 70%), radial-gradient(circle at 20% 80%, rgba(255,50,50,0.6) 0%, transparent 50%)'
}}
          />
        )}
{
  showLightLeak && (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 bg-white z-[201] pointer-events-none"
    />
  )
}
      </AnimatePresence >
    </LayoutGroup >
  );
}

export default App;
