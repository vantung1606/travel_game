import * as THREE from 'three';

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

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
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sinh Tangent-Space Normal Map từ Height Canvas (grayscale 0..255) bằng bộ lọc Sobel.
 * Giúp bề mặt 3D có độ nổi khối ánh sáng thực tế thay vì chỉ dùng bumpMap đơn giản.
 */
function buildNormalMapFromHeight(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const size = heightCanvas.width;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, size, size).data;

  const [normalCanvas, nCtx] = createCanvas(size);
  const out = nCtx.createImageData(size, size);
  const dst = out.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dX;
      let ny = -dY;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * size + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  nCtx.putImageData(out, 0, 0);
  return configureTexture(normalCanvas, repeatX, repeatY, false);
}

function normalizeHoiAnWallTint(baseHex: string): string {
  const num = parseInt(baseHex.replace('#', ''), 16);
  if (Number.isNaN(num)) return '#D9A443';
  const r = (num >> 16) & 255;
  if (r >= 224) return '#E2B354'; // Vàng mật ong sáng
  if (r >= 212) return '#D9A443'; // Vàng nghệ Hội An đặc trưng
  return '#CFA04A'; // Vàng vôi cổ trầm
}

/**
 * Tường vôi vàng cổ Hội An: BaseColor + NormalMap + RoughnessMap + AOMap.
 * Chuẩn hóa về 3 biến thể vàng Hội An dùng chung cache để tiết kiệm VRAM.
 */
export function getHoiAnWallMaterial(baseHex = '#CFA04E'): THREE.MeshStandardMaterial {
  const paletteHex = normalizeHoiAnWallTint(baseHex);
  const key = `wall:${paletteHex}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);
  const [aoCanvas, aoCtx] = createCanvas(size);

  ctx.fillStyle = paletteHex;
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#DCDCDC'; // ~0.86 roughness
  rCtx.fillRect(0, 0, size, size);

  aoCtx.fillStyle = '#FAFAFA';
  aoCtx.fillRect(0, 0, size, size);

  // Mottled limewash patches
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 8 + Math.random() * 26;
    const warm = Math.random() > 0.45;
    ctx.fillStyle = warm ? 'rgba(245, 224, 175, 0.045)' : 'rgba(128, 92, 42, 0.055)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    const rv = Math.floor(200 + Math.random() * 45);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Fine sand plaster grain & micro-pits
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 1 + Math.random() * 2.5;
    const dark = Math.random() > 0.5;
    ctx.fillStyle = dark ? 'rgba(72, 52, 26, 0.08)' : 'rgba(255, 246, 220, 0.06)';
    ctx.fillRect(x, y, s, s);

    const hv = dark ? 105 : 152;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, s, s);
  }

  // Hairline plaster cracks
  ctx.strokeStyle = 'rgba(72, 54, 34, 0.25)';
  ctx.lineWidth = 1;
  hCtx.strokeStyle = '#383838';
  hCtx.lineWidth = 1.4;
  for (let c = 0; c < 8; c++) {
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.beginPath();
    hCtx.beginPath();
    ctx.moveTo(cx, cy);
    hCtx.moveTo(cx, cy);
    for (let seg = 0; seg < 6; seg++) {
      cx += (Math.random() - 0.5) * 34;
      cy += Math.random() * 24;
      ctx.lineTo(cx, cy);
      hCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    hCtx.stroke();
  }

  // Dampness & moss patina near lower wall
  const mossGrad = ctx.createLinearGradient(0, 350, 0, size);
  mossGrad.addColorStop(0, 'rgba(64, 72, 46, 0)');
  mossGrad.addColorStop(0.7, 'rgba(58, 66, 40, 0.14)');
  mossGrad.addColorStop(1, 'rgba(46, 52, 34, 0.34)');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, 350, size, size - 350);

  const aoGrad = aoCtx.createLinearGradient(0, 390, 0, size);
  aoGrad.addColorStop(0, 'rgba(255,255,255,0)');
  aoGrad.addColorStop(1, 'rgba(130,130,130,0.45)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 390, size, size - 390);

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 2, 2, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.2, 2, 2),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: configureTexture(roughCanvas, 2, 2, false),
    aoMap: configureTexture(aoCanvas, 1, 1, false),
    aoMapIntensity: 0.7,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Mái ngói đất nung Hội An (BaseColor + Normal + Roughness + AO).
 */
export function getYinYangRoofMaterial(baseHex = '#733B2B'): THREE.MeshStandardMaterial {
  const key = `roof:${baseHex}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);
  const [aoCanvas, aoCtx] = createCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D8D8D8';
  rCtx.fillRect(0, 0, size, size);
  aoCtx.fillStyle = '#FFFFFF';
  aoCtx.fillRect(0, 0, size, size);

  const cols = 14;
  const rows = 12;
  const colW = size / cols;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      const y = r * rowH;

      const moss = Math.random() > 0.72;
      ctx.fillStyle = moss ? 'rgba(66, 78, 44, 0.34)' : 'rgba(34, 15, 10, 0.18)';
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 3);

      // Clay highlight along tile crest
      const g = ctx.createLinearGradient(x, y, x + colW, y);
      g.addColorStop(0, 'rgba(20, 10, 6, 0.28)');
      g.addColorStop(0.5, 'rgba(196, 120, 88, 0.22)');
      g.addColorStop(1, 'rgba(20, 10, 6, 0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, colW, rowH - 4);

      // Lap shadow & AO
      ctx.fillStyle = 'rgba(18, 8, 6, 0.42)';
      ctx.fillRect(x, y + rowH - 5, colW, 5);
      aoCtx.fillStyle = '#7A7A7A';
      aoCtx.fillRect(x, y + rowH - 6, colW, 6);

      // Height ridge
      const hg = hCtx.createLinearGradient(x, y, x + colW, y);
      hg.addColorStop(0, '#444444');
      hg.addColorStop(0.5, '#EBEBEB');
      hg.addColorStop(1, '#444444');
      hCtx.fillStyle = hg;
      hCtx.fillRect(x, y, colW, rowH - 4);
      hCtx.fillStyle = '#242424';
      hCtx.fillRect(x, y + rowH - 4, colW, 4);

      const rv = moss ? 240 : 185 + Math.floor(Math.random() * 40);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 5);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 2, 2, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 3.2, 2, 2),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: configureTexture(roughCanvas, 2, 2, false),
    aoMap: configureTexture(aoCanvas, 2, 2, false),
    aoMapIntensity: 0.75,
    roughness: 0.88,
    metalness: 0.03,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Gỗ lim nâu trầm (BaseColor + Normal + Roughness).
 */
export function getDarkWoodMaterial(variant: 'dark' | 'warm' = 'dark'): THREE.MeshStandardMaterial {
  const key = `wood:${variant}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = variant === 'dark' ? '#432719' : '#5F3924';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B8B8B8';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const x = Math.random() * size;
    const w = 1 + Math.random() * 2.5;
    const dark = Math.random() > 0.45;
    ctx.fillStyle = dark ? 'rgba(22, 11, 6, 0.25)' : 'rgba(128, 80, 48, 0.16)';
    ctx.fillRect(x, 0, w, size);

    const hv = dark ? 95 : 155;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, w, size);

    const rv = dark ? 210 : 150;
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, 0, w, size);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 1, 1, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 1.8, 1, 1),
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: configureTexture(roughCanvas, 1, 1, false),
    roughness: 0.68,
    metalness: 0.04,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Mặt đường lát đá phiến cổ Hội An (BaseColor + Normal + Roughness + AO).
 */
export function getCobbleStreetMaterial(): THREE.MeshStandardMaterial {
  const key = 'street:cobble';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);
  const [aoCanvas, aoCtx] = createCanvas(size);

  // Natural warm sand-stone mortar bed (avoid harsh black grid lines)
  ctx.fillStyle = '#5C564D';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#525252';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E6E6E6';
  rCtx.fillRect(0, 0, size, size);
  aoCtx.fillStyle = '#9E9E9E';
  aoCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 6;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const v = 98 + Math.floor(Math.random() * 24);

      ctx.fillStyle = `rgb(${v + 5}, ${v + 1}, ${v - 5})`;
      ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

      // Worn smooth stone top
      ctx.fillStyle = 'rgba(240, 228, 210, 0.09)';
      ctx.fillRect(x + 5, y + 5, colW - 10, rowH - 10);

      const hv = 170 + Math.floor(Math.random() * 40);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const rv = 160 + Math.floor(Math.random() * 40);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      aoCtx.fillStyle = '#F0F0F0';
      aoCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
    }
  }

  // Subtle granite speckle across cobbles
  for (let i = 0; i < 1800; i++) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(40,36,30,0.08)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 4, 22, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.2, 4, 22),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: configureTexture(roughCanvas, 4, 22, false),
    aoMap: configureTexture(aoCanvas, 4, 22, false),
    aoMapIntensity: 0.45,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.35,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Vỉa hè gạch nung / đá xanh Hội An (BaseColor + Normal + Roughness + AO).
 */
export function getSidewalkMaterial(): THREE.MeshStandardMaterial {
  const key = 'street:sidewalk';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = '#5D5348';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#303030';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#EBEBEB';
  rCtx.fillRect(0, 0, size, size);

  const step = 64;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const delta = Math.floor(Math.random() * 18) - 9;
      ctx.fillStyle = `rgb(${136 + delta}, ${118 + delta}, ${102 + delta})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);

      const hv = 175 + Math.floor(Math.random() * 30);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 3, y + 3, step - 6, step - 6);

      const rv = 195 + Math.floor(Math.random() * 35);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 3, y + 3, step - 6, step - 6);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 2, 26, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.2, 2, 26),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: configureTexture(roughCanvas, 2, 26, false),
    roughness: 0.86,
    metalness: 0.02,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Vỏ cây nhiệt đới xù xì (BaseColor + Normal + Roughness).
 */
export function getTreeBarkMaterial(): THREE.MeshStandardMaterial {
  const key = 'nature:bark';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);

  ctx.fillStyle = '#534132';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#707070';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1 + Math.random() * 3;
    const h = 10 + Math.random() * 28;
    const dark = Math.random() > 0.5;
    ctx.fillStyle = dark ? 'rgba(34, 24, 16, 0.35)' : 'rgba(116, 98, 76, 0.28)';
    ctx.fillRect(x, y, w, h);

    const hv = dark ? 60 : 175;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, w, h);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 2, 3, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.5, 2, 3),
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.94,
    metalness: 0.01,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Đá tảng / chân cột / bó vỉa hè.
 */
export function getStonePlinthMaterial(): THREE.MeshStandardMaterial {
  const key = 'stone:plinth';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);

  ctx.fillStyle = '#6E685F';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const s = 1 + Math.random() * 2.5;
    const dark = Math.random() > 0.5;
    ctx.fillStyle = dark ? 'rgba(40,38,34,0.16)' : 'rgba(180,174,164,0.14)';
    ctx.fillRect(x, y, s, s);
    const hv = dark ? 100 : 155;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, s, s);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 2, 2, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 1.8, 2, 2),
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.88,
    metalness: 0.04,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Cửa bức bàn truyền thống Hội An: khung đố, song gỗ thoáng nửa trên, panô nổi nửa dưới.
 */
export function getTraditionalDoorMaterial(): THREE.MeshStandardMaterial {
  const key = 'wood:traditional-door';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);
  const [roughCanvas, rCtx] = createCanvas(size);

  // Base aged ironwood plank
  ctx.fillStyle = '#4B2B1B';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#A8A8A8';
  rCtx.fillRect(0, 0, size, size);

  // Wood grain streaks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * size;
    const w = 1 + Math.random() * 2.2;
    const dark = Math.random() > 0.45;
    ctx.fillStyle = dark ? 'rgba(26, 12, 6, 0.25)' : 'rgba(112, 72, 44, 0.16)';
    ctx.fillRect(x, 0, w, size);
    const hv = dark ? 112 : 148;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, w, size);
  }

  // Outer door frame rails & stiles (raised relief)
  const frameColor = '#3C2114';
  ctx.fillStyle = frameColor;
  ctx.fillRect(0, 0, 44, size);
  ctx.fillRect(size - 44, 0, 44, size);
  ctx.fillRect(0, 0, size, 42);
  ctx.fillRect(0, 232, size, 38); // Middle lock rail
  ctx.fillRect(0, size - 48, size, 48);

  hCtx.fillStyle = '#DCDCDC';
  hCtx.fillRect(0, 0, 44, size);
  hCtx.fillRect(size - 44, 0, 44, size);
  hCtx.fillRect(0, 0, size, 42);
  hCtx.fillRect(0, 232, size, 38);
  hCtx.fillRect(0, size - 48, size, 48);

  // Upper half: traditional vertical wooden lattice bars (song cửa thoáng)
  ctx.fillStyle = '#1E110A';
  ctx.fillRect(54, 52, size - 108, 170);
  hCtx.fillStyle = '#282828';
  hCtx.fillRect(54, 52, size - 108, 170);

  for (let bx = 76; bx < size - 70; bx += 42) {
    ctx.fillStyle = '#5B3623';
    ctx.fillRect(bx, 48, 16, 178);
    hCtx.fillStyle = '#C8C8C8';
    hCtx.fillRect(bx, 48, 16, 178);
  }
  // Upper horizontal crossbars
  for (const by of [98, 168]) {
    ctx.fillStyle = '#4B2B1B';
    ctx.fillRect(50, by, size - 100, 14);
    hCtx.fillStyle = '#BEBEBE';
    hCtx.fillRect(50, by, size - 100, 14);
  }

  // Lower half: recessed carved panel molding (panô âm dương)
  ctx.strokeStyle = '#26130A';
  ctx.lineWidth = 10;
  ctx.strokeRect(62, 286, size - 124, 160);
  hCtx.strokeStyle = '#404040';
  hCtx.lineWidth = 12;
  hCtx.strokeRect(62, 286, size - 124, 160);

  ctx.fillStyle = '#5E3824';
  ctx.fillRect(76, 300, size - 152, 132);
  hCtx.fillStyle = '#C2C2C2';
  hCtx.fillRect(76, 300, size - 152, 132);

  // Brass door ring / latch
  ctx.fillStyle = '#B8893A';
  ctx.beginPath();
  ctx.arc(82, 252, 11, 0, Math.PI * 2);
  ctx.fill();

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 1, 1, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.8, 1, 1),
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: configureTexture(roughCanvas, 1, 1, false),
    roughness: 0.72,
    metalness: 0.04,
    envMapIntensity: 0.28,
  });

  materialCache.set(key, mat);
  return mat;
}

/**
 * Chân tường đá xanh / gạch rêu cổ Hội An (chống cảm giác tường dán thẳng xuống đất).
 */
export function getWainscotStoneMaterial(): THREE.MeshStandardMaterial {
  const key = 'stone:wainscot';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [colorCanvas, ctx] = createCanvas(size);
  const [heightCanvas, hCtx] = createCanvas(size);

  ctx.fillStyle = '#6B6356';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#585858';
  hCtx.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 4;
  const rH = size / rows;
  const cW = size / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cW + off;
      const y = r * rH;
      const v = 96 + Math.floor(Math.random() * 24);
      const moss = r >= 2 && Math.random() > 0.4;
      ctx.fillStyle = moss
        ? `rgb(${v - 14}, ${v - 2}, ${v - 18})`
        : `rgb(${v + 4}, ${v}, ${v - 8})`;
      ctx.fillRect(x + 2, y + 2, cW - 4, rH - 4);

      hCtx.fillStyle = '#C8C8C8';
      hCtx.fillRect(x + 2, y + 2, cW - 4, rH - 4);
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(colorCanvas, 4, 1, true),
    normalMap: buildNormalMapFromHeight(heightCanvas, 2.2, 4, 1),
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  materialCache.set(key, mat);
  return mat;
}
