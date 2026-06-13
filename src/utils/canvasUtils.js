/**
 * canvasUtils.js
 * Canvas operations: frame capture, filter application, strip merging, frame overlays.
 */

export const FILTERS = {
  none: '',
  grayscale: 'grayscale(100%)',
  sepia: 'sepia(100%)',
  hicontrast: 'contrast(180%) brightness(90%) saturate(120%)',
};

/**
 * Capture a single frame from a video element to a canvas data URL.
 * Applies CSS-style filter via canvas filter property.
 */
export function captureFrame(
  videoEl,
  filter = 'none',
  stickers = [],
  videoMirror = true,
  displayWidth = 640,
  displayHeight = 480
) {
  const canvas = document.createElement('canvas');
  const W = videoEl.videoWidth || 640;
  const H = videoEl.videoHeight || 480;

  // Crop to match the display aspect ratio (preview aspect ratio)
  const displayRatio = displayWidth / displayHeight;
  const videoRatio = W / H;

  let sx, sy, sWidth, sHeight;
  if (videoRatio > displayRatio) {
    // Video is wider, crop sides
    sWidth = H * displayRatio;
    sHeight = H;
    sx = (W - sWidth) / 2;
    sy = 0;
  } else {
    // Video is taller, crop top/bottom
    sWidth = W;
    sHeight = W / displayRatio;
    sx = 0;
    sy = (H - sHeight) / 2;
  }

  canvas.width = sWidth;
  canvas.height = sHeight;
  const ctx = canvas.getContext('2d');

  // Mirror the video (selfie mode)
  if (videoMirror) {
    ctx.translate(sWidth, 0);
    ctx.scale(-1, 1);
  }

  ctx.filter = FILTERS[filter] || '';
  ctx.drawImage(videoEl, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);

  // Reset transform for stickers
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = 'none';

  // Draw stickers onto captured frame
  stickers.forEach((sticker) => {
    const { emoji, x, y, size = 48, rotation = 0 } = sticker;
    if (!emoji) return;

    // Scale position and size to canvas dimensions
    const displaySize = size;
    const cx_display = x + displaySize / 2;
    const cy_display = y + displaySize / 2;

    const scale = canvas.width / displayWidth;

    const cx_canvas = cx_display * scale;
    const cy_canvas = cy_display * scale;
    const size_canvas = displaySize * scale;

    ctx.save();
    ctx.translate(cx_canvas, cy_canvas);
    ctx.rotate((rotation * Math.PI) / 180);

    ctx.font = `${size_canvas}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 0, 0);

    ctx.restore();
  });

  return canvas.toDataURL('image/png');
}

/**
 * Merge 4 photo data URLs into a single vertical strip PNG.
 * Returns a data URL of the final strip.
 */
export async function mergeStrip(photos, filter = 'none', frameId = 'none') {
  const PHOTO_W = 480;
  const PHOTO_H = 360;
  const BORDER = 12;
  const PADDING = 20;
  const TOP_PAD = 32;
  const BOTTOM_PAD = 48;

  const stripW = PHOTO_W + PADDING * 2;
  const stripH = TOP_PAD + (PHOTO_H + BORDER) * photos.length + BORDER + BOTTOM_PAD;

  const canvas = document.createElement('canvas');
  canvas.width = stripW;
  canvas.height = stripH;
  const ctx = canvas.getContext('2d');

  // Frame background
  applyFrameBackground(ctx, frameId, canvas.width, canvas.height);

  // Load and draw each photo
  const loadImg = (src) =>
    new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.src = src;
    });

  for (let i = 0; i < photos.length; i++) {
    const img = await loadImg(photos[i]);
    const y = TOP_PAD + i * (PHOTO_H + BORDER) + BORDER;

    // Calculate crop for "cover" effect (centered)
    const sourceW = img.width;
    const sourceH = img.height;
    const targetRatio = PHOTO_W / PHOTO_H;
    const sourceRatio = sourceW / sourceH;

    let sx, sy, sWidth, sHeight;
    if (sourceRatio > targetRatio) {
      // Source is wider, crop sides
      sWidth = sourceH * targetRatio;
      sHeight = sourceH;
      sx = (sourceW - sWidth) / 2;
      sy = 0;
    } else {
      // Source is taller, crop top/bottom
      sWidth = sourceW;
      sHeight = sourceW / targetRatio;
      sx = 0;
      sy = (sourceH - sHeight) / 2;
    }

    // Photo shadow
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    ctx.drawImage(img, sx, sy, sWidth, sHeight, PADDING, y, PHOTO_W, PHOTO_H);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  // Frame overlay (decorative elements)
  applyFrameOverlay(ctx, frameId, canvas.width, canvas.height, photos.length, PHOTO_H, BORDER, PADDING, TOP_PAD);

  // Strip label at bottom
  ctx.fillStyle = getFrameLabelColor(frameId);
  ctx.font = 'bold 13px "Playfair Display", serif';
  ctx.textAlign = 'center';
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  ctx.fillText(`✦ ${dateStr} ✦`, stripW / 2, stripH - 18);

  return canvas.toDataURL('image/png');
}

function applyFrameBackground(ctx, frameId, w, h) {
  switch (frameId) {
    case 'birthday': {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#ff6eb4');
      grad.addColorStop(0.5, '#ffd700');
      grad.addColorStop(1, '#ff6eb4');
      ctx.fillStyle = grad;
      break;
    }
    case 'aesthetic': {
      ctx.fillStyle = '#f5f0eb';
      break;
    }
    case 'vintage': {
      ctx.fillStyle = '#1a1208';
      break;
    }
    default: {
      ctx.fillStyle = '#0d0d0d';
    }
  }
  ctx.fillRect(0, 0, w, h);
}

function applyFrameOverlay(ctx, frameId, w, h, count, photoH, border, padding, topPad) {
  if (frameId === 'birthday') {
    // Confetti dots
    const colors = ['#ff6eb4', '#ffd700', '#00cfff', '#ff4040', '#aaffaa'];
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 4 + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stars in corners
    drawStar(ctx, 20, 20, 10, '#ffd700');
    drawStar(ctx, w - 20, 20, 10, '#ffd700');
    drawStar(ctx, 20, h - 20, 10, '#ff6eb4');
    drawStar(ctx, w - 20, h - 20, 10, '#ff6eb4');
  } else if (frameId === 'vintage') {
    // Film perforations
    ctx.fillStyle = '#0a0a0a';
    for (let i = 0; i < count; i++) {
      const y = topPad + i * (photoH + border) + border + photoH / 2;
      ctx.fillRect(4, y - 8, 12, 16);
      ctx.fillRect(w - 16, y - 8, 12, 16);
    }
    // Grain overlay
    ctx.globalAlpha = 0.08;
    for (let x = 0; x < w; x += 2) {
      for (let y = 0; y < h; y += 2) {
        const brightness = Math.random();
        ctx.fillStyle = `rgb(${Math.floor(brightness * 255)},${Math.floor(brightness * 255)},${Math.floor(brightness * 255)})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.globalAlpha = 1;
    // Date stamp
    ctx.fillStyle = '#e8a000';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    const d = new Date();
    ctx.fillText(
      `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`,
      w - 8, h - 22
    );
  } else if (frameId === 'aesthetic') {
    // Thin elegant border lines
    ctx.strokeStyle = '#c8b89a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Corner marks
    const m = 18, l = 12;
    [[m,m],[w-m,m],[m,h-m],[w-m,h-m]].forEach(([cx,cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx-l, cy); ctx.lineTo(cx+l, cy);
      ctx.moveTo(cx, cy-l); ctx.lineTo(cx, cy+l);
      ctx.stroke();
    });
  }
}

function drawStar(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const ir = r * 0.45;
    const ia = angle + (2 * Math.PI) / 10;
    if (i === 0) ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    else ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    ctx.lineTo(cx + ir * Math.cos(ia), cy + ir * Math.sin(ia));
  }
  ctx.closePath();
  ctx.fill();
}

function getFrameLabelColor(frameId) {
  return { birthday: '#fff', vintage: '#e8a000', aesthetic: '#6b5a45' }[frameId] || '#6b6b6b';
}
