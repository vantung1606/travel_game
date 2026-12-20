import * as THREE from 'three';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tạo vật liệu PBR tường vôi vàng Hội An có độ sần, vết ố rêu nhẹ theo thời gian.
 */
export function createHoiAnWallMaterial(baseHex = '#D9A74A'): THREE.MeshStandardMaterial {
  const [colorCanvas, ctx] = createCanvas(512);
  const [bumpCanvas, bCtx] = createCanvas(512);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle lime plaster grain & weathering
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 4;
    const alpha = 0.03 + Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,244,210,${alpha})` : `rgba(110,75,30,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const g = Math.floor(110 + Math.random() * 45);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(x, y, r, r);
  }

  // Soft moss/dampness near bottom of plaster
  const grad = ctx.createLinearGradient(0, 380, 0, 512);
  grad.addColorStop(0, 'rgba(65, 72, 45, 0)');
  grad.addColorStop(1, 'rgba(55, 62, 38, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 380, 512, 132);

  const map = configureTexture(colorCanvas, 2, 2, true);
  const bumpMap = configureTexture(bumpCanvas, 2, 2, false);

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.02,
  });
}

/**
 * Tạo vật liệu PBR mái ngói âm dương Hội An (ngói đất nung rêu phong).
 */
export function createYinYangRoofMaterial(baseHex = '#7C3E2D'): THREE.MeshStandardMaterial {
  const [colorCanvas, ctx] = createCanvas(512);
  const [bumpCanvas, bCtx] = createCanvas(512);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#666666';
  bCtx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 14;
  const colW = 512 / cols;
  const rowH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      const y = r * rowH;

      // Alternating tile shading + moss specks
      const shade = Math.random() > 0.72 ? 'rgba(62, 74, 42, 0.28)' : 'rgba(40, 16, 10, 0.16)';
      ctx.fillStyle = shade;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 3);

      // Curved ridge highlight
      ctx.fillStyle = 'rgba(210, 135, 100, 0.2)';
      ctx.fillRect(x + colW * 0.3, y, colW * 0.35, rowH);

      // Tile horizontal lap shadow
      ctx.fillStyle = 'rgba(20, 10, 8, 0.38)';
      ctx.fillRect(x, y + rowH - 4, colW, 4);

      // Bump ridges
      bCtx.fillStyle = '#B8B8B8';
      bCtx.fillRect(x + 4, y + 2, colW - 8, rowH - 5);
      bCtx.fillStyle = '#383838';
      bCtx.fillRect(x, y + rowH - 4, colW, 4);
    }
  }

  return new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 4, 3, true),
    bumpMap: configureTexture(bumpCanvas, 4, 3, false),
    bumpScale: 0.06,
    roughness: 0.84,
    metalness: 0.04,
  });
}

/**
 * Tạo vật liệu PBR gỗ lim nâu trầm cho cửa, cột, lan can Hội An.
 */
export function createDarkWoodMaterial(): THREE.MeshStandardMaterial {
  const [colorCanvas, ctx] = createCanvas(512);
  const [bumpCanvas, bCtx] = createCanvas(512);

  ctx.fillStyle = '#4A2C1D';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 220; i++) {
    const x = Math.random() * 512;
    const w = 1 + Math.random() * 3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30,15,8,0.22)' : 'rgba(110,68,42,0.16)';
    ctx.fillRect(x, 0, w, 512);

    const g = Math.floor(95 + Math.random() * 60);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(x, 0, w, 512);
  }

  return new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 1, 1, true),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false),
    bumpScale: 0.02,
    roughness: 0.68,
    metalness: 0.05,
  });
}

/**
 * Tạo vật liệu PBR mặt đường lát đá phiến / gạch cổ Hội An.
 */
export function createCobbleStreetMaterial(): THREE.MeshStandardMaterial {
  const [colorCanvas, ctx] = createCanvas(512);
  const [bumpCanvas, bCtx] = createCanvas(512);

  ctx.fillStyle = '#4F4A44';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const cols = 6;
  const rowH = 512 / rows;
  const colW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const v = 92 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 6})`;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // Subtle wear sheen in center of stone
      ctx.fillStyle = 'rgba(255, 245, 230, 0.06)';
      ctx.fillRect(x + 8, y + 8, colW - 16, rowH - 16);

      const bv = 155 + Math.floor(Math.random() * 45);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
    }
  }

  return new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 4, 24, true),
    bumpMap: configureTexture(bumpCanvas, 4, 24, false),
    bumpScale: 0.045,
    roughness: 0.78,
    metalness: 0.06,
  });
}

/**
 * Tạo vật liệu PBR vỉa hè gạch nung / đá xanh.
 */
export function createSidewalkMaterial(): THREE.MeshStandardMaterial {
  const [colorCanvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#8A7B6A';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const delta = Math.floor(Math.random() * 18) - 9;
      ctx.fillStyle = `rgb(${144 + delta}, ${128 + delta}, ${112 + delta})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }

  return new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 3, 28, true),
    roughness: 0.86,
    metalness: 0.02,
  });
}

