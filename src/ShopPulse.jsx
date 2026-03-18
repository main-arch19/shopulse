import { useState, useEffect, useCallback } from 'react'

const lsGet = (key) => { try { return JSON.parse(localStorage.getItem('sp_' + key)) } catch { return null } }
const lsSet = (key, value) => localStorage.setItem('sp_' + key, JSON.stringify(value))

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: 'juice',    label: 'Juice',    icon: '🧃', color: '#F59E0B' },
  { id: 'smoothie', label: 'Smoothie', icon: '🥤', color: '#8B5CF6' },
  { id: 'snack',    label: 'Snacks',   icon: '🍿', color: '#EF4444' },
  { id: 'bowl',     label: 'Bowls',    icon: '🥗', color: '#10B981' },
  { id: 'pastry',   label: 'Pastry',   icon: '🥐', color: '#EC4899' },
  { id: 'beverage', label: 'Beverage', icon: '☕', color: '#6366F1' },
  { id: 'combo',    label: 'Combos',   icon: '🎁', color: '#F97316' },
  { id: 'other',    label: 'Other',    icon: '📦', color: '#64748B' },
]

const LEVELS = [
  { name: 'Newcomer',    min: 0,   emoji: '🌱' },
  { name: 'Hustler',     min: 25,  emoji: '💪' },
  { name: 'Pro Seller',  min: 75,  emoji: '⭐' },
  { name: 'Boss Mode',   min: 150, emoji: '👑' },
  { name: 'Legend',      min: 300, emoji: '🏆' },
  { name: 'Untouchable', min: 500, emoji: '🔥' },
]

const CARD = {
  background: 'rgba(30,41,59,0.6)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.06)',
}

const GRAD_BRAND  = 'linear-gradient(135deg, #3B82F6, #6366F1)'
const GRAD_ACTION = 'linear-gradient(135deg, #10B981, #059669)'
const GRAD_XP     = 'linear-gradient(90deg, #F59E0B, #EF4444)'
const GRAD_FIRE   = 'linear-gradient(135deg, #F59E0B, #EF4444)'
const GRAD_PURPLE = 'linear-gradient(135deg, #8B5CF6, #7C3AED)'

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function getLevel(xp) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].min) return LEVELS[i]
  }
  return LEVELS[0]
}

function getNextLevel(xp) {
  const cur = getLevel(xp)
  const idx = LEVELS.indexOf(cur)
  return idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null
}

function getLevelProgress(xp) {
  const cur  = getLevel(xp)
  const next = getNextLevel(xp)
  if (!next) return 100
  return Math.round(((xp - cur.min) / (next.min - cur.min)) * 100)
}

function getTodayKey() {
  return 'log-' + new Date().toISOString().slice(0, 10)
}

function formatCurrency(n) {
  return '$' + Number(n || 0).toFixed(2)
}

function getCatById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1]
}

function prevMonth(ym) {
  const [y, m] = ym.split('-').map(Number)
  return m === 1
    ? `${y - 1}-12`
    : `${y}-${String(m - 1).padStart(2, '0')}`
}

function nextMonth(ym) {
  const [y, m] = ym.split('-').map(Number)
  return m === 12
    ? `${y + 1}-01`
    : `${y}-${String(m + 1).padStart(2, '0')}`
}

function formatMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function getDaysInMonth(ym) {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function XPBar({ xp, streak }) {
  const level    = getLevel(xp)
  const next     = getNextLevel(xp)
  const progress = getLevelProgress(xp)
  const levelIdx = LEVELS.indexOf(level) + 1

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
      background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '0 20px', height: 56,
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      {/* Level Badge */}
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        background: GRAD_FIRE, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 900, color: '#fff',
        boxShadow: '0 0 12px rgba(245,158,11,0.4)',
      }}>
        {levelIdx}
      </div>

      {/* Level info + bar */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#F59E0B' }}>
            {level.emoji} {level.name}
          </span>
          <span style={{ fontSize: 11, color: '#64748B' }}>
            {xp} XP{next ? ` / ${next.min}` : ' — MAX'}
          </span>
        </div>
        <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: progress + '%',
            background: GRAD_XP, borderRadius: 4,
            transition: 'width 0.6s ease',
          }} />
        </div>
      </div>

      {/* Streak */}
      <div style={{
        flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5,
        background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: 20, padding: '4px 12px',
      }}>
        <span style={{ fontSize: 14 }}>🔥</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#F59E0B' }}>{streak}</span>
        <span style={{ fontSize: 10, color: '#94A3B8' }}>day streak</span>
      </div>
    </div>
  )
}

function ToastContainer({ toasts }) {
  const typeStyle = {
    success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', color: '#10B981', icon: '✓' },
    error:   { bg: 'rgba(220,38,38,0.12)',  border: 'rgba(220,38,38,0.3)',  color: '#DC2626', icon: '✗' },
    info:    { bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)', color: '#3B82F6', icon: 'ℹ' },
  }
  return (
    <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', pointerEvents: 'none' }}>
      {toasts.map(t => {
        const s = typeStyle[t.type] || typeStyle.success
        return (
          <div key={t.id} style={{
            background: s.bg, border: `1px solid ${s.border}`,
            borderRadius: 12, padding: '10px 20px',
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            animation: 'toastIn 0.3s ease',
          }}>
            <span style={{ color: s.color, fontWeight: 700, fontSize: 15 }}>{s.icon}</span>
            <span style={{ color: s.color, fontWeight: 600, fontSize: 13 }}>{t.message}</span>
          </div>
        )
      })}
    </div>
  )
}

function AddItemModal({ onClose, newItem, setNewItem, onSubmit }) {
  const [focusField, setFocusField] = useState(null)
  const inputStyle = (field) => ({
    width: '100%', padding: '12px 16px',
    background: 'rgba(255,255,255,0.05)',
    border: `1px solid ${focusField === field ? '#3B82F6' : 'rgba(255,255,255,0.08)'}`,
    borderRadius: 10, color: '#E2E8F0', fontSize: 14,
    fontFamily: 'Nunito, sans-serif', outline: 'none',
    boxShadow: focusField === field ? '0 0 0 3px rgba(59,130,246,0.15)' : 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
  })

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ ...CARD, padding: 28, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: GRAD_ACTION, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>➕</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#E2E8F0' }}>New Catalog Item</div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Add a product to your catalog</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Item name */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 6 }}>Item Name</label>
            <input
              autoFocus
              value={newItem.name}
              onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && onSubmit()}
              onFocus={() => setFocusField('name')}
              onBlur={() => setFocusField(null)}
              placeholder="e.g. Mango Delight Juice"
              style={inputStyle('name')}
            />
          </div>

          {/* Category picker */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 8 }}>Category</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {CATEGORIES.map(cat => {
                const active = newItem.category === cat.id
                return (
                  <button key={cat.id}
                    onClick={() => setNewItem(p => ({ ...p, category: cat.id }))}
                    style={{
                      padding: '10px 6px', borderRadius: 10, cursor: 'pointer',
                      background: active ? `${cat.color}25` : 'rgba(255,255,255,0.04)',
                      border: active ? `2px solid ${cat.color}` : '1px solid rgba(255,255,255,0.06)',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                      transition: 'all 0.15s',
                    }}>
                    <span style={{ fontSize: 20 }}>{cat.icon}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: active ? cat.color : '#64748B', fontFamily: 'Nunito, sans-serif' }}>{cat.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Price */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 6 }}>Price ($)</label>
            <input
              type="number" min="0" step="0.01"
              value={newItem.price}
              onChange={e => setNewItem(p => ({ ...p, price: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && onSubmit()}
              onFocus={() => setFocusField('price')}
              onBlur={() => setFocusField(null)}
              placeholder="0.00"
              style={inputStyle('price')}
            />
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#94A3B8', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>
            Cancel
          </button>
          <button onClick={onSubmit} style={{ flex: 2, padding: '12px', background: GRAD_ACTION, border: 'none', borderRadius: 10, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 16px rgba(16,185,129,0.3)' }}>
            ➕ Add to Catalog
          </button>
        </div>
      </div>
    </div>
  )
}

function LogSalesModal({ onClose, catalog, logQtys, setLogQtys, onSubmit }) {
  const grouped = CATEGORIES
    .map(cat => ({ cat, items: catalog.filter(i => i.category === cat.id) }))
    .filter(g => g.items.length > 0)

  const totalItems = Object.values(logQtys).reduce((s, q) => s + q, 0)
  const grandTotal = catalog.reduce((s, item) => s + (item.price * (logQtys[item.id] || 0)), 0)

  const setQty = (id, delta) => {
    setLogQtys(prev => {
      const cur = prev[id] || 0
      const nv  = Math.max(0, cur + delta)
      if (nv === 0) { const n = { ...prev }; delete n[id]; return n }
      return { ...prev, [id]: nv }
    })
  }

  if (catalog.length === 0) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        onClick={e => e.target === e.currentTarget && onClose()}>
        <div style={{ ...CARD, padding: 36, textAlign: 'center', maxWidth: 360 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🗂️</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#E2E8F0', marginBottom: 8 }}>No Items in Catalog</div>
          <div style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>Add items to your catalog first before logging sales.</div>
          <button onClick={onClose} style={{ padding: '12px 28px', background: GRAD_BRAND, border: 'none', borderRadius: 10, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>Go Add Items</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ ...CARD, width: '100%', maxWidth: 600, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ padding: '22px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: GRAD_BRAND, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#E2E8F0' }}>Log Sales</div>
            <div style={{ fontSize: 12, color: '#64748B' }}>Select quantities for each item sold</div>
          </div>
        </div>

        {/* Scrollable list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 24px' }}>
          {grouped.map(({ cat, items }) => (
            <div key={cat.id} style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: cat.color, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{cat.icon}</span> {cat.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {items.map(item => {
                  const qty    = logQtys[item.id] || 0
                  const active = qty > 0
                  return (
                    <div key={item.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', borderRadius: 10,
                      background: active ? `${cat.color}12` : 'rgba(255,255,255,0.03)',
                      border: active ? `1px solid ${cat.color}30` : '1px solid rgba(255,255,255,0.05)',
                      transition: 'all 0.15s',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#E2E8F0' }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: '#64748B' }}>{formatCurrency(item.price)}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {active && (
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#10B981' }}>
                            {formatCurrency(item.price * qty)}
                          </span>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button onClick={() => setQty(item.id, -1)} style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: '#E2E8F0', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>−</button>
                          <span style={{ width: 24, textAlign: 'center', fontSize: 14, fontWeight: 800, color: active ? cat.color : '#94A3B8' }}>{qty}</span>
                          <button onClick={() => setQty(item.id, 1)} style={{ width: 28, height: 28, borderRadius: 7, background: active ? `${cat.color}30` : 'rgba(255,255,255,0.08)', border: active ? `1px solid ${cat.color}50` : '1px solid rgba(255,255,255,0.1)', color: active ? cat.color : '#E2E8F0', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>+</button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Summary + actions */}
        <div style={{ padding: '14px 24px 22px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {totalItems > 0 && (
            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '10px 14px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>{totalItems} item{totalItems !== 1 ? 's' : ''} selected</span>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#10B981' }}>{formatCurrency(grandTotal)}</span>
            </div>
          )}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onClose} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#94A3B8', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>Cancel</button>
            <button onClick={onSubmit} disabled={totalItems === 0} style={{ flex: 2, padding: '12px', background: totalItems > 0 ? GRAD_BRAND : 'rgba(59,130,246,0.2)', border: 'none', borderRadius: 10, color: totalItems > 0 ? '#fff' : '#64748B', fontSize: 14, fontWeight: 700, cursor: totalItems > 0 ? 'pointer' : 'not-allowed', fontFamily: 'Nunito, sans-serif', boxShadow: totalItems > 0 ? '0 4px 16px rgba(59,130,246,0.3)' : 'none' }}>
              ⚡ Log {totalItems > 0 ? `${totalItems} Item${totalItems !== 1 ? 's' : ''}` : 'Sales'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, color, icon, sub }) {
  return (
    <div style={{
      ...CARD,
      padding: '18px 20px',
      background: `linear-gradient(135deg, ${color}15, ${color}08)`,
      border: `1px solid ${color}25`,
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ fontSize: 10, color: '#64748B', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 900, color: '#E2E8F0', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>{sub}</div>}
      <div style={{ position: 'absolute', top: 12, right: 14, fontSize: 28, opacity: 0.12, pointerEvents: 'none' }}>{icon}</div>
    </div>
  )
}

function CategoryTag({ catId }) {
  const cat = getCatById(catId)
  return (
    <span style={{ background: `${cat.color}20`, color: cat.color, padding: '3px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>
      {cat.icon} {cat.label}
    </span>
  )
}

function DashboardTab({ todayLog, catalog, stats, onLogSales, onAddItem, onRemoveEntry, onPrint }) {
  const totalRevenue    = todayLog.reduce((s, e) => s + e.total, 0)
  const totalItems      = todayLog.reduce((s, e) => s + e.qty, 0)
  const uniqueItems     = new Set(todayLog.map(e => e.name)).size
  const transactions    = todayLog.length
  const hasSales        = todayLog.length > 0

  // Category breakdown
  const catBreakdown = {}
  todayLog.forEach(e => {
    if (!catBreakdown[e.category]) catBreakdown[e.category] = { revenue: 0, items: 0 }
    catBreakdown[e.category].revenue += e.total
    catBreakdown[e.category].items   += e.qty
  })
  const catEntries = Object.entries(catBreakdown).sort((a, b) => b[1].revenue - a[1].revenue)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
        <button onClick={onLogSales} style={{ padding: '13px 24px', background: GRAD_BRAND, border: 'none', borderRadius: 12, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 20px rgba(59,130,246,0.35)', display: 'flex', alignItems: 'center', gap: 6 }}>
          ⚡ Log Sales
        </button>
        <button onClick={onAddItem} style={{ padding: '13px 24px', background: GRAD_ACTION, border: 'none', borderRadius: 12, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 16px rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', gap: 6 }}>
          ➕ New Item
        </button>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
        <StatCard label="Revenue" value={formatCurrency(totalRevenue)} color="#3B82F6" icon="💰" />
        <StatCard label="Items Sold" value={totalItems} color="#10B981" icon="📦" />
        <StatCard label="Unique Items" value={uniqueItems} color="#F59E0B" icon="🏷️" />
        <StatCard label="Transactions" value={transactions} color="#8B5CF6" icon="🧾" />
      </div>

      {/* End of Day Print Card */}
      <div style={{
        ...CARD, padding: '22px 24px',
        background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(139,92,246,0.03))',
        border: '1px solid rgba(139,92,246,0.2)',
        display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
      }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: GRAD_PURPLE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🖨️</div>
        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#E2E8F0' }}>End of Day Report</div>
          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {hasSales && ` · ${transactions} transactions · ${formatCurrency(totalRevenue)}`}
          </div>
        </div>
        <button onClick={onPrint} disabled={!hasSales} style={{ padding: '11px 22px', background: hasSales ? GRAD_PURPLE : 'rgba(139,92,246,0.15)', border: 'none', borderRadius: 10, color: hasSales ? '#fff' : '#64748B', fontSize: 13, fontWeight: 700, cursor: hasSales ? 'pointer' : 'not-allowed', fontFamily: 'Nunito, sans-serif', opacity: hasSales ? 1 : 0.5, flexShrink: 0, boxShadow: hasSales ? '0 4px 14px rgba(139,92,246,0.3)' : 'none' }}>
          🖨️ Print Today's Report
        </button>
      </div>

      {/* Category Breakdown */}
      {hasSales && (
        <div style={{ ...CARD, padding: '20px 22px' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#E2E8F0', marginBottom: 16 }}>Category Breakdown</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {catEntries.map(([catId, data]) => {
              const cat = getCatById(catId)
              const pct = totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0
              return (
                <div key={catId}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{cat.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#E2E8F0' }}>{cat.label}</span>
                      <span style={{ fontSize: 11, color: '#64748B' }}>{data.items} items</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#10B981' }}>{formatCurrency(data.revenue)}</span>
                  </div>
                  <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: pct + '%', height: '100%', background: `linear-gradient(90deg, ${cat.color}, ${cat.color}99)`, borderRadius: 3, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Activity Feed */}
      <div style={{ ...CARD, padding: '20px 22px' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: '#E2E8F0', marginBottom: 16 }}>Today's Activity</div>
        {!hasSales ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748B' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📋</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#94A3B8', marginBottom: 4 }}>No sales logged yet</div>
            <div style={{ fontSize: 13 }}>Hit "⚡ Log Sales" to start tracking</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[...todayLog].reverse().map(entry => {
              const cat = getCatById(entry.category)
              return (
                <div key={entry.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: 20, flexShrink: 0 }}>{cat.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#E2E8F0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.name}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{entry.time} · <span style={{ color: cat.color }}>{cat.label}</span></div>
                  </div>
                  <span style={{ background: `${cat.color}20`, color: cat.color, padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700, flexShrink: 0 }}>×{entry.qty}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#10B981', flexShrink: 0 }}>{formatCurrency(entry.total)}</span>
                  <button onClick={() => onRemoveEntry(entry.id)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 16, padding: '2px 4px', flexShrink: 0, lineHeight: 1 }}
                    onMouseEnter={e => e.target.style.color = '#EF4444'}
                    onMouseLeave={e => e.target.style.color = '#475569'}>✕</button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function CatalogTab({ catalog, catalogFilter, setCatalogFilter, onAddItem, onRemoveItem }) {
  const filtered = catalogFilter === 'all' ? catalog : catalog.filter(i => i.category === catalogFilter)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#E2E8F0', margin: 0 }}>Product Catalog</h2>
          <p style={{ fontSize: 13, color: '#64748B', margin: '2px 0 0' }}>{catalog.length} item{catalog.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={onAddItem} style={{ padding: '11px 20px', background: GRAD_ACTION, border: 'none', borderRadius: 10, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 14px rgba(16,185,129,0.3)' }}>
          ➕ Add Item
        </button>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => setCatalogFilter('all')} style={{ padding: '7px 16px', borderRadius: 100, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', border: catalogFilter === 'all' ? '2px solid #3B82F6' : '1px solid rgba(255,255,255,0.08)', background: catalogFilter === 'all' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.04)', color: catalogFilter === 'all' ? '#3B82F6' : '#64748B', transition: 'all 0.15s' }}>
          All ({catalog.length})
        </button>
        {CATEGORIES.map(cat => {
          const count  = catalog.filter(i => i.category === cat.id).length
          if (count === 0) return null
          const active = catalogFilter === cat.id
          return (
            <button key={cat.id} onClick={() => setCatalogFilter(cat.id)} style={{ padding: '7px 14px', borderRadius: 100, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif', border: active ? `2px solid ${cat.color}` : '1px solid rgba(255,255,255,0.08)', background: active ? `${cat.color}20` : 'rgba(255,255,255,0.04)', color: active ? cat.color : '#64748B', transition: 'all 0.15s' }}>
              {cat.icon} {cat.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ ...CARD, padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🗂️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#94A3B8', marginBottom: 6 }}>No items yet</div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>Add items to start logging sales</div>
          <button onClick={onAddItem} style={{ padding: '11px 24px', background: GRAD_ACTION, border: 'none', borderRadius: 10, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>➕ Add First Item</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {filtered.map(item => {
            const cat = getCatById(item.category)
            return (
              <div key={item.id} style={{ ...CARD, padding: '16px 18px', borderLeft: `3px solid ${cat.color}`, position: 'relative', overflow: 'hidden' }}>
                <button onClick={() => onRemoveItem(item.id)} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 15, padding: '2px 5px', lineHeight: 1 }}
                  onMouseEnter={e => e.target.style.color = '#EF4444'}
                  onMouseLeave={e => e.target.style.color = '#475569'}>✕</button>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{cat.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#E2E8F0', marginBottom: 10, paddingRight: 24 }}>{item.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ background: `${cat.color}20`, color: cat.color, padding: '4px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700 }}>{cat.icon} {cat.label}</span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: '#10B981' }}>{formatCurrency(item.price)}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function LogTab({ todayLog, onRemoveEntry, onPrint }) {
  const totalRevenue = todayLog.reduce((s, e) => s + e.total, 0)
  const totalItems   = todayLog.reduce((s, e) => s + e.qty, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#E2E8F0', margin: 0 }}>Daily Log</h2>
          <p style={{ fontSize: 13, color: '#64748B', margin: '2px 0 0' }}>{todayLog.length} entr{todayLog.length !== 1 ? 'ies' : 'y'} today</p>
        </div>
        <button onClick={onPrint} disabled={todayLog.length === 0} style={{ padding: '11px 20px', background: todayLog.length > 0 ? GRAD_PURPLE : 'rgba(139,92,246,0.15)', border: 'none', borderRadius: 10, color: todayLog.length > 0 ? '#fff' : '#64748B', fontSize: 14, fontWeight: 700, cursor: todayLog.length > 0 ? 'pointer' : 'not-allowed', fontFamily: 'Nunito, sans-serif', opacity: todayLog.length > 0 ? 1 : 0.5 }}>
          🖨️ Print Report
        </button>
      </div>

      {todayLog.length === 0 ? (
        <div style={{ ...CARD, padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#94A3B8' }}>No sales logged today</div>
        </div>
      ) : (
        <div style={{ ...CARD, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Nunito, sans-serif' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Time', 'Item', 'Category', 'Qty', 'Unit Price', 'Total', ''].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: h === 'Qty' ? 'center' : h === '' ? 'center' : 'left', fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 1, whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {todayLog.map((entry, i) => (
                  <tr key={entry.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: '#94A3B8', whiteSpace: 'nowrap' }}>{entry.time}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700, color: '#E2E8F0' }}>{entry.name}</td>
                    <td style={{ padding: '11px 14px' }}><CategoryTag catId={entry.category} /></td>
                    <td style={{ padding: '11px 14px', textAlign: 'center', fontSize: 14, fontWeight: 800, color: '#E2E8F0' }}>{entry.qty}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: '#94A3B8' }}>{formatCurrency(entry.price)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 14, fontWeight: 800, color: '#10B981' }}>{formatCurrency(entry.total)}</td>
                    <td style={{ padding: '11px 14px', textAlign: 'center' }}>
                      <button onClick={() => onRemoveEntry(entry.id)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 14, padding: '2px 6px' }}
                        onMouseEnter={e => e.target.style.color = '#EF4444'}
                        onMouseLeave={e => e.target.style.color = '#475569'}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid rgba(255,255,255,0.08)', background: 'rgba(16,185,129,0.05)' }}>
                  <td colSpan={3} style={{ padding: '12px 14px', fontSize: 13, fontWeight: 800, color: '#E2E8F0' }}>Total</td>
                  <td style={{ padding: '12px 14px', textAlign: 'center', fontSize: 14, fontWeight: 800, color: '#E2E8F0' }}>{totalItems}</td>
                  <td style={{ padding: '12px 14px' }} />
                  <td style={{ padding: '12px 14px', fontSize: 16, fontWeight: 900, color: '#10B981' }}>{formatCurrency(totalRevenue)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function BarChart({ days, maxHeight = 160 }) {
  const today      = new Date().toISOString().slice(0, 10)
  const [hovered, setHovered] = useState(null)
  const values     = Object.values(days).map(d => d.revenue)
  const maxRevenue = Math.max(...values, 0.01)

  if (Object.keys(days).length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748B' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
        <div style={{ fontSize: 14, color: '#94A3B8' }}>No revenue data for this month</div>
      </div>
    )
  }

  const sortedDays = Object.entries(days).sort(([a], [b]) => a.localeCompare(b))

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: maxHeight + 48, overflowX: 'auto', paddingBottom: 4 }}>
        {sortedDays.map(([dateKey, data]) => {
          const isToday  = dateKey === today
          const barH     = Math.max(4, Math.round((data.revenue / maxRevenue) * maxHeight))
          const dayNum   = parseInt(dateKey.split('-')[2])
          return (
            <div key={dateKey} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 28, flex: '1 1 auto', maxWidth: 48, position: 'relative' }}
              onMouseEnter={() => setHovered(dateKey)}
              onMouseLeave={() => setHovered(null)}>
              {/* Tooltip */}
              {hovered === dateKey && (
                <div style={{ position: 'absolute', bottom: maxHeight + 24, left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '5px 10px', fontSize: 11, fontWeight: 700, color: '#E2E8F0', whiteSpace: 'nowrap', zIndex: 10, pointerEvents: 'none' }}>
                  {formatCurrency(data.revenue)}
                </div>
              )}
              {/* Today dot */}
              {isToday && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#F59E0B', flexShrink: 0 }} />}
              {!isToday && <div style={{ width: 6, height: 6, flexShrink: 0 }} />}
              {/* Bar */}
              <div style={{ width: '100%', height: barH, borderRadius: '4px 4px 0 0', background: isToday ? GRAD_FIRE : GRAD_BRAND, transition: 'opacity 0.15s', opacity: hovered && hovered !== dateKey ? 0.5 : 1 }} />
              {/* Day label */}
              <div style={{ fontSize: 9, color: isToday ? '#F59E0B' : '#64748B', fontWeight: isToday ? 800 : 400 }}>{dayNum}</div>
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 12, height: 8, borderRadius: 2, background: GRAD_BRAND }} />
          <span style={{ fontSize: 11, color: '#64748B' }}>Revenue</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 12, height: 8, borderRadius: 2, background: GRAD_FIRE }} />
          <span style={{ fontSize: 11, color: '#64748B' }}>Today</span>
        </div>
      </div>
    </div>
  )
}

function RevenueTab({ monthlyData, currentMonth, setCurrentMonth }) {
  const today      = new Date().toISOString().slice(0, 10)
  const todayMonth = today.slice(0, 7)
  const monthData  = monthlyData[currentMonth]?.days || {}
  const dayEntries = Object.entries(monthData).sort(([a], [b]) => b.localeCompare(a))

  // Monthly aggregates
  const monthRevenue  = Object.values(monthData).reduce((s, d) => s + d.revenue, 0)
  const monthItems    = Object.values(monthData).reduce((s, d) => s + d.items, 0)
  const monthTxns     = Object.values(monthData).reduce((s, d) => s + (d.transactions || 0), 0)
  const activeDays    = Object.keys(monthData).length
  const avgDaily      = activeDays > 0 ? monthRevenue / activeDays : 0
  const bestDayEntry  = dayEntries.reduce((best, [k, v]) => (!best || v.revenue > best[1].revenue ? [k, v] : best), null)

  // vs last month
  const lastM         = prevMonth(currentMonth)
  const lastMonthRev  = Object.values(monthlyData[lastM]?.days || {}).reduce((s, d) => s + d.revenue, 0)
  const revChange     = lastMonthRev > 0 ? ((monthRevenue - lastMonthRev) / lastMonthRev) * 100 : null

  // Category performance for current month
  const catPerf = {}
  Object.values(monthData).forEach(day => {
    Object.entries(day.categories || {}).forEach(([catId, data]) => {
      if (!catPerf[catId]) catPerf[catId] = { revenue: 0, items: 0 }
      catPerf[catId].revenue += data.revenue
      catPerf[catId].items   += data.items
    })
  })
  const catPerfEntries = Object.entries(catPerf).sort((a, b) => b[1].revenue - a[1].revenue)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Month selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontSize: 20, fontWeight: 900, color: '#E2E8F0', margin: 0 }}>💹 Revenue Tracker</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => setCurrentMonth(prevMonth(currentMonth))} style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#E2E8F0', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
          <span style={{ fontSize: 15, fontWeight: 800, color: '#E2E8F0', minWidth: 150, textAlign: 'center' }}>{formatMonthLabel(currentMonth)}</span>
          <button onClick={() => setCurrentMonth(nextMonth(currentMonth))} disabled={currentMonth >= todayMonth} style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: currentMonth >= todayMonth ? '#334155' : '#E2E8F0', cursor: currentMonth >= todayMonth ? 'not-allowed' : 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</button>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
        <StatCard
          label="Monthly Revenue" value={formatCurrency(monthRevenue)} color="#10B981" icon="💰"
          sub={revChange !== null ? `${revChange >= 0 ? '▲' : '▼'} ${Math.abs(revChange).toFixed(1)}% vs last month` : undefined}
        />
        <StatCard label="Items Sold" value={monthItems} color="#3B82F6" icon="📦" sub={`${monthTxns} transactions`} />
        <StatCard label="Avg. Daily" value={formatCurrency(avgDaily)} color="#F59E0B" icon="📈" sub={`${activeDays} active day${activeDays !== 1 ? 's' : ''}`} />
        <StatCard
          label="Best Day" value={bestDayEntry ? formatCurrency(bestDayEntry[1].revenue) : '$0.00'} color="#8B5CF6" icon="🏆"
          sub={bestDayEntry ? new Date(bestDayEntry[0] + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No data'}
        />
      </div>

      {/* Bar Chart */}
      <div style={{ ...CARD, padding: '20px 22px' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: '#E2E8F0', marginBottom: 16 }}>Daily Revenue — {formatMonthLabel(currentMonth)}</div>
        <BarChart days={monthData} />
      </div>

      {/* Category Performance */}
      {catPerfEntries.length > 0 && (
        <div style={{ ...CARD, padding: '20px 22px' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#E2E8F0', marginBottom: 16 }}>Category Performance</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {catPerfEntries.map(([catId, data]) => {
              const cat = getCatById(catId)
              const pct = monthRevenue > 0 ? (data.revenue / monthRevenue) * 100 : 0
              return (
                <div key={catId} style={{ background: `${cat.color}10`, border: `1px solid ${cat.color}20`, borderRadius: 12, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>{cat.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: cat.color }}>{cat.label}</div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>{data.items} items</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#E2E8F0', marginBottom: 8 }}>{formatCurrency(data.revenue)}</div>
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden', marginBottom: 4 }}>
                    <div style={{ width: pct + '%', height: '100%', background: `linear-gradient(90deg, ${cat.color}, ${cat.color}80)`, borderRadius: 2 }} />
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{pct.toFixed(1)}% of total</div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Day-by-day table */}
      <div style={{ ...CARD, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px 0', fontSize: 14, fontWeight: 800, color: '#E2E8F0' }}>Day-by-Day Breakdown</div>
        {dayEntries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748B' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
            <div style={{ fontSize: 14, color: '#94A3B8' }}>No data for {formatMonthLabel(currentMonth)}</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Nunito, sans-serif' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Date', 'Revenue', 'Items', 'Txns', 'Avg/Item'].map(h => (
                    <th key={h} style={{ padding: '12px 14px', textAlign: h === 'Date' ? 'left' : 'right', fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: 1 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dayEntries.map(([dateKey, data]) => {
                  const isToday = dateKey === today
                  const d       = new Date(dateKey + 'T12:00:00')
                  const avgItem = data.items > 0 ? data.revenue / data.items : 0
                  return (
                    <tr key={dateKey} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: isToday ? 'rgba(245,158,11,0.06)' : 'transparent' }}>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#E2E8F0' }}>
                              {d.toLocaleDateString('en-US', { weekday: 'short' })} · {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                          </div>
                          {isToday && <span style={{ background: 'rgba(245,158,11,0.2)', color: '#F59E0B', fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 4, letterSpacing: 1 }}>TODAY</span>}
                        </div>
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 14, fontWeight: 800, color: '#10B981' }}>{formatCurrency(data.revenue)}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 13, color: '#94A3B8' }}>{data.items}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 13, color: '#94A3B8' }}>{data.transactions || 0}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontSize: 13, color: '#94A3B8' }}>{formatCurrency(avgItem)}</td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: '2px solid rgba(255,255,255,0.08)', background: 'rgba(16,185,129,0.05)' }}>
                  <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 800, color: '#E2E8F0' }}>Month Total</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontSize: 15, fontWeight: 900, color: '#10B981' }}>{formatCurrency(monthRevenue)}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: '#E2E8F0' }}>{monthItems}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontSize: 14, fontWeight: 700, color: '#E2E8F0' }}>{monthTxns}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function ShopPulse() {
  const [dataLoading,   setDataLoading]   = useState(true)
  const [activeTab,     setActiveTab]     = useState('dashboard')
  const [catalog,       setCatalog]       = useState([])
  const [todayLog,      setTodayLog]      = useState([])
  const [stats,         setStats]         = useState({ xp: 0, streak: 0 })
  const [monthlyData,   setMonthlyData]   = useState({})
  const [toasts,        setToasts]        = useState([])
  const [showAddItem,   setShowAddItem]   = useState(false)
  const [showLogSales,  setShowLogSales]  = useState(false)
  const [logQtys,       setLogQtys]       = useState({})
  const [newItem,       setNewItem]       = useState({ name: '', category: 'juice', price: '' })
  const [catalogFilter, setCatalogFilter] = useState('all')
  const [currentMonth,  setCurrentMonth]  = useState(() => new Date().toISOString().slice(0, 7))

  // ─── Toast helper ───────────────────────────────────────────────────────────

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500)
  }, [])

  // ─── Load data on mount ─────────────────────────────────────────────────────

  useEffect(() => {
    setCatalog(lsGet('catalog') || [])
    setStats(lsGet('stats') || { xp: 0, streak: 0 })
    setTodayLog(lsGet(getTodayKey()) || [])
    setMonthlyData(lsGet('monthly') || {})
    setDataLoading(false)
  }, [])

  // ─── Data functions ─────────────────────────────────────────────────────────

  function syncMonthly(logEntries, existingMonthly) {
    const today = new Date().toISOString().slice(0, 10)
    const month = today.slice(0, 7)
    const categories = {}
    let revenue = 0, items = 0
    for (const entry of logEntries) {
      revenue += entry.total
      items   += entry.qty
      if (!categories[entry.category]) categories[entry.category] = { revenue: 0, items: 0 }
      categories[entry.category].revenue += entry.total
      categories[entry.category].items   += entry.qty
    }
    const updated = {
      ...existingMonthly,
      [month]: {
        days: {
          ...(existingMonthly[month]?.days || {}),
          [today]: {
            revenue, items,
            transactions: logEntries.length,
            categories,
            entries: logEntries,
          },
        },
      },
    }
    setMonthlyData(updated)
    lsSet('monthly', updated)
    return updated
  }

  // ─── Action handlers ────────────────────────────────────────────────────────

  function handleAddItem() {
    if (!newItem.name.trim()) return showToast('Enter an item name', 'error')
    if (!newItem.price || isNaN(Number(newItem.price)) || Number(newItem.price) <= 0)
      return showToast('Enter a valid price', 'error')

    const item = {
      id:       Date.now().toString(),
      name:     newItem.name.trim(),
      category: newItem.category,
      price:    Number(Number(newItem.price).toFixed(2)),
    }
    const updatedCatalog = [...catalog, item]
    const newStats       = { ...stats, xp: stats.xp + 5 }
    setCatalog(updatedCatalog)
    setStats(newStats)
    lsSet('catalog', updatedCatalog)
    lsSet('stats', newStats)
    setNewItem({ name: '', category: 'juice', price: '' })
    setShowAddItem(false)
    showToast('+5 XP — Item added to catalog!')
  }

  function handleLogSales() {
    const entries = Object.entries(logQtys)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, qty]) => {
        const item = catalog.find(c => c.id === itemId)
        if (!item) return null
        return {
          id:       Date.now().toString() + itemId + Math.random().toString(36).slice(2),
          name:     item.name,
          category: item.category,
          qty,
          price:    item.price,
          total:    Number((item.price * qty).toFixed(2)),
          time:     new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      })
      .filter(Boolean)

    if (!entries.length) return showToast('Select at least one item', 'error')

    const totalQty = entries.reduce((s, e) => s + e.qty, 0)
    const newLog   = [...todayLog, ...entries]
    const newStats = { ...stats, xp: stats.xp + totalQty * 2 }

    setTodayLog(newLog)
    setStats(newStats)
    lsSet(getTodayKey(), newLog)
    lsSet('stats', newStats)
    syncMonthly(newLog, monthlyData)
    setLogQtys({})
    setShowLogSales(false)
    showToast(`+${totalQty * 2} XP — ${totalQty} item${totalQty !== 1 ? 's' : ''} logged!`)
  }

  function handleRemoveEntry(id) {
    const newLog = todayLog.filter(e => e.id !== id)
    setTodayLog(newLog)
    lsSet(getTodayKey(), newLog)
    syncMonthly(newLog, monthlyData)
    showToast('Entry removed', 'info')
  }

  function handleRemoveItem(id) {
    const updated = catalog.filter(i => i.id !== id)
    setCatalog(updated)
    lsSet('catalog', updated)
    showToast('Item removed', 'info')
  }

  function handlePrintReport() {
    const today        = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    const generated    = new Date().toLocaleTimeString()
    const totalRevenue = todayLog.reduce((s, e) => s + e.total, 0)
    const totalItems   = todayLog.reduce((s, e) => s + e.qty, 0)

    const catBreakdown = {}
    todayLog.forEach(e => {
      if (!catBreakdown[e.category]) catBreakdown[e.category] = { revenue: 0, items: 0 }
      catBreakdown[e.category].revenue += e.total
      catBreakdown[e.category].items   += e.qty
    })

    const w = window.open('', '_blank')
    if (!w) { showToast('Allow popups to print', 'error'); return }
    w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>ShopPulse — Daily Report</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Georgia, serif; padding: 40px; color: #1a1a1a; max-width: 820px; margin: 0 auto; }
    h1 { font-size: 28px; margin: 0 0 4px; }
    .subtitle { color: #666; font-size: 13px; margin-bottom: 32px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 32px; }
    .stat-box { border: 1px solid #e0e0e0; border-radius: 8px; padding: 14px 16px; text-align: center; }
    .stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #888; font-family: Arial, sans-serif; }
    .stat-value { font-size: 22px; font-weight: bold; margin-top: 5px; }
    h2 { font-size: 16px; margin: 28px 0 10px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f5f5f5; text-align: left; padding: 9px 11px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #ddd; font-family: Arial, sans-serif; }
    td { padding: 8px 11px; border-bottom: 1px solid #eee; font-size: 13px; }
    .right { text-align: right; }
    .total-row td { font-weight: bold; background: #f9f9f9; border-top: 2px solid #ccc; }
    .brand { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
    .brand-logo { font-size: 28px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="brand">
    <span class="brand-logo">🏪</span>
    <h1>ShopPulse — Daily Sales Report</h1>
  </div>
  <div class="subtitle">${today} &nbsp;·&nbsp; Generated at ${generated}</div>

  <div class="stats-grid">
    <div class="stat-box"><div class="stat-label">Total Revenue</div><div class="stat-value">${formatCurrency(totalRevenue)}</div></div>
    <div class="stat-box"><div class="stat-label">Items Sold</div><div class="stat-value">${totalItems}</div></div>
    <div class="stat-box"><div class="stat-label">Transactions</div><div class="stat-value">${todayLog.length}</div></div>
    <div class="stat-box"><div class="stat-label">Avg / Sale</div><div class="stat-value">${todayLog.length ? formatCurrency(totalRevenue / todayLog.length) : '$0.00'}</div></div>
  </div>

  <h2>Category Breakdown</h2>
  <table>
    <thead><tr><th>Category</th><th class="right">Items</th><th class="right">Revenue</th></tr></thead>
    <tbody>
      ${Object.entries(catBreakdown).map(([id, d]) => {
        const cat = getCatById(id)
        return `<tr><td>${cat.icon} ${cat.label}</td><td class="right">${d.items}</td><td class="right">${formatCurrency(d.revenue)}</td></tr>`
      }).join('')}
    </tbody>
  </table>

  <h2>Transaction Log</h2>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Time</th><th>Item</th><th>Category</th>
        <th class="right">Qty</th><th class="right">Unit Price</th><th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${todayLog.map((e, i) => `
        <tr>
          <td>${i + 1}</td><td>${e.time}</td><td>${e.name}</td>
          <td>${getCatById(e.category).label}</td>
          <td class="right">${e.qty}</td>
          <td class="right">${formatCurrency(e.price)}</td>
          <td class="right">${formatCurrency(e.total)}</td>
        </tr>
      `).join('')}
      <tr class="total-row">
        <td colspan="6">Grand Total</td>
        <td class="right">${formatCurrency(totalRevenue)}</td>
      </tr>
    </tbody>
  </table>

  <p style="margin-top:32px;font-size:11px;color:#999;text-align:center;">— End of Daily Report — ShopPulse</p>
</body>
</html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  const TABS = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'catalog',   label: '📋 Catalog' },
    { id: 'log',       label: '📝 Log' },
    { id: 'revenue',   label: '💹 Revenue' },
  ]

  return (
    <div style={{ background: '#0F172A', minHeight: '100vh', fontFamily: 'Nunito, sans-serif', color: '#E2E8F0' }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #475569; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        @keyframes toastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
      `}</style>

      {/* XP Bar */}
      <XPBar xp={stats.xp} streak={stats.streak} />

      {/* Main nav */}
      <nav style={{
        position: 'sticky', top: 56, zIndex: 100,
        background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 16px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 58 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: GRAD_FIRE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: '0 4px 12px rgba(245,158,11,0.3)', flexShrink: 0 }}>🏪</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: '#E2E8F0', lineHeight: 1.1 }}>
                Shop<span style={{ background: GRAD_BRAND, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Pulse</span>
              </span>
              <span style={{ fontSize: 8, color: '#475569', letterSpacing: 3, textTransform: 'uppercase' }}>Daily Tracker</span>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontFamily: 'Nunito, sans-serif', fontSize: 13, fontWeight: 700,
                background: activeTab === tab.id ? 'rgba(59,130,246,0.15)' : 'transparent',
                color: activeTab === tab.id ? '#3B82F6' : '#64748B',
                transition: 'all 0.2s',
              }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Spacer */}
          <div style={{ width: 10 }} />
        </div>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px 48px' }}>
        {dataLoading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#64748B' }}>
            <div style={{ fontSize: 40, marginBottom: 12, animation: 'pulse 1.5s ease-in-out infinite' }}>🧃</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Loading your data...</div>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardTab
                todayLog={todayLog}
                catalog={catalog}
                stats={stats}
                onLogSales={() => setShowLogSales(true)}
                onAddItem={() => setShowAddItem(true)}
                onRemoveEntry={handleRemoveEntry}
                onPrint={handlePrintReport}
              />
            )}
            {activeTab === 'catalog' && (
              <CatalogTab
                catalog={catalog}
                catalogFilter={catalogFilter}
                setCatalogFilter={setCatalogFilter}
                onAddItem={() => setShowAddItem(true)}
                onRemoveItem={handleRemoveItem}
              />
            )}
            {activeTab === 'log' && (
              <LogTab
                todayLog={todayLog}
                onRemoveEntry={handleRemoveEntry}
                onPrint={handlePrintReport}
              />
            )}
            {activeTab === 'revenue' && (
              <RevenueTab
                monthlyData={monthlyData}
                currentMonth={currentMonth}
                setCurrentMonth={setCurrentMonth}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {showAddItem && (
        <AddItemModal
          onClose={() => { setShowAddItem(false); setNewItem({ name: '', category: 'juice', price: '' }) }}
          newItem={newItem}
          setNewItem={setNewItem}
          onSubmit={handleAddItem}
        />
      )}
      {showLogSales && (
        <LogSalesModal
          onClose={() => { setShowLogSales(false); setLogQtys({}) }}
          catalog={catalog}
          logQtys={logQtys}
          setLogQtys={setLogQtys}
          onSubmit={handleLogSales}
        />
      )}

      <ToastContainer toasts={toasts} />
    </div>
  )
}
