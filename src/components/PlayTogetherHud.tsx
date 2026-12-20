import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, ClipboardList, Fish, Heart, ShoppingBag, Sparkles, Star, X } from 'lucide-react';
import {
  BUG_CATALOG,
  FISH_CATALOG,
  OUTFIT_CATALOG,
  PET_CATALOG,
  ROD_CATALOG,
  playTogetherActions,
  usePlayTogetherStore,
} from '../systems/playTogetherStore';

export const PlayTogetherHud: React.FC = () => {
  const store = usePlayTogetherStore();
  const [activeModal, setActiveModal] = useState<'fish' | 'shop' | 'quests' | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'f') {
        playTogetherActions.toggleFishing();
      } else if (k === 'b') {
        playTogetherActions.catchNearbyBug();
      } else if (k === 't') {
        playTogetherActions.toggleSkateboard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totalBagValue = store.fishBag.reduce((acc, item) => {
    const sp = FISH_CATALOG.find((f) => f.id === item.speciesId);
    return acc + (sp?.stars ?? 0);
  }, 0);

  const totalBugValue = store.bugBag.reduce((acc, item) => {
    const sp = BUG_CATALOG.find((b) => b.id === item.speciesId);
    return acc + (sp?.stars ?? 0);
  }, 0);

  const claimableCount = store.quests.filter((q) => !q.claimed && q.progress >= q.target).length;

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
            bottom: 120,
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

      {/* Nearby Bug Prompt */}
      {store.nearbyBugUid !== null && store.fishingPhase !== 'bite' && (
        <button
          type="button"
          onClick={playTogetherActions.catchNearbyBug}
          style={{
            position: 'fixed',
            bottom: 120,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(90deg, #059669, #10B981)',
            color: '#fff',
            border: '2px solid #A7F3D0',
            padding: '9px 20px',
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            zIndex: 45,
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.55)',
          }}
        >
          🦋 BẤM [B] ĐỂ BẮT CÔN TRÙNG!
        </button>
      )}

      {/* Bottom Right Play Together Dock */}
      <div
        style={{
          position: 'fixed',
          bottom: 52,
          right: 16,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
          zIndex: 35,
        }}
      >
        {/* Stars + Emotes Row */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1.5px solid #FACC15',
              color: '#FDE047',
              padding: '6px 12px',
              borderRadius: 999,
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            <Star size={15} fill="#FACC15" color="#FACC15" />
            <span>{store.stars.toLocaleString()}</span>
          </div>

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
            onClick={() => playTogetherActions.triggerEmote('photo')}
            style={pillBtnStyle('#0284C7')}
            title="Chụp ảnh Check-in (+15 ⭐)"
          >
            <Camera size={14} /> Check-in
          </button>
        </div>

        {/* Main Play Together Action Buttons */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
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
              ? 'Đang chờ cá... (F)'
              : store.fishingPhase === 'bite'
                ? 'Kéo Cần! (F)'
                : 'Câu Cá (F)'}
          </button>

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
              ...pillBtnStyle(store.skateboardActive ? '#D97706' : '#334155'),
              border: store.skateboardActive ? '1.5px solid #FDE047' : '1px solid rgba(148,163,184,0.3)',
            }}
          >
            🛹 {store.skateboardActive ? 'Đang Trượt (T)' : 'Ván Trượt (T)'}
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
            <ShoppingBag size={15} /> Shop & Pet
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

      {/* Modal: Fish & Bug Bag & Collection */}
      {activeModal === 'fish' && (
        <ModalShell title="🐟 Túi Cá, Bọ & Sổ Tay Sông Hoài" onClose={() => setActiveModal(null)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span>Trong túi cá: <strong>{store.fishBag.length} con cá</strong></span>
            <button
              type="button"
              disabled={store.fishBag.length === 0}
              onClick={playTogetherActions.sellAllFish}
              style={{
                background: store.fishBag.length > 0 ? '#16A34A' : '#475569',
                color: '#fff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: 8,
                fontWeight: 700,
                cursor: store.fishBag.length > 0 ? 'pointer' : 'default',
              }}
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span>🦋 Trong túi bọ: <strong>{store.bugBag.length} con</strong></span>
            <button
              type="button"
              disabled={store.bugBag.length === 0}
              onClick={playTogetherActions.sellAllBugs}
              style={{
                background: store.bugBag.length > 0 ? '#059669' : '#475569',
                color: '#fff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: 8,
                fontWeight: 700,
                cursor: store.bugBag.length > 0 ? 'pointer' : 'default',
              }}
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

      {/* Modal: Pet & Outfit Shop */}
      {activeModal === 'shop' && (
        <ModalShell title="🛍️ Cửa Hàng Thú Cưng & Trang Phục" onClose={() => setActiveModal(null)}>
          <h4 style={{ margin: '0 0 8px', color: '#FDE047' }}>🐾 Thú Cưng Đồng Hành</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {PET_CATALOG.map((p) => {
              const owned = store.ownedPets.includes(p.id);
              const equipped = store.equippedPet === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipPet(equipped ? 'none' : p.id)}
                  style={{
                    background: equipped ? '#14532D' : '#1E293B',
                    border: `1.5px solid ${equipped ? '#4ADE80' : '#475569'}`,
                    color: '#F8FAFC',
                    borderRadius: 10,
                    padding: 10,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 24 }}>{p.emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: 12, margin: '4px 0' }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: equipped ? '#86EFAC' : '#FACC15' }}>
                    {equipped ? 'Đang đi theo (Bỏ)' : owned ? 'Trang bị' : `Mua ${p.price} ⭐`}
                  </div>
                </button>
              );
            })}
          </div>

          <h4 style={{ margin: '14px 0 8px', color: '#FDE047' }}>🎣 Cần Câu Cá (Tăng tỉ lệ cá hiếm)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {ROD_CATALOG.map((r) => {
              const owned = store.ownedRods.includes(r.id);
              const equipped = store.equippedRod === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => playTogetherActions.buyOrEquipRod(r.id)}
                  style={{
                    background: equipped ? '#14532D' : '#1E293B',
                    border: `1.5px solid ${equipped ? '#4ADE80' : '#475569'}`,
                    color: '#F8FAFC',
                    borderRadius: 10,
                    padding: 10,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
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

      {/* Modal: Daily Quests */}
      {activeModal === 'quests' && (
        <ModalShell title="📋 Nhiệm Vụ Play Together Hàng Ngày" onClose={() => setActiveModal(null)}>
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

function pillBtnStyle(bg: string): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: bg,
    color: '#F8FAFC',
    border: '1px solid rgba(255,255,255,0.2)',
    padding: '7px 12px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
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
        width: 'min(580px, 100%)',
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

