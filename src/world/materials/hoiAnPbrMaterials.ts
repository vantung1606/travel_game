import * as THREE from 'three';

const materialCache = new Map<string, THREE.MeshStandardMaterial>();
const textureLoader = new THREE.TextureLoader();
const loadedTextureCache = new Map<string, THREE.Texture>();

function loadPhotoTexture(
  url: string,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.Texture {
  const key = `${url}:${repeatX}x${repeatY}`;
  const cached = loadedTextureCache.get(key);
  if (cached) return cached;

  const tex = textureLoader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  loadedTextureCache.set(key, tex);
  return tex;
}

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
 * Sinh Tangent-Space Normal Map tá»« Height Canvas (grayscale 0..255) báº±ng bá»™ lá»c Sobel.
 * GiÃºp bá» máº·t 3D cÃ³ Ä‘á»™ ná»•i khá»‘i Ã¡nh sÃ¡ng thá»±c táº¿ thay vÃ¬ chá»‰ dÃ¹ng bumpMap Ä‘Æ¡n giáº£n.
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
  if (Number.isNaN(num)) return '#F7CE66';
  const r = (num >> 16) & 255;
  if (r >= 224) return '#FFE084';
  if (r >= 212) return '#F7CE66';
  return '#ECC056';
}

/**
 * TÆ°á»ng vÃ´i vÃ ng cá»• Há»™i An: BaseColor + NormalMap + RoughnessMap + AOMap.
 * Chuáº©n hÃ³a vá» 3 biáº¿n thá»ƒ vÃ ng Há»™i An dÃ¹ng chung cache Ä‘á»ƒ tiáº¿t kiá»‡m VRAM.
 */
export function getHoiAnWallMaterial(baseHex = '#CFA04E'): THREE.MeshStandardMaterial {
  const paletteHex = normalizeHoiAnWallTint(baseHex);
  const key = `wall:${paletteHex}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const photoMat = new THREE.MeshStandardMaterial({
    color: paletteHex,
    map: loadPhotoTexture('/textures/smooth_plaster/Diffuse.jpg', 2, 1.5, true),
    normalMap: loadPhotoTexture('/textures/smooth_plaster/nor_gl.jpg', 2, 1.5, false),
    normalScale: new THREE.Vector2(0.26, 0.26),
    roughnessMap: loadPhotoTexture('/textures/smooth_plaster/Rough.jpg', 2, 1.5, false),
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });
  materialCache.set(key, photoMat);
  return photoMat;
}


/**
 * MÃ¡i ngÃ³i Ä‘áº¥t nung Há»™i An (BaseColor + Normal + Roughness + AO).
 */
export function getYinYangRoofMaterial(baseHex = '#733B2B'): THREE.MeshStandardMaterial {
  const key = `roof:${baseHex}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const photoMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(baseHex).lerp(new THREE.Color('#FFFFFF'), 0.45),
    map: loadPhotoTexture('/textures/clay_roof_tiles/Diffuse.jpg', 3, 2, true),
    normalMap: loadPhotoTexture('/textures/clay_roof_tiles/nor_gl.jpg', 3, 2, false),
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: loadPhotoTexture('/textures/clay_roof_tiles/Rough.jpg', 3, 2, false),
    roughness: 0.85,
    metalness: 0.02,
    envMapIntensity: 0.26,
  });
  materialCache.set(key, photoMat);
  return photoMat;
}


/**
 * Gá»— lim nÃ¢u tráº§m (BaseColor + Normal + Roughness).
 */
export function getDarkWoodMaterial(variant: 'dark' | 'warm' = 'dark'): THREE.MeshStandardMaterial {
  const key = `wood:${variant}`;
  const cached = materialCache.get(key);
  if (cached) return cached;

  const photoMat = new THREE.MeshStandardMaterial({
    color: variant === 'dark' ? '#9C7B68' : '#C9A489',
    map: loadPhotoTexture('/textures/dark_wooden_planks/Diffuse.jpg', 2, 2, true),
    normalMap: loadPhotoTexture('/textures/dark_wooden_planks/nor_gl.jpg', 2, 2, false),
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: loadPhotoTexture('/textures/dark_wooden_planks/Rough.jpg', 2, 2, false),
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.25,
  });
  materialCache.set(key, photoMat);
  return photoMat;
}


/**
 * Máº·t Ä‘Æ°á»ng lÃ¡t Ä‘Ã¡ phiáº¿n cá»• Há»™i An (BaseColor + Normal + Roughness + AO).
 */
export function getCobbleStreetMaterial(): THREE.MeshStandardMaterial {
  const key = 'street:cobble';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const photoMat = new THREE.MeshStandardMaterial({
    color: '#E5DFD4',
    map: loadPhotoTexture('/textures/cobblestone_02/Diffuse.jpg', 6, 36, true),
    normalMap: loadPhotoTexture('/textures/cobblestone_02/nor_gl.jpg', 6, 36, false),
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughnessMap: loadPhotoTexture('/textures/cobblestone_02/Rough.jpg', 6, 36, false),
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  materialCache.set(key, photoMat);
  return photoMat;
}


/**
 * Vá»‰a hÃ¨ gáº¡ch nung / Ä‘Ã¡ xanh Há»™i An (BaseColor + Normal + Roughness + AO).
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
 * Vá» cÃ¢y nhiá»‡t Ä‘á»›i xÃ¹ xÃ¬ (BaseColor + Normal + Roughness).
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
 * ÄÃ¡ táº£ng / chÃ¢n cá»™t / bÃ³ vá»‰a hÃ¨.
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
 * Cá»­a bá»©c bÃ n truyá»n thá»‘ng Há»™i An: khung Ä‘á»‘, song gá»— thoÃ¡ng ná»­a trÃªn, panÃ´ ná»•i ná»­a dÆ°á»›i.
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

  // Upper half: traditional vertical wooden lattice bars (song cá»­a thoÃ¡ng)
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

  // Lower half: recessed carved panel molding (panÃ´ Ã¢m dÆ°Æ¡ng)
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
 * ChÃ¢n tÆ°á»ng Ä‘Ã¡ xanh / gáº¡ch rÃªu cá»• Há»™i An (chá»‘ng cáº£m giÃ¡c tÆ°á»ng dÃ¡n tháº³ng xuá»‘ng Ä‘áº¥t).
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

/**
 * Mắt cửa Hội An (Môn Trâm): họa tiết âm dương chạm gỗ tròn + dải lụa đỏ.
 */
export function getMatCuaMaterial(): THREE.MeshStandardMaterial {
  const key = 'ornament:mat-cua';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#3B1E10';
  ctx.fillRect(0, 0, size, size);

  // Outer carved wooden rim
  ctx.strokeStyle = '#D4A13E';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Yin-Yang center emblem
  ctx.fillStyle = '#EFE6D5';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  ctx.fillStyle = '#24140D';
  ctx.beginPath();
  ctx.arc(cx, cy, 74, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.fill();

  ctx.fillStyle = '#EFE6D5';
  ctx.beginPath();
  ctx.arc(cx, cy - 37, 37, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#24140D';
  ctx.beginPath();
  ctx.arc(cx, cy + 37, 37, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#24140D';
  ctx.beginPath();
  ctx.arc(cx, cy - 37, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EFE6D5';
  ctx.beginPath();
  ctx.arc(cx, cy + 37, 11, 0, Math.PI * 2);
  ctx.fill();

  const mat = new THREE.MeshStandardMaterial({
    map: configureTexture(canvas, 1, 1, true),
    roughness: 0.65,
    metalness: 0.08,
    envMapIntensity: 0.25,
  });

  materialCache.set(key, mat);
  return mat;
}

let cachedGlowTexture: THREE.CanvasTexture | null = null;
export function getLanternGlowTexture(): THREE.CanvasTexture {
  if (cachedGlowTexture) return cachedGlowTexture;
  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 224, 160, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 165, 70, 0.45)');
  grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  cachedGlowTexture = new THREE.CanvasTexture(canvas);
  cachedGlowTexture.needsUpdate = true;
  return cachedGlowTexture;
}

function drawPointedLeaf(
  ctx: CanvasRenderingContext2D,
  length: number,
  width: number,
  baseColor: string,
  tipColor: string,
) {
  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(1, tipColor);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.fill();

  // Midrib & lateral veins
  ctx.strokeStyle = 'rgba(220, 240, 190, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(length * 0.88, 0);
  for (let v = 0.25; v <= 0.75; v += 0.22) {
    ctx.moveTo(length * v, 0);
    ctx.lineTo(length * (v + 0.14), -width * 0.45);
    ctx.moveTo(length * v, 0);
    ctx.lineTo(length * (v + 0.14), width * 0.45);
  }
  ctx.stroke();
}

function drawBougainvilleaBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  petalColors: [string, string, string],
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.random() * Math.PI * 2);
  for (let p = 0; p < 3; p++) {
    ctx.save();
    ctx.rotate((p * Math.PI * 2) / 3);
    ctx.fillStyle = petalColors[p % petalColors.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(11 * scale, -10 * scale, 22 * scale, -2 * scale);
    ctx.quadraticCurveTo(13 * scale, 10 * scale, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 220, 235, 0.35)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(17 * scale, 0);
    ctx.stroke();
    ctx.restore();
  }
  // Tiny cream-white inner flower tubes
  ctx.fillStyle = '#FFF9E6';
  for (let c = 0; c < 3; c++) {
    const a = (c * Math.PI * 2) / 3 + 0.4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 3.2 * scale, Math.sin(a) * 3.2 * scale, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createVineStemMaterial(): THREE.MeshStandardMaterial {
  const key = 'foliage:vine-stem-v1';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const mat = new THREE.MeshStandardMaterial({
    color: '#4B3826',
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.18,
  });
  materialCache.set(key, mat);
  return mat;
}

export function createLeafClusterMaterial(isFlower = false): THREE.MeshStandardMaterial {
  const key = isFlower ? 'foliage:bougainvillea-alpha-v3' : 'foliage:leaf-alpha-v3';
  const cached = materialCache.get(key);
  if (cached) return cached;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.clearRect(0, 0, size, size);

  // Dense overlapping pointed leaves with veins (no dark radial spokes)
  const leafCount = isFlower ? 64 : 118;
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
    // Concentric bias so center is full and outer edge is organic
    const rNorm = Math.pow(Math.random(), 0.65);
    const dist = rNorm * 185;
    const x = size / 2 + Math.cos(angle) * dist;
    const y = size / 2 + Math.sin(angle) * dist;
    const len = 44 + Math.random() * 32;
    const wid = 16 + Math.random() * 10;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + (Math.random() - 0.5) * 0.85);
    const bases = ['#25481E', '#2F5826', '#3A692E', '#447835'];
    const tips = ['#4B823B', '#5C9647', '#6BA453', '#4F8740'];
    drawPointedLeaf(ctx, len, wid, bases[i % bases.length], tips[i % tips.length]);
    ctx.restore();
  }

  // Lush overlapping 3-petal bougainvillea blossoms
  if (isFlower) {
    const palettes: [string, string, string][] = [
      ['#D83B72', '#F472B6', '#BE295C'],
      ['#E11D64', '#FB7185', '#C0265E'],
      ['#C82D69', '#EC5E90', '#A81D52'],
    ];
    for (let f = 0; f < 72; f++) {
      const angle = (f / 72) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
      const rNorm = Math.pow(Math.random(), 0.65);
      const dist = rNorm * 190;
      const x = size / 2 + Math.cos(angle) * dist;
      const y = size / 2 + Math.sin(angle) * dist;
      const sc = 0.95 + Math.random() * 0.65;
      drawBougainvilleaBlossom(ctx, x, y, sc, palettes[f % palettes.length]);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });

  materialCache.set(key, mat);
  return mat;
}
