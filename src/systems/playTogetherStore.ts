import { useSyncExternalStore } from 'react';
import type { CharacterVariantId } from '../types/game';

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
  giftReadyAt: number;
  activeEmote: EmoteId;
  fishingPhase: FishingPhase;
  nearWater: boolean;
  lastCatch: FishSpecies | null;
  toast: string | null;
  quests: DailyQuest[];
}

const SAVE_KEY = 'hoi_an_play_together_v2';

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
    const next = !state.skateboardActive;
    chime(next ? [440, 659] : [523, 392]);
    update({ skateboardActive: next });
    showToast(next ? '🛹 Đã bật Ván Trượt (tốc độ +45%)!' : '👟 Đã cất Ván Trượt.');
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
    chime([659, 880, 1174]);

    update((s) => ({
      ...s,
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
