export const applyVintageFilter = (videoElement: HTMLVideoElement, filterType: string = 'vintage'): string | null => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  canvas.width = 600;
  canvas.height = 800;

  const sourceWidth = videoElement.videoWidth;
  const sourceHeight = videoElement.videoHeight;
  const scale = Math.max(canvas.width / sourceWidth, canvas.height / sourceHeight);

  const x = (canvas.width / 2) - (sourceWidth / 2) * scale;
  const y = (canvas.height / 2) - (sourceHeight / 2) * scale;

  // Mirror the canvas so the resulting photo matches the mirrored video preview
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);

  if (filterType === '1920') {
    ctx.filter = 'sepia(80%) grayscale(100%) contrast(150%) brightness(80%) blur(1px)';
    ctx.drawImage(videoElement, x, y, sourceWidth * scale, sourceHeight * scale);
    
    // Add scratches
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const rx = Math.random() * canvas.width;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + (Math.random() * 10 - 5), canvas.height);
      ctx.stroke();
    }
  } else if (filterType === '1990') {
    ctx.filter = 'saturate(200%) contrast(150%) hue-rotate(15deg)';
    ctx.drawImage(videoElement, x, y, sourceWidth * scale, sourceHeight * scale);
    
    // Add VHS tracking lines
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    for (let i = 0; i < canvas.height; i += 4) {
      ctx.fillRect(0, i, canvas.width, 1);
    }
    const trackingY = Math.random() * canvas.height;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(0, trackingY, canvas.width, 20);
  } else if (filterType === 'future') {
    ctx.filter = 'invert(100%) hue-rotate(180deg) saturate(300%) contrast(200%) brightness(80%)';
    ctx.drawImage(videoElement, x, y, sourceWidth * scale, sourceHeight * scale);
    
    // Cyberpunk grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
  } else {
    // default vintage
    ctx.filter = 'sepia(40%) contrast(120%) saturate(130%) brightness(95%)';
    ctx.drawImage(videoElement, x, y, sourceWidth * scale, sourceHeight * scale);
  }

  // Add a vignette effect
  const gradient = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, canvas.width * 0.3,
    canvas.width / 2, canvas.height / 2, canvas.width * 0.8
  );
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.6)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', 0.9);
};
