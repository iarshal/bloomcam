export const applyVintageFilter = (videoElement: HTMLVideoElement): string | null => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return null;

  // Set canvas dimensions to match video (or a fixed portrait ratio)
  canvas.width = 600;
  canvas.height = 800;

  // Draw the current video frame
  // We want to simulate the "back camera" portrait mode
  // The video might be wide, so we crop/center it
  const sourceWidth = videoElement.videoWidth;
  const sourceHeight = videoElement.videoHeight;
  const scale = Math.max(canvas.width / sourceWidth, canvas.height / sourceHeight);
  
  const x = (canvas.width / 2) - (sourceWidth / 2) * scale;
  const y = (canvas.height / 2) - (sourceHeight / 2) * scale;

  // Draw with CSS-like filters applied via canvas context
  ctx.filter = 'sepia(40%) contrast(120%) saturate(130%) brightness(95%)';

  // Flip horizontally so the captured photo matches the mirrored on-screen preview
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);

  ctx.drawImage(videoElement, x, y, sourceWidth * scale, sourceHeight * scale);

  // Restore the transform matrix before drawing the vignette gradient
  ctx.setTransform(1, 0, 0, 1, 0, 0);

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
