import { useSyncExternalStore } from 'react';
import type { CharacterVariantId } from '../types/game';
import { soundSystem } from './soundSystem';

export type FishRarity = 'common' | 'rare' | 'legendary';

export interface FishSpecies {
  id: string;
  name: string;
  rarity: FishRarity;
  stars: number;
  emoji: string;
  color: string;
}

export const FISH_CATALOG: FishSpecies[] = [
  { id: 'ca-bong', name: 'Cá Bống Sông Hoài', rarity: 'common', stars: 25, emoji: '🐟', color: '#94A3B8' },
  { id: 'ca-chep', name: 'Cá Chép Vàng', rarity: 'common', stars: 32, emoji: '🐠', color: '#F59E0B' },
  { id: 'ca-diec', name: 'Cá Diếc Bạc', rarity: 'common', stars: 38, emoji: '🐡', color: '#CBD5E1' },
  { id: 'ca-long-den', name: 'Cá Lồng Đèn', rarity: 'rare', stars: 75, emoji: '🏮', color: '#F43F5E' },
  { id: 'tom-hum', name: 'Tôm Càng Sông', rarity: 'rare', stars: 95, emoji: '🦞', color: '#EA580C' },
  { id: 'rua-mini', name: 'Rùa Mai Vàng Mini', rarity: 'rare', stars: 150, emoji: '🐢', color: '#22C55E' },
  { id: 'ca-rong', name: 'Cá Rồng Hội An', rarity: 'legendary', stars: 280, emoji: '🐉', color: '#EAB308' },
  { id: 'ca-map', name: 'Cá Mập Hoa Đăng', rarity: 'legendary', stars: 360, emoji: '🦈', color: '#38BDF8' },
];

export interface BugSpecies {
  id: string;
  name: string;
  rarity: FishRarity;
  stars: number;
  emoji: string;
  color: string;
}

export const BUG_CATALOG: BugSpecies[] = [
  { id: 'buom-pho', name: 'Bướm Phố Cổ', rarity: 'common', stars: 22, emoji: '🦋', color: '#60A5FA' },
  { id: 'buom-hoa-giay', name: 'Bướm Hoa Giấy', rarity: 'common', stars: 28, emoji: '🌸', color: '#F472B6' },
  { id: 'dom-dom', name: 'Đom Đóm Vàng', rarity: 'rare', stars: 65, emoji: '✨', color: '#FACC15' },
  { id: 'chuon-chuon', name: 'Chuồn Chuồn Ngọc', rarity: 'rare', stars: 85, emoji: '🪶', color: '#34D399' },
  { id: 'bo-vang', name: 'Bọ Cánh Cứng Vàng', rarity: 'legendary', stars: 220, emoji: '🪲', color: '#F59E0B' },
];

export interface RodSpec {
  id: 'bamboo' | 'carbon' | 'dragon';
  name: string;
  price: number;
  rareBonus: number;
}

export const ROD_CATALOG: RodSpec[] = [
  { id: 'bamboo', name: 'Cần Tre Hội An', price: 0, rareBonus: 0 },
  { id: 'carbon', name: 'Cần Carbon Nhẹ', price: 100, rareBonus: 0.14 },
  { id: 'dragon', name: 'Cần Rồng Vàng', price: 260, rareBonus: 0.3 },
];

export type VehicleId = 'none' | 'skateboard' | 'bicycle' | 'scooter';

export interface VehicleSpec {
  id: Exclude<VehicleId, 'none'>;
  name: string;
  price: number;
  speedMultiplier: number;
  emoji: string;
}

export const VEHICLE_CATALOG: VehicleSpec[] = [
  { id: 'skateboard', name: 'Ván Trượt Phố Cổ', price: 0, speedMultiplier: 1.45, emoji: '🛹' },
  { id: 'bicycle', name: 'Xe Đạp Cổ Hội An', price: 140, speedMultiplier: 1.75, emoji: '🚲' },
  { id: 'scooter', name: 'Xe Máy Điện Mini', price: 320, speedMultiplier: 2.1, emoji: '🛵' },
];

export type FoodId = 'none' | 'nuoc-mot' | 'banh-mi' | 'cao-lau';

export interface FoodSpec {
  id: Exclude<FoodId, 'none'>;
  name: string;
  price: number;
  emoji: string;
  buffSeconds: number;
}

export const FOOD_CATALOG: FoodSpec[] = [
  { id: 'nuoc-mot', name: 'Nước Mót Thảo Mộc', price: 25, emoji: '🥤', buffSeconds: 20 },
  { id: 'banh-mi', name: 'Bánh Mì Phượng', price: 35, emoji: '🥖', buffSeconds: 25 },
  { id: 'cao-lau', name: 'Cao Lầu Hội An', price: 50, emoji: '🍜', buffSeconds: 35 },
];

export interface FurnitureSpec {
  id: string;
  name: string;
  price: number;
  emoji: string;
}

export const FURNITURE_CATALOG: FurnitureSpec[] = [
  { id: 'tea-table', name: 'Bàn Trà Gỗ Hội An', price: 90, emoji: '🪑' },
  { id: 'garden-lantern', name: 'Đèn Lồng Sân Vườn', price: 75, emoji: '🏮' },
  { id: 'bougainvillea-pot', name: 'Chậu Hoa Giấy Ngũ Sắc', price: 85, emoji: '🌺' },
  { id: 'fish-tank', name: 'Bể Cá Mini Sông Hoài', price: 180, emoji: '🐠' },
];

export interface WorldChestSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  opened: boolean;
}

export interface GoldenLanternSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface ReleasedHoaDang {
  id: string;
  x: number;
  z: number;
  createdAt: number;
}

export interface PhotoAlbumItem {
  id: string;
  dataUrl: string;
  filter: string;
  createdAt: number;
}

export interface TitleSpec {
  id: string;
  label: string;
  color: string;
  price: number;
}

export const TITLE_CATALOG: TitleSpec[] = [
  { id: 'du-khach', label: '🏮 Du Khách Phố Hội', color: '#FDE047', price: 0 },
  { id: 'tho-cau', label: '🎣 Thợ Câu Sông Hoài', color: '#38BDF8', price: 120 },
  { id: 'tho-san', label: '🧭 Thợ Săn Kho Báu', color: '#34D399', price: 180 },
  { id: 'dai-gia', label: '👑 Đại Gia Hội An', color: '#F472B6', price: 350 },
];

export interface ShopZoneSpec {
  id: string;
  name: string;
  tab: 'shop' | 'fun';
  x: number;
  z: number;
  emoji: string;
}

export const SHOP_ZONES: ShopZoneSpec[] = [
  { id: 'shop-tea', name: 'Quán Trà Đạo & Nước Mót', tab: 'fun', x: -4.8, z: 26.0, emoji: '🥤' },
  { id: 'shop-lantern', name: 'Tiệm Đèn Lồng & Nội Thất', tab: 'shop', x: -4.8, z: 15.5, emoji: '🏮' },
  { id: 'shop-tailor', name: 'Tiệm May Đo Áo Dài', tab: 'shop', x: -4.8, z: -6.5, emoji: '👘' },
  { id: 'shop-gear', name: 'Tiệm Cần Câu & Xe Cổ', tab: 'shop', x: 4.8, z: -27.5, emoji: '🎣' },
  { id: 'shop-market', name: 'Chợ Đêm Bạch Đằng', tab: 'fun', x: 26.5, z: -56.8, emoji: '🛍️' },
];

export interface DigSpot {
  id: string;
  x: number;
  z: number;
  active: boolean;
}

export type PetId = 'none' | 'shiba' | 'cat' | 'turtle';

export interface PetSpec {
  id: Exclude<PetId, 'none'>;
  name: string;
  price: number;
  emoji: string;
  bodyColor: string;
  accentColor: string;
}

export const PET_CATALOG: PetSpec[] = [
  { id: 'shiba', name: 'Cún Shiba Vàng', price: 120, emoji: '🐕', bodyColor: '#E59A46', accentColor: '#FFFBEB' },
  { id: 'cat', name: 'Mèo Tam Thể', price: 150, emoji: '🐱', bodyColor: '#F8FAFC', accentColor: '#EA580C' },
  { id: 'turtle', name: 'Rùa Mini Sông Hoài', price: 220, emoji: '🐢', bodyColor: '#2E7D32', accentColor: '#A16207' },
];

export interface OutfitSpec {
  variant: CharacterVariantId;
  name: string;
  price: number;
}

export const OUTFIT_CATALOG: OutfitSpec[] = [
  { variant: 'tourist-backpacker', name: 'Du Khách Năng Động', price: 0 },
  { variant: 'ao-dai-nu', name: 'Áo Dài Truyền Thống', price: 80 },
  { variant: 'tourist-woman-hat', name: 'Váy Hè Dạo Phố', price: 90 },
  { variant: 'tourist-photographer', name: 'Nhiếp Ảnh Gia', price: 110 },
  { variant: 'kid-boy', name: 'Cậu Bé Phố Cổ', price: 60 },
  { variant: 'kid-girl', name: 'Cô Bé Phố Hội', price: 60 },
];

export interface WorldBugSpot {
  uid: string;
  speciesId: string;
  x: number;
  y: number;
  z: number;
  active: boolean;
}

export type EmoteId = 'none' | 'wave' | 'dance' | 'photo';
export type FishingPhase = 'idle' | 'casting' | 'waiting' | 'bite';

export interface DailyQuest {
  id: 'fish' | 'photo' | 'talk' | 'discover';
  title: string;
  target: number;
  progress: number;
  rewardStars: number;
  claimed: boolean;
}

export interface PlayTogetherState {
  stars: number;
  gems: number;
  fishBag: Array<{ uid: string; speciesId: string }>;
  caughtCounts: Record<string, number>;
  bugBag: Array<{ uid: string; speciesId: string }>;
  bugCounts: Record<string, number>;
  worldBugs: WorldBugSpot[];
  nearbyBugUid: string | null;
  ownedRods: Array<RodSpec['id']>;
  equippedRod: RodSpec['id'];
  ownedPets: PetId[];
  equippedPet: PetId;
  ownedOutfits: CharacterVariantId[];
  equippedVariant: CharacterVariantId;
  hasHat: boolean;
  skateboardActive: boolean;
  vehicle: VehicleId;
  ownedVehicles: Array<Exclude<VehicleId, 'none'>>;
  heldFood: FoodId;
  foodBuffUntil: number;
  foodCounts: Record<string, number>;
  ownedFurniture: string[];
  placedFurniture: string[];
  worldChests: WorldChestSpot[];
  nearbyChestId: string | null;
  goldenLanterns: GoldenLanternSpot[];
  nearbyLanternId: string | null;
  releasedHoaDangs: ReleasedHoaDang[];
  nearBoatDock: boolean;
  rainEnabled: boolean;
  fireworksTrigger: number;
  quickChatBubble: string | null;
  netSwingAt: number;
  photoAlbum: PhotoAlbumItem[];
  luckySpinReadyAt: number;
  quizSolvedCount: number;
  equippedTitle: string;
  ownedTitles: string[];
  petName: string;
  petAffection: number;
  petHeartTrigger: number;
  digSpots: DigSpot[];
  nearbyDigId: string | null;
  shovelSwingAt: number;
  boatRiding: boolean;
  mobileControlsEnabled: boolean;
  nearbyShopId: string | null;
  requestedModal: 'shop' | 'fun' | null;
  giftReadyAt: number;
  activeEmote: EmoteId;
  fishingPhase: FishingPhase;
  nearWater: boolean;
  lastCatch: FishSpecies | null;
  toast: string | null;
  quests: DailyQuest[];
}

const SAVE_KEY = 'hoi_an_play_together_v2';

const DEFAULT_CHESTS: WorldChestSpot[] = [
  { id: 'chest-1', x: -7.5, y: 0.02, z: 22.0, opened: false },
  { id: 'chest-2', x: 7.5, y: 0.02, z: 12.0, opened: false },
  { id: 'chest-3', x: -11.5, y: 0.02, z: -20.0, opened: false },
  { id: 'chest-4', x: 8.5, y: 0.02, z: -48.0, opened: false },
  { id: 'chest-5', x: -12.0, y: 0.02, z: -56.0, opened: false },
  { id: 'chest-6', x: 26.5, y: 0.1, z: -57.5, opened: false },
  { id: 'chest-7', x: 14.0, y: 0.27, z: -78.2, opened: false },
];

const DEFAULT_GOLDEN_LANTERNS: GoldenLanternSpot[] = [
  { id: 'gl-1', x: -6.2, y: 1.2, z: 27.5, collected: false },
  { id: 'gl-2', x: 6.4, y: 1.2, z: 6.5, collected: false },
  { id: 'gl-3', x: -8.8, y: 1.2, z: -12.0, collected: false },
  { id: 'gl-4', x: 6.2, y: 1.2, z: -32.0, collected: false },
  { id: 'gl-5', x: 0.0, y: 1.3, z: -61.5, collected: false },
];

const DEFAULT_DIG_SPOTS: DigSpot[] = [
  { id: 'dig-1', x: -10.5, z: -58.5, active: true },
  { id: 'dig-2', x: -5.5, z: -59.0, active: true },
  { id: 'dig-3', x: 6.2, z: -58.8, active: true },
  { id: 'dig-4', x: 11.4, z: -58.2, active: true },
  { id: 'dig-5', x: -22.5, z: -61.5, active: true },
  { id: 'dig-6', x: 22.5, z: -61.5, active: true },
];

const DEFAULT_BUGS: WorldBugSpot[] = [
  { uid: 'bug-1', speciesId: 'buom-pho', x: -4.4, y: 1.4, z: 24.5, active: true },
  { uid: 'bug-2', speciesId: 'buom-hoa-giay', x: 4.5, y: 1.5, z: 18.0, active: true },
  { uid: 'bug-3', speciesId: 'dom-dom', x: -4.6, y: 1.3, z: 9.0, active: true },
  { uid: 'bug-4', speciesId: 'chuon-chuon', x: 4.4, y: 1.6, z: -2.0, active: true },
  { uid: 'bug-5', speciesId: 'buom-hoa-giay', x: -4.5, y: 1.4, z: -15.0, active: true },
  { uid: 'bug-6', speciesId: 'dom-dom', x: 4.5, y: 1.3, z: -24.0, active: true },
  { uid: 'bug-7', speciesId: 'chuon-chuon', x: -9.5, y: 1.4, z: -56.5, active: true },
  { uid: 'bug-8', speciesId: 'bo-vang', x: 9.5, y: 1.4, z: -56.5, active: true },
];

const DEFAULT_QUESTS: DailyQuest[] = [
  { id: 'fish', title: 'Câu 2 con cá ở Sông Hoài', target: 2, progress: 0, rewardStars: 80, claimed: false },
  { id: 'photo', title: 'Chụp ảnh Check-in 2 lần', target: 2, progress: 0, rewardStars: 60, claimed: false },
  { id: 'talk', title: 'Trò chuyện với 2 người dân', target: 2, progress: 0, rewardStars: 60, claimed: false },
  { id: 'discover', title: 'Khám phá 3 địa danh Hội An', target: 3, progress: 0, rewardStars: 120, claimed: false },
];

function loadInitial(): PlayTogetherState {
  let saved: Partial<PlayTogetherState> = {};
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    stars: typeof saved.stars === 'number' ? saved.stars : 150,
    gems: typeof saved.gems === 'number' ? saved.gems : 5,
    fishBag: Array.isArray(saved.fishBag) ? saved.fishBag : [],
    caughtCounts: saved.caughtCounts || {},
    bugBag: Array.isArray(saved.bugBag) ? saved.bugBag : [],
    bugCounts: saved.bugCounts || {},
    worldBugs: DEFAULT_BUGS.map((b) => ({ ...b })),
    nearbyBugUid: null,
    ownedRods: Array.isArray(saved.ownedRods) ? saved.ownedRods : ['bamboo'],
    equippedRod: saved.equippedRod || 'bamboo',
    ownedPets: Array.isArray(saved.ownedPets) ? saved.ownedPets : ['none'],
    equippedPet: saved.equippedPet || 'none',
    ownedOutfits: Array.isArray(saved.ownedOutfits) ? saved.ownedOutfits : ['tourist-backpacker'],
    equippedVariant: saved.equippedVariant || 'tourist-backpacker',
    hasHat: typeof saved.hasHat === 'boolean' ? saved.hasHat : true,
    skateboardActive: false,
    vehicle: 'none',
    ownedVehicles: Array.isArray(saved.ownedVehicles) ? saved.ownedVehicles : ['skateboard'],
    heldFood: 'none',
    foodBuffUntil: 0,
    foodCounts: saved.foodCounts || {},
    ownedFurniture: Array.isArray(saved.ownedFurniture) ? saved.ownedFurniture : [],
    placedFurniture: Array.isArray(saved.placedFurniture) ? saved.placedFurniture : [],
    worldChests: DEFAULT_CHESTS.map((c) => ({ ...c })),
    nearbyChestId: null,
    goldenLanterns: DEFAULT_GOLDEN_LANTERNS.map((l) => ({ ...l })),
    nearbyLanternId: null,
    releasedHoaDangs: [],
    nearBoatDock: false,
    rainEnabled: false,
    fireworksTrigger: 0,
    quickChatBubble: null,
    netSwingAt: 0,
    photoAlbum: Array.isArray(saved.photoAlbum) ? saved.photoAlbum : [],
    luckySpinReadyAt: typeof saved.luckySpinReadyAt === 'number' ? saved.luckySpinReadyAt : 0,
    quizSolvedCount: typeof saved.quizSolvedCount === 'number' ? saved.quizSolvedCount : 0,
    equippedTitle: saved.equippedTitle || 'du-khach',
    ownedTitles: Array.isArray(saved.ownedTitles) ? saved.ownedTitles : ['du-khach'],
    petName: saved.petName || 'Bé Bông',
    petAffection: typeof saved.petAffection === 'number' ? saved.petAffection : 0,
    petHeartTrigger: 0,
    digSpots: DEFAULT_DIG_SPOTS.map((d) => ({ ...d })),
    nearbyDigId: null,
    shovelSwingAt: 0,
    boatRiding: false,
    mobileControlsEnabled: false,
    nearbyShopId: null,
    requestedModal: null,
    giftReadyAt: typeof saved.giftReadyAt === 'number' ? saved.giftReadyAt : 0,
    activeEmote: 'none',
    fishingPhase: 'idle',
    nearWater: false,
    lastCatch: null,
    toast: null,
    quests: Array.isArray(saved.quests) ? saved.quests : DEFAULT_QUESTS.map((q) => ({ ...q })),
  };
}

let state: PlayTogetherState = loadInitial();
const listeners = new Set<() => void>();

function savePersistent(s: PlayTogetherState) {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        stars: s.stars,
        gems: s.gems,
        fishBag: s.fishBag,
        caughtCounts: s.caughtCounts,
        bugBag: s.bugBag,
        bugCounts: s.bugCounts,
        ownedRods: s.ownedRods,
        equippedRod: s.equippedRod,
        ownedPets: s.ownedPets,
        equippedPet: s.equippedPet,
        ownedOutfits: s.ownedOutfits,
        equippedVariant: s.equippedVariant,
        hasHat: s.hasHat,
        ownedVehicles: s.ownedVehicles,
        foodCounts: s.foodCounts,
        ownedFurniture: s.ownedFurniture,
        placedFurniture: s.placedFurniture,
        photoAlbum: s.photoAlbum.slice(-12),
        luckySpinReadyAt: s.luckySpinReadyAt,
        quizSolvedCount: s.quizSolvedCount,
        equippedTitle: s.equippedTitle,
        ownedTitles: s.ownedTitles,
        petName: s.petName,
        petAffection: s.petAffection,
        giftReadyAt: s.giftReadyAt,
        quests: s.quests,
      }),
    );
  } catch {
    // ignore
  }
}

function update(partial: Partial<PlayTogetherState> | ((prev: PlayTogetherState) => PlayTogetherState)) {
  state = typeof partial === 'function' ? partial(state) : { ...state, ...partial };
  savePersistent(state);
  listeners.forEach((l) => l());
}

let audioCtx: AudioContext | null = null;
function chime(freqs: number[], dur = 0.12) {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    freqs.forEach((f, i) => {
      const osc = audioCtx!.createOscillator();
      const g = audioCtx!.createGain();
      const t = audioCtx!.currentTime + i * 0.08;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(audioCtx!.destination);
      osc.start(t);
      osc.stop(t + dur);
    });
  } catch {
    // ignore
  }
}

let biteTimer: number | null = null;
let missTimer: number | null = null;
let emoteTimer: number | null = null;
let toastTimer: number | null = null;

function showToast(msg: string) {
  if (toastTimer) window.clearTimeout(toastTimer);
  update({ toast: msg });
  toastTimer = window.setTimeout(() => update({ toast: null }), 3400);
}

export const playTogetherActions = {
  setNearWater: (near: boolean) => {
    if (state.nearWater !== near) {
      update({ nearWater: near, fishingPhase: near ? state.fishingPhase : 'idle' });
    }
  },

  setNearbyBug: (uid: string | null) => {
    if (state.nearbyBugUid !== uid) {
      update({ nearbyBugUid: uid });
    }
  },

  toggleSkateboard: () => {
    const next = state.vehicle === 'none';
    chime(next ? [440, 659] : [523, 392]);
    update({ skateboardActive: next, vehicle: next ? 'skateboard' : 'none' });
    showToast(next ? '🛹 Đã bật Ván Trượt (tốc độ +45%)!' : '👟 Đã cất Phương tiện.');
  },

  claimGiftBox: () => {
    const now = Date.now();
    if (now < state.giftReadyAt) {
      const sec = Math.ceil((state.giftReadyAt - now) / 1000);
      showToast(`⏳ Hộp Quà Online sẽ sẵn sàng sau ${sec}s nữa!`);
      return;
    }
    chime([523, 659, 784, 1046]);
    update((s) => ({
      ...s,
      stars: s.stars + 50,
      giftReadyAt: now + 60_000,
    }));
    showToast('🎁 Nhận Quà Online thành công! +50 ⭐');
  },

  catchNearbyBug: () => {
    const uid = state.nearbyBugUid;
    if (!uid) {
      showToast('🦋 Hãy lại gần những con Bướm / Đom Đóm quanh giàn hoa giấy rồi bấm [B]!');
      return;
    }
    const spot = state.worldBugs.find((b) => b.uid === uid && b.active);
    if (!spot) return;
    const species = BUG_CATALOG.find((b) => b.id === spot.speciesId) ?? BUG_CATALOG[0];
    soundSystem.playCatch(species.rarity);

    update((s) => ({
      ...s,
      netSwingAt: Date.now(),
      nearbyBugUid: null,
      bugBag: [...s.bugBag, { uid: `${Date.now()}-${Math.random()}`, speciesId: species.id }],
      bugCounts: {
        ...s.bugCounts,
        [species.id]: (s.bugCounts[species.id] || 0) + 1,
      },
      worldBugs: s.worldBugs.map((b) => (b.uid === uid ? { ...b, active: false } : b)),
    }));
    showToast(`${species.emoji} Bắt được ${species.name} (${species.stars} ⭐)!`);

    // Respawn bug after 10s
    window.setTimeout(() => {
      update((s) => ({
        ...s,
        worldBugs: s.worldBugs.map((b) => (b.uid === uid ? { ...b, active: true } : b)),
      }));
    }, 10_000);
  },

  sellAllBugs: () => {
    if (state.bugBag.length === 0) return;
    let earned = 0;
    for (const item of state.bugBag) {
      const sp = BUG_CATALOG.find((b) => b.id === item.speciesId);
      if (sp) earned += sp.stars;
    }
    chime([659, 880, 1174]);
    const count = state.bugBag.length;
    update((s) => ({
      ...s,
      stars: s.stars + earned,
      bugBag: [],
    }));
    showToast(`💰 Đã bán ${count} côn trùng, thu về +${earned} ⭐!`);
  },

  triggerEmote: (emote: Exclude<EmoteId, 'none'>) => {
    if (emoteTimer) window.clearTimeout(emoteTimer);
    update({ activeEmote: emote });
    if (emote === 'photo') {
      chime([880, 1174]);
      update((s) => ({
        ...s,
        stars: s.stars + 15,
        quests: s.quests.map((q) =>
          q.id === 'photo' ? { ...q, progress: Math.min(q.target, q.progress + 1) } : q,
        ),
      }));
      showToast('📸 Check-in Phố Cổ thành công! +15 ⭐');
    } else {
      chime([523, 659]);
    }
    emoteTimer = window.setTimeout(() => update({ activeEmote: 'none' }), 2400);
  },

  recordQuestProgress: (id: DailyQuest['id'], absoluteCount?: number) => {
    update((s) => ({
      ...s,
      quests: s.quests.map((q) => {
        if (q.id !== id) return q;
        const nextProg =
          typeof absoluteCount === 'number'
            ? Math.min(q.target, Math.max(q.progress, absoluteCount))
            : Math.min(q.target, q.progress + 1);
        return { ...q, progress: nextProg };
      }),
    }));
  },

  claimQuest: (id: DailyQuest['id']) => {
    const q = state.quests.find((item) => item.id === id);
    if (!q || q.claimed || q.progress < q.target) return;
    chime([523, 659, 784, 1046]);
    update((s) => ({
      ...s,
      stars: s.stars + q.rewardStars,
      quests: s.quests.map((item) => (item.id === id ? { ...item, claimed: true } : item)),
    }));
    showToast(`🎉 Hoàn thành nhiệm vụ! +${q.rewardStars} ⭐`);
  },

  toggleFishing: () => {
    if (state.fishingPhase === 'idle') {
      if (!state.nearWater) {
        showToast('🌊 Hãy đi ra Bến Thuyền Sông Hoài hoặc cầu gỗ để câu cá nhé!');
        return;
      }
      if (biteTimer) window.clearTimeout(biteTimer);
      if (missTimer) window.clearTimeout(missTimer);
      chime([392, 523]);
      update({ fishingPhase: 'waiting', lastCatch: null });

      const waitMs = 1600 + Math.random() * 2000;
      biteTimer = window.setTimeout(() => {
        chime([784, 987, 1174]);
        update({ fishingPhase: 'bite' });
        missTimer = window.setTimeout(() => {
          if (state.fishingPhase === 'bite') {
            update({ fishingPhase: 'idle' });
            showToast('💨 Cá đã bơi mất rồi! Hãy thả cần lại.');
          }
        }, 2800);
      }, waitMs);
    } else if (state.fishingPhase === 'waiting') {
      if (biteTimer) window.clearTimeout(biteTimer);
      update({ fishingPhase: 'idle' });
      showToast('🎣 Đã thu cần câu.');
    } else if (state.fishingPhase === 'bite') {
      if (missTimer) window.clearTimeout(missTimer);
      const rod = ROD_CATALOG.find((r) => r.id === state.equippedRod) ?? ROD_CATALOG[0];
      const roll = Math.random() + rod.rareBonus;
      const pool =
        roll > 0.92
          ? FISH_CATALOG.filter((f) => f.rarity === 'legendary')
          : roll > 0.62
            ? FISH_CATALOG.filter((f) => f.rarity === 'rare')
            : FISH_CATALOG.filter((f) => f.rarity === 'common');
      const caught = pool[Math.floor(Math.random() * pool.length)];
      chime([523, 659, 784, 1046]);

      update((s) => ({
        ...s,
        fishingPhase: 'idle',
        lastCatch: caught,
        fishBag: [...s.fishBag, { uid: `${Date.now()}-${Math.random()}`, speciesId: caught.id }],
        caughtCounts: {
          ...s.caughtCounts,
          [caught.id]: (s.caughtCounts[caught.id] || 0) + 1,
        },
        quests: s.quests.map((q) =>
          q.id === 'fish' ? { ...q, progress: Math.min(q.target, q.progress + 1) } : q,
        ),
      }));
      showToast(`${caught.emoji} Câu được ${caught.name} (${caught.stars} ⭐)!`);
    }
  },

  sellAllFish: () => {
    if (state.fishBag.length === 0) return;
    let earned = 0;
    for (const item of state.fishBag) {
      const sp = FISH_CATALOG.find((f) => f.id === item.speciesId);
      if (sp) earned += sp.stars;
    }
    chime([659, 880, 1174]);
    const count = state.fishBag.length;
    update((s) => ({
      ...s,
      stars: s.stars + earned,
      fishBag: [],
    }));
    showToast(`💰 Đã bán ${count} con cá, thu về +${earned} ⭐!`);
  },

  buyOrEquipRod: (rodId: RodSpec['id']) => {
    if (state.ownedRods.includes(rodId)) {
      chime([523, 659]);
      update({ equippedRod: rodId });
      return;
    }
    const spec = ROD_CATALOG.find((r) => r.id === rodId);
    if (!spec || state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mua cần câu này!');
      return;
    }
    chime([523, 659, 784, 1046]);
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedRods: [...s.ownedRods, rodId],
      equippedRod: rodId,
    }));
    showToast(`🎣 Đã mua & trang bị ${spec.name}!`);
  },

  buyOrEquipPet: (petId: PetId) => {
    if (petId === 'none') {
      update({ equippedPet: 'none' });
      return;
    }
    if (state.ownedPets.includes(petId)) {
      chime([523, 659]);
      update({ equippedPet: petId });
      return;
    }
    const spec = PET_CATALOG.find((p) => p.id === petId);
    if (!spec || state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao! Hãy câu cá hoặc bắt bọ nhé.');
      return;
    }
    chime([523, 659, 784, 1046]);
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedPets: [...s.ownedPets, petId],
      equippedPet: petId,
    }));
    showToast(`🐾 Đã nhận nuôi ${spec.name}! Bé đang chạy theo bạn rồi.`);
  },

  buyOrEquipOutfit: (variant: CharacterVariantId) => {
    if (state.ownedOutfits.includes(variant)) {
      chime([523, 659]);
      update({ equippedVariant: variant });
      return;
    }
    const spec = OUTFIT_CATALOG.find((o) => o.variant === variant);
    if (!spec || state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mua trang phục này!');
      return;
    }
    chime([523, 659, 784]);
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedOutfits: [...s.ownedOutfits, variant],
      equippedVariant: variant,
    }));
    showToast(`👕 Đã mở khóa & mặc trang phục ${spec.name}!`);
  },

  toggleHat: () => update((s) => ({ ...s, hasHat: !s.hasHat })),

  setNearBoatDock: (near: boolean) => {
    if (state.nearBoatDock !== near) update({ nearBoatDock: near });
  },

  setNearbyChest: (id: string | null) => {
    if (state.nearbyChestId !== id) update({ nearbyChestId: id });
  },

  setNearbyLantern: (id: string | null) => {
    if (state.nearbyLanternId !== id) update({ nearbyLanternId: id });
  },

  selectOrBuyVehicle: (vId: VehicleId) => {
    if (vId === 'none') {
      soundSystem.playClick();
      update({ vehicle: 'none', skateboardActive: false });
      return;
    }
    if (state.ownedVehicles.includes(vId)) {
      const next = state.vehicle === vId ? 'none' : vId;
      if (next === 'bicycle') soundSystem.playBell();
      else soundSystem.playClick();
      update({ vehicle: next, skateboardActive: next !== 'none' });
      const spec = VEHICLE_CATALOG.find((v) => v.id === vId);
      showToast(next === 'none' ? 'Đã cất phương tiện' : `${spec?.emoji ?? '🛹'} Đang đi ${spec?.name ?? vId}!`);
      return;
    }
    const spec = VEHICLE_CATALOG.find((v) => v.id === vId);
    if (!spec || state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mua phương tiện này!');
      return;
    }
    soundSystem.playCoin();
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedVehicles: [...s.ownedVehicles, vId],
      vehicle: vId,
      skateboardActive: true,
    }));
    showToast(`${spec.emoji} Đã mua & lên ${spec.name}!`);
  },

  buyAndEatFood: (foodId: Exclude<FoodId, 'none'>) => {
    const spec = FOOD_CATALOG.find((f) => f.id === foodId);
    if (!spec) return;
    if (state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mua món này!');
      return;
    }
    soundSystem.playCoin();
    const until = Date.now() + spec.buffSeconds * 1000;
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      heldFood: foodId,
      foodBuffUntil: until,
      foodCounts: { ...s.foodCounts, [foodId]: (s.foodCounts[foodId] || 0) + 1 },
    }));
    showToast(`${spec.emoji} Thưởng thức ${spec.name}! Tăng +25% tốc độ trong ${spec.buffSeconds}s!`);
    window.setTimeout(() => {
      if (state.heldFood === foodId) update({ heldFood: 'none' });
    }, 8000);
  },

  buyOrToggleFurniture: (fId: string) => {
    const spec = FURNITURE_CATALOG.find((f) => f.id === fId);
    if (!spec) return;
    if (state.ownedFurniture.includes(fId)) {
      soundSystem.playClick();
      const isPlaced = state.placedFurniture.includes(fId);
      update((s) => ({
        ...s,
        placedFurniture: isPlaced
          ? s.placedFurniture.filter((x) => x !== fId)
          : [...s.placedFurniture, fId],
      }));
      showToast(isPlaced ? `Đã cất ${spec.name}` : `🏡 Đã đặt ${spec.name} tại Sân Nhà Riêng!`);
      return;
    }
    if (state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mua nội thất này!');
      return;
    }
    soundSystem.playCoin();
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedFurniture: [...s.ownedFurniture, fId],
      placedFurniture: [...s.placedFurniture, fId],
    }));
    showToast(`🏡 Đã mua & đặt ${spec.name} vào Nhà Riêng!`);
  },

  openNearbyChest: () => {
    if (!state.nearbyChestId) return;
    const chest = state.worldChests.find((c) => c.id === state.nearbyChestId && !c.opened);
    if (!chest) return;
    soundSystem.playCatch('rare');
    const bonusStars = 65 + Math.floor(Math.random() * 45);
    const bonusGems = 2;
    update((s) => ({
      ...s,
      stars: s.stars + bonusStars,
      gems: s.gems + bonusGems,
      worldChests: s.worldChests.map((c) => (c.id === chest.id ? { ...c, opened: true } : c)),
      nearbyChestId: null,
      fireworksTrigger: Date.now(),
    }));
    showToast(`🧰 Mở Rương Kho Báu: +${bonusStars} ⭐ & +${bonusGems} 💎!`);
  },

  collectNearbyLantern: () => {
    if (!state.nearbyLanternId) return;
    const target = state.goldenLanterns.find((l) => l.id === state.nearbyLanternId && !l.collected);
    if (!target) return;
    soundSystem.playCatch('legendary');
    const nextList = state.goldenLanterns.map((l) => (l.id === target.id ? { ...l, collected: true } : l));
    const collectedCount = nextList.filter((l) => l.collected).length;
    const allDone = collectedCount === nextList.length;
    update((s) => ({
      ...s,
      stars: s.stars + (allDone ? 200 : 40),
      gems: s.gems + (allDone ? 5 : 1),
      goldenLanterns: nextList,
      nearbyLanternId: null,
      fireworksTrigger: allDone ? Date.now() : s.fireworksTrigger,
    }));
    if (allDone) {
      soundSystem.playFirework();
      showToast('🏮🎉 Tìm đủ 5 Đèn Lồng Vàng! Thưởng lớn +200 ⭐ & +5 💎!');
    } else {
      showToast(`🏮 Nhặt Đèn Lồng Vàng (${collectedCount}/${nextList.length})! +40 ⭐ & +1 💎`);
    }
  },

  releaseHoaDang: (playerX: number, playerZ: number) => {
    if (state.stars < 15) {
      showToast('⭐ Cần 15 ⭐ để thả Đèn Hoa Đăng cầu may!');
      return;
    }
    soundSystem.playSplash();
    const spawnX = Math.max(-18, Math.min(18, playerX + (Math.random() - 0.5) * 3));
    const spawnZ = Math.min(-64.5, playerZ - 2.5);
    update((s) => ({
      ...s,
      stars: s.stars - 15,
      gems: s.gems + 1,
      releasedHoaDangs: [
        ...s.releasedHoaDangs.slice(-14),
        { id: `hd-${Date.now()}`, x: spawnX, z: spawnZ, createdAt: Date.now() },
      ],
    }));
    showToast('🪷 Đã thả Đèn Hoa Đăng trôi Sông Hoài! Nhận +1 💎 may mắn!');
  },

  toggleRain: () => {
    soundSystem.playClick();
    update((s) => ({ ...s, rainEnabled: !s.rainEnabled }));
    showToast(!state.rainEnabled ? '🌧️ Bật Mưa Rào Nhiệt Đới Hội An' : '☀️ Tắt Mưa Rào');
  },

  triggerFireworks: () => {
    soundSystem.playFirework();
    update({ fireworksTrigger: Date.now() });
  },

  sendQuickChat: (msg: string) => {
    soundSystem.playClick();
    update({ quickChatBubble: msg });
    window.setTimeout(() => {
      if (state.quickChatBubble === msg) update({ quickChatBubble: null });
    }, 3500);
  },

  triggerNetSwing: () => {
    update({ netSwingAt: Date.now() });
  },

  savePhotoToAlbum: (dataUrl: string, filter: string) => {
    soundSystem.playCameraShutter();
    update((s) => ({
      ...s,
      stars: s.stars + 20,
      photoAlbum: [
        ...s.photoAlbum.slice(-11),
        { id: `ph-${Date.now()}`, dataUrl, filter, createdAt: Date.now() },
      ],
      quests: s.quests.map((q) =>
        q.id === 'photo' ? { ...q, progress: Math.min(q.target, q.progress + 1) } : q,
      ),
    }));
    showToast('📸 Đã lưu ảnh vào Album Du Lịch! (+20 ⭐)');
  },

  spinLuckyWheel: (): { label: string } | null => {
    const now = Date.now();
    if (now < state.luckySpinReadyAt) {
      const sec = Math.ceil((state.luckySpinReadyAt - now) / 1000);
      showToast(`🎰 Đợi ${sec}s nữa để quay tiếp!`);
      return null;
    }
    const rewards = [
      { label: '+40 ⭐ Tiền Sao', stars: 40, gems: 0 },
      { label: '+90 ⭐ Tiền Sao', stars: 90, gems: 0 },
      { label: '+2 💎 Đá Quý', stars: 0, gems: 2 },
      { label: '+150 ⭐ Jackpot!', stars: 150, gems: 1 },
    ];
    const pick = rewards[Math.floor(Math.random() * rewards.length)];
    soundSystem.playCatch(pick.gems > 0 ? 'legendary' : 'rare');
    update((s) => ({
      ...s,
      stars: s.stars + pick.stars,
      gems: s.gems + pick.gems,
      luckySpinReadyAt: now + 30_000,
      fireworksTrigger: pick.stars >= 150 ? now : s.fireworksTrigger,
    }));
    showToast(`🎰 Vòng Quay May Mắn: Trúng ${pick.label}!`);
    return { label: pick.label };
  },

  rewardQuizCorrect: () => {
    soundSystem.playCatch('rare');
    update((s) => ({
      ...s,
      stars: s.stars + 60,
      gems: s.gems + 1,
      quizSolvedCount: s.quizSolvedCount + 1,
    }));
    showToast('📜 Chính xác! Ông Đồ thưởng +60 ⭐ & +1 💎!');
  },

  buyOrEquipTitle: (titleId: string) => {
    const spec = TITLE_CATALOG.find((t) => t.id === titleId);
    if (!spec) return;
    if (state.ownedTitles.includes(titleId)) {
      soundSystem.playClick();
      update({ equippedTitle: titleId });
      showToast(`🏷️ Đã gắn danh hiệu: ${spec.label}`);
      return;
    }
    if (state.stars < spec.price) {
      showToast('⭐ Chưa đủ Tiền Sao để mở khóa danh hiệu này!');
      return;
    }
    soundSystem.playCoin();
    update((s) => ({
      ...s,
      stars: s.stars - spec.price,
      ownedTitles: [...s.ownedTitles, titleId],
      equippedTitle: titleId,
    }));
    showToast(`👑 Đã mở khóa & gắn danh hiệu ${spec.label}!`);
  },

  petPetting: () => {
    if (state.equippedPet === 'none') {
      showToast('🐾 Bạn chưa trang bị thú cưng nào!');
      return;
    }
    soundSystem.playCatch('common');
    update((s) => ({
      ...s,
      petAffection: s.petAffection + 1,
      petHeartTrigger: Date.now(),
    }));
    showToast(`❤️ Vuốt ve ${state.petName}! Độ thân thiết: ${state.petAffection}`);
  },

  feedPet: () => {
    if (state.equippedPet === 'none') {
      showToast('🐾 Bạn chưa trang bị thú cưng nào!');
      return;
    }
    if (state.stars < 10) {
      showToast('⭐ Cần 10 ⭐ để mua bánh thưởng cho thú cưng!');
      return;
    }
    soundSystem.playCoin();
    update((s) => ({
      ...s,
      stars: s.stars - 10,
      petAffection: s.petAffection + 2,
      petHeartTrigger: Date.now(),
    }));
    showToast(`🦴 Đã cho ${state.petName} ăn bánh! (+2 thân thiết)`);
  },

  setNearbyDig: (id: string | null) => {
    if (state.nearbyDigId !== id) update({ nearbyDigId: id });
  },

  digNearbySpot: () => {
    const id = state.nearbyDigId;
    if (!id) {
      showToast('⛏️ Hãy ra bờ Sông Hoài đứng gần ụ cát lấp lánh rồi đào!');
      return;
    }
    const spot = state.digSpots.find((d) => d.id === id && d.active);
    if (!spot) return;
    soundSystem.playSplash();
    const earned = 35 + Math.floor(Math.random() * 40);
    const gotGem = Math.random() > 0.55;
    update((s) => ({
      ...s,
      shovelSwingAt: Date.now(),
      nearbyDigId: null,
      stars: s.stars + earned,
      gems: s.gems + (gotGem ? 1 : 0),
      digSpots: s.digSpots.map((d) => (d.id === id ? { ...d, active: false } : d)),
    }));
    showToast(`⛏️ Đào được Tiền Xu Cổ: +${earned} ⭐${gotGem ? ' & +1 💎' : ''}!`);
    window.setTimeout(() => {
      update((s) => ({
        ...s,
        digSpots: s.digSpots.map((d) => (d.id === id ? { ...d, active: true } : d)),
      }));
    }, 15_000);
  },

  toggleBoatRide: () => {
    const next = !state.boatRiding;
    soundSystem.playSplash();
    update({
      boatRiding: next,
      vehicle: next ? 'none' : state.vehicle,
      skateboardActive: false,
    });
    showToast(next ? '🚣 Đã lên Thuyền Gỗ Sông Hoài! Dùng WASD để chèo thuyền!' : '⚓ Đã lên bờ Bến Thuyền.');
  },

  toggleMobileControls: () => {
    soundSystem.playClick();
    update((s) => ({ ...s, mobileControlsEnabled: !s.mobileControlsEnabled }));
  },

  setNearbyShop: (id: string | null) => {
    if (state.nearbyShopId !== id) update({ nearbyShopId: id });
  },

  openNearbyShop: () => {
    if (!state.nearbyShopId) return;
    const shop = SHOP_ZONES.find((s) => s.id === state.nearbyShopId);
    if (!shop) return;
    soundSystem.playClick();
    update({ requestedModal: shop.tab });
    showToast(`${shop.emoji} Chào mừng đến với ${shop.name}!`);
  },

  clearRequestedModal: () => {
    if (state.requestedModal !== null) update({ requestedModal: null });
  },
};

export function usePlayTogetherStore(): PlayTogetherState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export function usePlayTogetherSelector<T>(selector: (s: PlayTogetherState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
  );
}
