import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Fish,
  Gem,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BUG_CATALOG,
  FISH_CATALOG,
  FOOD_CATALOG,
  FURNITURE_CATALOG,
  OUTFIT_CATALOG,
  PET_CATALOG,
  ROD_CATALOG,
  SHOP_ZONES,
  TITLE_CATALOG,
  VEHICLE_CATALOG,
  playTogetherActions,
  usePlayTogetherStore,
} from '../systems/playTogetherStore';
import { soundSystem } from '../systems/soundSystem';
import { MobileControls } from './MobileControls';
import { PhotoModeOverlay } from './PhotoModeOverlay';

const QUIZ_QUESTIONS = [
  {
    q: 'Chùa Cầu Hội An được xây dựng vào khoảng thế kỷ nào?',
    options: ['Thế kỷ 17', 'Thế kỷ 19', 'Thế kỷ 15'],
    answer: 0,
  },
  {
    q: 'Dòng sông thơ mộng chảy qua trung tâm Phố Cổ Hội An tên là gì?',
    options: ['Sông Hương', 'Sông Hoài', 'Sông Hàn'],
    answer: 1,
  },
  {
    q: 'Món nước thảo mộc nổi tiếng có lá sen trang trí ở Hội An tên gì?',
    options: ['Nước Mót', 'Trà Sâm', 'Cà phê Muối'],
    answer: 0,
  },
];

const QUICK_CHATS = ['Xin chào! 👋', 'Đi câu cá không? 🎣', 'Hội An đẹp quá! 🏮', 'Cùng thả hoa đăng nhé! 🪷'];

export const PlayTogetherHud: React.FC = () => {
  const store = usePlayTogetherStore();
  const [activeModal, setActiveModal] = useState<'fish' | 'shop' | 'quests' | 'fun' | null>(null);
  const [photoMode, setPhotoMode] = useState(false);
  const [muted, setMuted] = useState(soundSystem.isMuted());
  const [showQuickChat, setShowQuickChat] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [spinText, setSpinText] = useState<string | null>(null);

  useEffect(() => {
    if (store.requestedModal) {
      setActiveModal(store.requestedModal);
      playTogetherActions.clearRequestedModal();
    }
  }, [store.requestedModal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'f') {
        playTogetherActions.toggleFishing();
      } else if (k === 'b') {
        playTogetherActions.catchNearbyBug();
      } else if (k === 't') {
        playTogetherActions.toggleSkateboard();
      } else if (k === 'p') {
        setPhotoMode((prev) => !prev);
      } else if (k === 'g') {
        playTogetherActions.digNearbySpot();
      } else if (k === 'r') {
        if (store.nearBoatDock || store.boatRiding) playTogetherActions.toggleBoatRide();
      } else if (k === 'e') {
        if (store.nearbyChestId) playTogetherActions.openNearbyChest();
        else if (store.nearbyLanternId) playTogetherActions.collectNearbyLantern();
        else if (store.nearbyShopId) playTogetherActions.openNearbyShop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store.nearbyChestId, store.nearbyLanternId, store.nearbyShopId, store.nearBoatDock, store.boatRiding]);

  const totalBagValue = store.fishBag.reduce((acc, item) => {
    const sp = FISH_CATALOG.find((f) => f.id === item.speciesId);
    return acc + (sp?.stars ?? 0);
  }, 0);

  const totalBugValue = store.bugBag.reduce((acc, item) => {
    const sp = BUG_CATALOG.find((b) => b.id === item.speciesId);
    return acc + (sp?.stars ?? 0);
  }, 0);

  const claimableCount = store.quests.filter((q) => !q.claimed && q.progress >= q.target).length;
  const collectedGoldenCount = store.goldenLanterns.filter((l) => l.collected).length;

  if (photoMode) {
    return <PhotoModeOverlay onClose={() => setPhotoMode(false)} />;
  }

  return (
    <>
      {/* Play Together Toast */}
      {store.toast && (
        <div
          style={{
            position: 'fixed',
            top: 98,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #FACC15',
            color: '#FEF3C7',
            padding: '8px 18px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 700,
            zIndex: 45,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}
        >
          {store.toast}
        </div>
      )}

      {/* Bite Alert Prompt */}
      {store.fishingPhase === 'bite' && (
        <button
          type="button"
          onClick={playTogetherActions.toggleFishing}
          style={{
            position: 'fixed',
            bottom: 125,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(90deg, #EA580C, #EAB308)',
            color: '#fff',
            border: '2px solid #FEF08A',
            padding: '10px 24px',
            borderRadius: 999,
            fontSize: 16,
            fontWeight: 800,
            cursor: 'pointer',
            zIndex: 45,
            boxShadow: '0 0 24px rgba(250, 204, 21, 0.65)',
          }}
        >
          ❗ CÁ CẮN CÂU! BẤM [F] HOẶC VÀO ĐÂY KÉO NGAY!
        </button>
      )}

      {/* Nearby Bug / Chest / Golden Lantern Prompts */}
      {store.nearbyBugUid !== null && store.fishingPhase !== 'bite' && (
        <button
          type="button"
          onClick={playTogetherActions.catchNearbyBug}
          style={promptBtnStyle('linear-gradient(90deg, #059669, #10B981)', '#A7F3D0')}
        >
          🦋 BẤM [B] ĐỂ BẮT CÔN TRÙNG!
        </button>
      )}

      {store.nearbyChestId !== null && store.fishingPhase !== 'bite' && store.nearbyBugUid === null && (
        <button
          type="button"
          onClick={playTogetherActions.openNearbyChest}
          style={promptBtnStyle('linear-gradient(90deg, #D97706, #F59E0B)', '#FEF08A')}
        >
          🧰 BẤM [E] MỞ RƯƠNG KHO BÁU!
        </button>
      )}

      {store.nearbyLanternId !== null && store.fishingPhase !== 'bite' && !store.nearbyChestId && (
        <button
          type="button"
          onClick={playTogetherActions.collectNearbyLantern}
          style={promptBtnStyle('linear-gradient(90deg, #B45309, #EAB308)', '#FDE047')}
        >
          🏮 BẤM [E] NHẶT ĐÈN LỒNG VÀNG ({collectedGoldenCount}/5)!
        </button>
      )}

      {store.nearbyDigId !== null && store.fishingPhase !== 'bite' && !store.nearbyChestId && !store.nearbyLanternId && (
        <button
          type="button"
          onClick={playTogetherActions.digNearbySpot}
          style={promptBtnStyle('linear-gradient(90deg, #92400E, #D97706)', '#FDE68A')}
        >
          ⛏️ BẤM [G] ĐÀO KHO BÁU CỔ!
        </button>
      )}

      {store.nearbyShopId !== null &&
        store.fishingPhase !== 'bite' &&
        !store.nearbyChestId &&
        !store.nearbyLanternId &&
        !store.nearbyDigId && (
          <button
            type="button"
            onClick={playTogetherActions.openNearbyShop}
            style={promptBtnStyle('linear-gradient(90deg, #6D28D9, #9333EA)', '#DDD6FE')}
          >
            {(() => {
              const s = SHOP_ZONES.find((z) => z.id === store.nearbyShopId);
              return s ? `${s.emoji} BẤM [E] VÀO ${s.name.toUpperCase()}!` : '🏪 BẤM [E] VÀO CỬA HÀNG!';
            })()}
          </button>
        )}

      {store.mobileControlsEnabled && <MobileControls />}

      {/* Bottom Right Play Together Dock */}
      <div
        style={{
          position: 'fixed',
          bottom: 52,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 7,
          zIndex: 35,
          maxWidth: 'calc(100vw - 32px)',
        }}
      >
        {/* Row 1: Currencies + Utilities + Emotes */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <div style={currencyBadgeStyle('#FACC15', '#FDE047')}>
            <Star size={14} fill="#FACC15" color="#FACC15" />
            <span>{store.stars.toLocaleString()}</span>
          </div>

          <div style={currencyBadgeStyle('#38BDF8', '#7DD3FC')}>
            <Gem size={14} color="#38BDF8" />
            <span>{store.gems}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !muted;
              soundSystem.setMuted(next);
              setMuted(next);
            }}
            style={pillBtnStyle('#1E293B')}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <button
            type="button"
            onClick={playTogetherActions.toggleRain}
            style={pillBtnStyle(store.rainEnabled ? '#0284C7' : '#1E293B')}
            title="Bật/tắt Mưa rào Hội An"
          >
            {store.rainEnabled ? '🌧️ Mưa' : '☀️ Nắng'}
          </button>

          <button
            type="button"
            onClick={playTogetherActions.toggleMobileControls}
            style={pillBtnStyle(store.mobileControlsEnabled ? '#059669' : '#1E293B')}
            title="Bật/tắt phím cảm ứng Mobile"
          >
            📱 Touch
          </button>

          <button
            type="button"
            onClick={() => setPhotoMode(true)}
            style={pillBtnStyle('#0284C7')}
            title="Chế độ Chụp Ảnh & Tải PNG (P)"
          >
            <Camera size={14} /> Ảnh (P)
          </button>

          <button
            type="button"
            onClick={() => playTogetherActions.triggerEmote('wave')}
            style={pillBtnStyle('#1E293B')}
            title="Vẫy tay chào"
          >
            👋 Vẫy
          </button>
          <button
            type="button"
            onClick={() => playTogetherActions.triggerEmote('dance')}
            style={pillBtnStyle('#1E293B')}
            title="Nhảy vui"
          >
            <Heart size={13} color="#FB7185" /> Nhảy
          </button>

          <button
            type="button"
            onClick={() => setShowQuickChat((v) => !v)}
            style={pillBtnStyle(showQuickChat ? '#0284C7' : '#1E293B')}
            title="Mở Chat Nhanh"
          >
            💬 Chat
          </button>
        </div>

        {/* Row 2: Quick Chat Chips (toggleable) */}
        {showQuickChat && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {QUICK_CHATS.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => {
                  playTogetherActions.sendQuickChat(msg);
                  setShowQuickChat(false);
                }}
                style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  color: '#E2E8F0',
                  border: '1px solid rgba(148,163,184,0.35)',
                  borderRadius: 999,
                  padding: '3px 9px',
                  fontSize: 11,
                  cursor: 'pointer',
                }}
              >
                💬 {msg}
              </button>
            ))}
          </div>
        )}

        {/* Row 3: Main Actions */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={playTogetherActions.toggleFishing}
            style={{
              ...pillBtnStyle(
                store.fishingPhase === 'bite'
                  ? '#EA580C'
                  : store.fishingPhase === 'waiting'
                    ? '#0284C7'
                    : store.nearWater
                      ? '#16A34A'
                      : '#334155',
              ),
              border: store.nearWater ? '1.5px solid #86EFAC' : '1px solid rgba(148,163,184,0.3)',
            }}
          >
            🎣{' '}
            {store.fishingPhase === 'waiting'
              ? 'Chờ cá... (F)'
              : store.fishingPhase === 'bite'
                ? 'Kéo Cần! (F)'
                : 'Câu Cá (F)'}
          </button>

          {store.nearBoatDock && (
            <button
              type="button"
              onClick={() => playTogetherActions.releaseHoaDang(0, -61)}
              style={pillBtnStyle('#E11D48')}
            >
              🪷 Thả Hoa Đăng (-15⭐)
            </button>
          )}

          {(store.nearBoatDock || store.boatRiding) && (
            <button
              type="button"
              onClick={playTogetherActions.toggleBoatRide}
              style={pillBtnStyle(store.boatRiding ? '#0284C7' : '#0F766E')}
            >
              🚣 {store.boatRiding ? 'Lên Bờ (R)' : 'Lái Thuyền (R)'}
            </button>
          )}

          {store.equippedPet !== 'none' && (
            <>
              <button
                type="button"
                onClick={playTogetherActions.petPetting}
                style={pillBtnStyle('#BE185D')}
                title="Vuốt ve thú cưng"
              >
                ❤️ Vuốt Pet
              </button>
              <button
                type="button"
                onClick={playTogetherActions.feedPet}
                style={pillBtnStyle('#9A3412')}
                title="Cho thú cưng ăn bánh (-10⭐)"
              >
                🦴 Cho ăn
              </button>
            </>
          )}

          <button
            type="button"
            onClick={playTogetherActions.catchNearbyBug}
            style={{
              ...pillBtnStyle(store.nearbyBugUid !== null ? '#059669' : '#334155'),
              border: store.nearbyBugUid !== null ? '1.5px solid #A7F3D0' : '1px solid rgba(148,163,184,0.3)',
            }}
          >
            🦋 Bắt Bọ (B)
          </button>

          <button
            type="button"
            onClick={playTogetherActions.toggleSkateboard}
            style={{
              ...pillBtnStyle(store.vehicle !== 'none' ? '#D97706' : '#334155'),
              border: store.vehicle !== 'none' ? '1.5px solid #FDE047' : '1px solid rgba(148,163,184,0.3)',
            }}
          >
            {store.vehicle === 'bicycle' ? '🚲 Xe Đạp' : store.vehicle === 'scooter' ? '🛵 Scooter' : '🛹 Ván Trượt'} (T)
          </button>

          <button
            type="button"
            onClick={playTogetherActions.claimGiftBox}
            style={pillBtnStyle('#DB2777')}
            title="Nhận quà online định kỳ"
          >
            🎁 Quà +50⭐
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'fish' ? null : 'fish')}
            style={pillBtnStyle('#0F766E')}
          >
            <Fish size={15} /> Túi Đồ ({store.fishBag.length + store.bugBag.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'shop' ? null : 'shop')}
            style={pillBtnStyle('#7C3AED')}
          >
            <ShoppingBag size={15} /> Shop & Nhà
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'fun' ? null : 'fun')}
            style={pillBtnStyle('#0369A1')}
          >
            <Utensils size={15} /> Ẩm Thực & Game
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(activeModal === 'quests' ? null : 'quests')}
            style={pillBtnStyle('#B45309')}
          >
            <ClipboardList size={15} /> Nhiệm Vụ
            {claimableCount > 0 && (
              <span
                style={{
                  background: '#EF4444',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '1px 6px',
                  fontSize: 11,
                }}
              >
                {claimableCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Modal 1: Fish & Bug Bag & Collection */}
      {activeModal === 'fish' && (
        <ModalShell title="🐟 Túi Cá, Bọ & Sổ Tay Sông Hoài" onClose={() => setActiveModal(null)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span>Trong túi cá: <strong>{store.fishBag.length} con cá</strong></span>
            <button
              type="button"
              disabled={store.fishBag.length === 0}
              onClick={playTogetherActions.sellAllFish}
              style={actionBtnStyle(store.fishBag.length > 0 ? '#16A34A' : '#475569')}
            >
              Bán hết cá (+{totalBagValue} ⭐)
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 16 }}>
            {FISH_CATALOG.map((f) => {
              const count = store.caughtCounts[f.id] || 0;
              return (
                <div
                  key={f.id}
                  style={{
                    background: '#1E293B',
                    border: `1px solid ${count > 0 ? f.color : '#334155'}`,
                    borderRadius: 10,
                    padding: 10,
                    opacity: count > 0 ? 1 : 0.6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{f.emoji} {f.name}</span>
                    <span style={{ color: '#FACC15' }}>{f.stars} ⭐</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                    Độ hiếm: {f.rarity.toUpperCase()} • Đã câu: {count}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span>🦋 Trong túi bọ: <strong>{store.bugBag.length} con</strong></span>
            <button
              type="button"
              disabled={store.bugBag.length === 0}
              onClick={playTogetherActions.sellAllBugs}
              style={actionBtnStyle(store.bugBag.length > 0 ? '#059669' : '#475569')}
            >
              Bán hết bọ (+{totalBugValue} ⭐)
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {BUG_CATALOG.map((b) => {
              const count = store.bugCounts[b.id] || 0;
              return (
                <div
                  key={b.id}
                  style={{
                    background: '#1E293B',
                    border: `1px solid ${count > 0 ? b.color : '#334155'}`,
                    borderRadius: 10,
                    padding: 10,
                    opacity: count > 0 ? 1 : 0.6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{b.emoji} {b.name}</span>
                    <span style={{ color: '#FACC15' }}>{b.stars} ⭐</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                    Độ hiếm: {b.rarity.toUpperCase()} • Đã bắt: {count}
                  </div>
                </div>
              );
            })}
          </div>
        </ModalShell>
      )}

      {/* Modal 2: Shop, Vehicles, Pet, Rods, Furniture & Outfit */}
      {activeModal === 'shop' && (
        <ModalShell title="🛍️ Cửa Hàng Tổng Hợp & Nhà Riêng 3D" onClose={() => setActiveModal(null)}>
          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🛵 Phương Tiện Di Chuyển 3D</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {VEHICLE_CATALOG.map((v) => {
              const owned = store.ownedVehicles.includes(v.id);
              const equipped = store.vehicle === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => playTogetherActions.selectOrBuyVehicle(v.id)}
                  style={shopCardStyle(equipped)}
                >
                  <div style={{ fontSize: 22 }}>{v.emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: 12, margin: '3px 0' }}>{v.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>Tốc độ x{v.speedMultiplier}</div>
                  <div style={{ fontSize: 11, color: equipped ? '#86EFAC' : '#FACC15', marginTop: 2 }}>
                    {equipped ? 'Đang đi (Cất)' : owned ? 'Sử dụng' : `Mua ${v.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h4 style={{ margin: 0, color: '#FDE047' }}>🐾 Thú Cưng Đồng Hành 3D (Thân thiết: {store.petAffection})</h4>
            {store.equippedPet !== 'none' && (
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={playTogetherActions.petPetting} style={actionBtnStyle('#BE185D')}>
                  ❤️ Vuốt ve
                </button>
                <button type="button" onClick={playTogetherActions.feedPet} style={actionBtnStyle('#B45309')}>
                  🦴 Cho ăn (-10⭐)
                </button>
              </div>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {PET_CATALOG.map((p) => {
              const owned = store.ownedPets.includes(p.id);
              const equipped = store.equippedPet === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipPet(equipped ? 'none' : p.id)}
                  style={shopCardStyle(equipped)}
                >
                  <div style={{ fontSize: 22 }}>{p.emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: 12, margin: '3px 0' }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: equipped ? '#86EFAC' : '#FACC15' }}>
                    {equipped ? 'Đang đi theo (Bỏ)' : owned ? 'Trang bị' : `Mua ${p.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>👑 Danh Hiệu VIP (Hiển thị trên đầu)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 14 }}>
            {TITLE_CATALOG.map((t) => {
              const owned = store.ownedTitles.includes(t.id);
              const equipped = store.equippedTitle === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipTitle(t.id)}
                  style={shopCardStyle(equipped)}
                >
                  <div style={{ fontWeight: 700, fontSize: 12, color: t.color }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: equipped ? '#86EFAC' : '#FACC15', marginTop: 3 }}>
                    {equipped ? 'Đang gắn' : owned ? 'Gắn danh hiệu' : `Mở khóa ${t.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🎣 Cần Câu Cá (Tăng tỉ lệ cá hiếm)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {ROD_CATALOG.map((r) => {
              const owned = store.ownedRods.includes(r.id);
              const equipped = store.equippedRod === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipRod(r.id)}
                  style={shopCardStyle(equipped)}
                >
                  <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 4 }}>🎣 {r.name}</div>
                  <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 4 }}>
                    +{Math.round(r.rareBonus * 100)}% cá hiếm
                  </div>
                  <div style={{ fontSize: 11, color: equipped ? '#86EFAC' : '#FACC15' }}>
                    {equipped ? 'Đang dùng' : owned ? 'Trang bị' : `Mua ${r.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🏡 Nội Thất Sân Nhà Riêng 3D (Đặt ngay đầu phố!)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 14 }}>
            {FURNITURE_CATALOG.map((f) => {
              const owned = store.ownedFurniture.includes(f.id);
              const placed = store.placedFurniture.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrToggleFurniture(f.id)}
                  style={shopCardStyle(placed)}
                >
                  <div style={{ fontWeight: 700, fontSize: 12 }}>{f.emoji} {f.name}</div>
                  <div style={{ fontSize: 11, color: placed ? '#86EFAC' : '#FACC15', marginTop: 4 }}>
                    {placed ? 'Đang bày (Bấm để cất)' : owned ? 'Đặt ra sân 3D' : `Mua ${f.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h4 style={{ margin: 0, color: '#FDE047' }}>👕 Trang Phục Nhân Vật</h4>
            <button
              type="button"
              onClick={playTogetherActions.toggleHat}
              style={{
                background: store.hasHat ? '#B45309' : '#334155',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: 8,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {store.hasHat ? '👒 Đang đội Nón Lá' : '👒 Đội Nón Lá'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {OUTFIT_CATALOG.map((o) => {
              const owned = store.ownedOutfits.includes(o.variant);
              const equipped = store.equippedVariant === o.variant;
              return (
                <button
                  key={o.variant}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipOutfit(o.variant)}
                  style={{
                    background: equipped ? '#1E3A8A' : '#1E293B',
                    border: `1.5px solid ${equipped ? '#60A5FA' : '#475569'}`,
                    color: '#F8FAFC',
                    borderRadius: 10,
                    padding: '9px 12px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{o.name}</span>
                  <span style={{ fontSize: 11, color: equipped ? '#93C5FD' : '#FACC15' }}>
                    {equipped ? 'Đang mặc' : owned ? 'Mặc' : `${o.price} ⭐`}
                  </span>
                </button>
              );
            })}
          </div>
        </ModalShell>
      )}

      {/* Modal 3: Street Food, Lucky Spin, Ong Do Quiz, Photo Album */}
      {activeModal === 'fun' && (
        <ModalShell title="🍜 Ẩm Thực Đường Phố, Vòng Quay & Album" onClose={() => setActiveModal(null)}>
          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🥤 Ẩm Thực Hội An (Cầm 3D + Buff tốc độ +25%)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {FOOD_CATALOG.map((fd) => (
              <button
                key={fd.id}
                type="button"
                onClick={() => playTogetherActions.buyAndEatFood(fd.id)}
                style={shopCardStyle(store.heldFood === fd.id)}
              >
                <div style={{ fontSize: 22 }}>{fd.emoji}</div>
                <div style={{ fontWeight: 700, fontSize: 12, margin: '3px 0' }}>{fd.name}</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Đã ăn: {store.foodCounts[fd.id] || 0}</div>
                <div style={{ fontSize: 11, color: '#FACC15', marginTop: 2 }}>Mua {fd.price} ⭐</div>
              </button>
            ))}
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🎰 Vòng Quay May Mắn & 🎆 Pháo Hoa</h4>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                const res = playTogetherActions.spinLuckyWheel();
                if (res) setSpinText(res.label);
              }}
              style={actionBtnStyle('#DB2777')}
            >
              🎰 Quay Ngay!
            </button>
            <button
              type="button"
              onClick={playTogetherActions.triggerFireworks}
              style={actionBtnStyle('#EA580C')}
            >
              🎆 Bắn Pháo Hoa 3D
            </button>
            {spinText && <span style={{ color: '#86EFAC', fontSize: 12, fontWeight: 700 }}>Vừa trúng: {spinText}</span>}
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>📜 Đố Vui Ông Đồ Hội An (+60 ⭐ & +1 💎)</h4>
          <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 10, padding: 12, marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
              {QUIZ_QUESTIONS[quizIndex].q}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (idx === QUIZ_QUESTIONS[quizIndex].answer) {
                      playTogetherActions.rewardQuizCorrect();
                      setQuizIndex((i) => (i + 1) % QUIZ_QUESTIONS.length);
                    } else {
                      soundSystem.playClick();
                    }
                  }}
                  style={actionBtnStyle('#334155')}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🖼️ Album Ảnh Check-in ({store.photoAlbum.length})</h4>
          {store.photoAlbum.length === 0 ? (
            <div style={{ fontSize: 12, color: '#94A3B8' }}>
              Chưa có ảnh nào. Bấm nút <strong>Ảnh (P)</strong> để chụp & lưu khoảnh khắc Hội An!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {store.photoAlbum.map((ph) => (
                <div key={ph.id} style={{ background: '#1E293B', borderRadius: 8, overflow: 'hidden', border: '1px solid #475569' }}>
                  <img src={ph.dataUrl} alt={ph.filter} style={{ width: '100%', height: 72, objectFit: 'cover', display: 'block' }} />
                  <div style={{ fontSize: 10, padding: '3px 6px', color: '#CBD5E1' }}>{ph.filter}</div>
                </div>
              ))}
            </div>
          )}
        </ModalShell>
      )}

      {/* Modal 4: Daily Quests & Hunt Progress */}
      {activeModal === 'quests' && (
        <ModalShell title="📋 Nhiệm Vụ & Sưu Tập Play Together" onClose={() => setActiveModal(null)}>
          <div style={{ marginBottom: 10, fontSize: 12, color: '#FDE047' }}>
            🏮 Đèn Lồng Vàng đã tìm: <strong>{collectedGoldenCount}/5</strong> • 🧰 Rương kho báu đã mở:{' '}
            <strong>{store.worldChests.filter((c) => c.opened).length}/5</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {store.quests.map((q) => {
              const done = q.progress >= q.target;
              return (
                <div
                  key={q.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: 10,
                    padding: '10px 12px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{q.title}</div>
                    <div style={{ fontSize: 12, color: '#94A3B8' }}>
                      Tiến độ: {q.progress}/{q.target} • Thưởng: {q.rewardStars} ⭐
                    </div>
                  </div>
                  {q.claimed ? (
                    <span style={{ color: '#4ADE80', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={14} /> Đã nhận
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!done}
                      onClick={() => playTogetherActions.claimQuest(q.id)}
                      style={{
                        background: done ? '#EAB308' : '#334155',
                        color: done ? '#0F172A' : '#94A3B8',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: done ? 'pointer' : 'default',
                      }}
                    >
                      <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} />
                      Nhận thưởng
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </ModalShell>
      )}
    </>
  );
};

function currencyBadgeStyle(borderColor: string, textColor: string): React.CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    background: 'rgba(15, 23, 42, 0.9)',
    border: `1.5px solid ${borderColor}`,
    color: textColor,
    padding: '5px 11px',
    borderRadius: 999,
    fontWeight: 800,
    fontSize: 13,
  };
}

function promptBtnStyle(bg: string, borderColor: string): React.CSSProperties {
  return {
    position: 'fixed',
    bottom: 125,
    left: '50%',
    transform: 'translateX(-50%)',
    background: bg,
    color: '#fff',
    border: `2px solid ${borderColor}`,
    padding: '9px 20px',
    borderRadius: 999,
    fontSize: 14,
    fontWeight: 800,
    cursor: 'pointer',
    zIndex: 45,
    boxShadow: '0 0 20px rgba(0,0,0,0.45)',
  };
}

function pillBtnStyle(bg: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: bg,
    color: '#F8FAFC',
    border: '1px solid rgba(255,255,255,0.2)',
    padding: '7px 11px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
  };
}

function shopCardStyle(active: boolean): React.CSSProperties {
  return {
    background: active ? '#14532D' : '#1E293B',
    border: `1.5px solid ${active ? '#4ADE80' : '#475569'}`,
    color: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    cursor: 'pointer',
    textAlign: 'center',
  };
}

function actionBtnStyle(bg: string): React.CSSProperties {
  return {
    background: bg,
    color: '#fff',
    border: 'none',
    padding: '7px 14px',
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 12,
    cursor: 'pointer',
  };
}

const ModalShell: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(2, 6, 23, 0.72)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 60,
      padding: 16,
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        width: 'min(620px, 100%)',
        maxHeight: '85vh',
        overflowY: 'auto',
        background: '#0F172A',
        border: '2px solid #FACC15',
        borderRadius: 16,
        padding: 18,
        color: '#F8FAFC',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <strong style={{ fontSize: 16, color: '#FDE047' }}>{title}</strong>
        <button
          type="button"
          onClick={onClose}
          style={{
            background: '#1E293B',
            border: 'none',
            color: '#F8FAFC',
            width: 30,
            height: 30,
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} />
        </button>
      </div>
      {children}
    </div>
  </div>
);
