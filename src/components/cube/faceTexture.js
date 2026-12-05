import { CanvasTexture, SRGBColorSpace } from 'three';

export function faceTexture(face) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = face.color;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(255,255,255,.15)';
  ctx.lineWidth = 1;
  for (let i = 32; i < 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = '#dce4dc';
  ctx.lineWidth = 3;
  if (face.pattern === 'network') {
    const nodes = [[100,110],[240,70],[400,150],[160,240],[340,260]];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if ((i + j) % 3 === 0) continue;
        ctx.beginPath();
        ctx.moveTo(...nodes[i]);
        ctx.lineTo(...nodes[j]);
        ctx.stroke();
      }
    }
    for (const [x,y] of nodes) {
      ctx.beginPath();
      ctx.arc(x,y,9,0,Math.PI*2);
      ctx.fillStyle = '#dce4dc';
      ctx.fill();
    }
  } else {
    const columns = face.pattern === 'tensor' ? 6 : 1;
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < columns; column++) {
        const width = 324 / columns;
        ctx.strokeRect(94 + column * width, 75 + row * 50, width - 5, 40);
      }
    }
  }
  ctx.fillStyle = '#f4f5ee';
  ctx.font = '600 46px system-ui, sans-serif';
  ctx.fillText(face.name, 32, 388, 448);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(face.description, 32, 431, 448);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
