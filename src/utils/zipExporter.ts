import JSZip from 'jszip';
import { ExtensionConfig } from '../types/extension';
import { generateExtensionFiles } from './extensionGenerator';

function renderExtensionIconPng(size: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    const radius = Math.round(size * 0.22);
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp envelope + M mark
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.5, size * 0.09);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const padX = size * 0.22;
    const padTop = size * 0.28;
    const padBot = size * 0.72;
    const midX = size * 0.5;
    const midY = size * 0.54;

    ctx.beginPath();
    ctx.moveTo(padX, padTop);
    ctx.lineTo(size - padX, padTop);
    ctx.lineTo(size - padX, padBot);
    ctx.lineTo(padX, padBot);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padX, padTop);
    ctx.lineTo(midX, midY);
    ctx.lineTo(size - padX, padTop);
    ctx.stroke();

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode icon PNG'));
    }, 'image/png');
  });
}

export async function downloadExtensionZip(config: ExtensionConfig): Promise<void> {
  const zip = new JSZip();
  const files = generateExtensionFiles(config);

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const [icon16, icon48, icon128] = await Promise.all([
    renderExtensionIconPng(16),
    renderExtensionIconPng(48),
    renderExtensionIconPng(128),
  ]);

  zip.file('icons/icon16.png', icon16);
  zip.file('icons/icon48.png', icon48);
  zip.file('icons/icon128.png', icon128);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pehchaan-gmail-extension.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
