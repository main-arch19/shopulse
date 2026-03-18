import { useState, useEffect, useRef, useCallback } from "react";

const BRAND = {
  name: "ShopPulse",
  tagline: "Track Smarter. Sell Better.",
  year: 2025,
  personality: ["Gamified", "Efficient", "Vibrant", "Trustworthy", "Modern"],
  colors: {
    primary: "#3B82F6",
    primaryDark: "#2563EB",
    primaryLight: "#60A5FA",
    accent: "#F59E0B",
    accentDark: "#D97706",
    accentLight: "#FBBF24",
    success: "#10B981",
    error: "#EF4444",
    warning: "#F97316",
    info: "#6366F1",
    pink: "#EC4899",
    navy: "#0F172A",
    slate900: "#1E293B",
    slate800: "#1E3A5F",
    slate700: "#334155",
    slate600: "#475569",
    slate500: "#64748B",
    slate400: "#94A3B8",
    slate300: "#CBD5E1",
    slate200: "#E2E8F0",
    slate100: "#F1F5F9",
    white: "#FFFFFF",
  },
  gradients: {
    brand: "linear-gradient(135deg, #3B82F6, #6366F1)",
    action: "linear-gradient(135deg, #10B981, #059669)",
    xp: "linear-gradient(90deg, #F59E0B, #EF4444)",
    fire: "linear-gradient(135deg, #F59E0B, #EF4444)",
    purple: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
    chart: "linear-gradient(180deg, #3B82F6, #6366F1)",
  },
  fonts: {
    primary: "Nunito",
    code: "JetBrains Mono",
  },
  categories: [
    { id: "juice", label: "Juice", icon: "🧃", color: "#F59E0B" },
    { id: "smoothie", label: "Smoothie", icon: "🥤", color: "#8B5CF6" },
    { id: "snack", label: "Snacks", icon: "🍿", color: "#EF4444" },
    { id: "bowl", label: "Bowls", icon: "🥗", color: "#10B981" },
    { id: "pastry", label: "Pastry", icon: "🥐", color: "#EC4899" },
    { id: "beverage", label: "Beverage", icon: "☕", color: "#6366F1" },
    { id: "combo", label: "Combos", icon: "🎁", color: "#F97316" },
    { id: "other", label: "Other", icon: "📦", color: "#64748B" },
  ],
};

function hexToRgb(hex) { const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16); return `${r}, ${g}, ${b}`; }
function getLuminance(hex) { let r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255; const adj = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); return 0.2126 * adj(r) + 0.7152 * adj(g) + 0.0722 * adj(b); }
function getContrast(h1, h2) { const l1 = getLuminance(h1), l2 = getLuminance(h2); return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2); }

function Toast({ message, visible }) {
  return (<div style={{ position: "fixed", bottom: 32, left: "50%", transform: `translateX(-50%) translateY(${visible ? 0 : 20}px)`, opacity: visible ? 1 : 0, transition: "all 0.3s", background: BRAND.colors.slate900, color: "#fff", padding: "10px 24px", borderRadius: 10, fontSize: 14, fontFamily: BRAND.fonts.primary, zIndex: 9999, pointerEvents: "none", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>{message}</div>);
}

function ColorSwatch({ name, hex, size = "normal", onCopy }) {
  const isLarge = size === "large";
  const isLight = getLuminance(hex) > 0.5;
  return (
    <div onClick={() => onCopy(hex)} style={{ cursor: "pointer", borderRadius: 14, overflow: "hidden", border: `1px solid ${BRAND.colors.slate700}`, transition: "transform 0.2s, box-shadow 0.2s", flex: isLarge ? "1 1 160px" : "1 1 120px", minWidth: isLarge ? 160 : 100 }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.4)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ height: isLarge ? 110 : 72, background: hex, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 10, color: isLight ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.5)", fontFamily: BRAND.fonts.primary }}>Click to copy</span>
      </div>
      <div style={{ padding: "10px 12px", background: BRAND.colors.slate900 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: BRAND.colors.slate200, fontFamily: BRAND.fonts.primary, marginBottom: 2 }}>{name}</div>
        <div style={{ fontSize: 10, color: BRAND.colors.slate500, fontFamily: "monospace" }}>{hex}</div>
        <div style={{ fontSize: 9, color: BRAND.colors.slate600, fontFamily: "monospace", marginTop: 1 }}>RGB: {hexToRgb(hex)}</div>
      </div>
    </div>
  );
}

function Section({ id, number, title, children }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.1 }); obs.observe(el); return () => obs.disconnect(); }, []);
  return (
    <section ref={ref} id={id} style={{ padding: "72px 24px", maxWidth: 1200, margin: "0 auto", opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(40px)", transition: "opacity 0.8s ease, transform 0.8s ease" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 44 }}>
        <span style={{ fontSize: 13, color: BRAND.colors.primary, fontFamily: BRAND.fonts.primary, fontWeight: 800, letterSpacing: 2 }}>{number}</span>
        <h2 style={{ fontSize: "clamp(26px, 5vw, 40px)", fontFamily: BRAND.fonts.primary, color: BRAND.colors.slate200, fontWeight: 900, margin: 0, lineHeight: 1.1 }}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ComponentPreview({ label, children }) {
  return (
    <div style={{ background: BRAND.colors.slate900, borderRadius: 16, overflow: "hidden", border: `1px solid ${BRAND.colors.slate700}` }}>
      <div style={{ padding: "8px 16px", borderBottom: `1px solid ${BRAND.colors.slate700}`, background: "rgba(255,255,255,0.02)" }}>
        <span style={{ fontSize: 11, color: BRAND.colors.slate500, fontFamily: BRAND.fonts.primary, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
      </div>
      <div style={{ padding: 24, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>{children}</div>
    </div>
  );
}

export default function BrandTemplate() {
  const [toast, setToast] = useState({ message: "", visible: false });
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const copyToClipboard = useCallback((text) => {
    navigator.clipboard.writeText(text).then(() => {
      setToast({ message: `Copied: ${text}`, visible: true });
      setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 2000);
    });
  }, []);

  const sections = [
    { id: "overview", label: "Overview" }, { id: "logo", label: "Logo" },
    { id: "colors", label: "Colors" }, { id: "categories", label: "Categories" },
    { id: "typography", label: "Typography" }, { id: "components", label: "Components" },
    { id: "gamification", label: "Gamification" }, { id: "motion", label: "Motion" },
    { id: "voice", label: "Voice" }, { id: "cheatsheet", label: "Cheat Sheet" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sects = sections.map(s => document.getElementById(s.id)).filter(Boolean);
      for (let i = sects.length - 1; i >= 0; i--) { if (sects[i].getBoundingClientRect().top <= 120) { setActiveSection(sections[i].id); break; } }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); setMobileMenu(false); };

  return (
    <div style={{ background: BRAND.colors.navy, minHeight: "100vh", fontFamily: BRAND.fonts.primary }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: "rgba(15,23,42,0.94)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${BRAND.colors.slate700}`, padding: "0 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏪</div>
            <span style={{ fontFamily: BRAND.fonts.primary, fontSize: 18, fontWeight: 900, color: BRAND.colors.slate200 }}>ShopPulse</span>
            <span style={{ fontFamily: BRAND.fonts.primary, fontSize: 9, color: BRAND.colors.slate500, letterSpacing: 3, textTransform: "uppercase", marginLeft: 6 }}>Brand Guide</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }} className="desktop-nav">
            {sections.map(s => (
              <button key={s.id} onClick={() => scrollTo(s.id)} style={{ background: activeSection === s.id ? "rgba(59,130,246,0.15)" : "transparent", border: "none", color: activeSection === s.id ? BRAND.colors.primary : BRAND.colors.slate500, padding: "6px 12px", borderRadius: 6, fontSize: 11, cursor: "pointer", fontFamily: BRAND.fonts.primary, fontWeight: 600, transition: "all 0.2s" }}>{s.label}</button>
            ))}
          </div>
          <button onClick={() => setMobileMenu(!mobileMenu)} style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 8 }} className="mobile-toggle">
            <div style={{ width: 22, height: 2, background: "#fff", marginBottom: 5, transition: "0.3s", transform: mobileMenu ? "rotate(45deg) translate(4px,4px)" : "" }} />
            <div style={{ width: 22, height: 2, background: "#fff", marginBottom: 5, opacity: mobileMenu ? 0 : 1, transition: "0.3s" }} />
            <div style={{ width: 22, height: 2, background: "#fff", transition: "0.3s", transform: mobileMenu ? "rotate(-45deg) translate(4px,-4px)" : "" }} />
          </button>
        </div>
      </nav>

      {mobileMenu && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.97)", zIndex: 999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
          {sections.map((s, i) => (<button key={s.id} onClick={() => scrollTo(s.id)} style={{ background: "none", border: "none", color: "#fff", fontSize: 22, fontFamily: BRAND.fonts.primary, fontWeight: 800, cursor: "pointer", opacity: 0, animation: `fadeInUp 0.4s ease ${i * 0.05}s forwards` }}>{s.label}</button>))}
        </div>
      )}

      {/* ─── HERO ─── */}
      <section id="overview" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "120px 24px 80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "20%", left: "8%", width: 450, height: 450, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "15%", right: "5%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ fontSize: 12, color: BRAND.colors.primary, fontFamily: BRAND.fonts.primary, letterSpacing: 6, textTransform: "uppercase", marginBottom: 40, fontWeight: 800 }}>Brand Identity Guidelines</div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 16 }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, boxShadow: "0 8px 40px rgba(245,158,11,0.3)" }}>🏪</div>
          </div>
          <div style={{ fontSize: "clamp(48px, 9vw, 88px)", fontFamily: BRAND.fonts.primary, fontWeight: 900, lineHeight: 1, letterSpacing: -2 }}>
            <span style={{ color: BRAND.colors.slate200 }}>Shop</span>
            <span style={{ background: BRAND.gradients.brand, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pulse</span>
          </div>
        </div>

        <p style={{ fontFamily: BRAND.fonts.primary, fontSize: "clamp(16px, 2.5vw, 24px)", color: BRAND.colors.slate400, margin: "24px 0", maxWidth: 460, lineHeight: 1.5, fontWeight: 600 }}>{BRAND.tagline}</p>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 24 }}>
          {BRAND.personality.map((trait, i) => (
            <span key={trait} style={{ padding: "8px 20px", borderRadius: 100, fontSize: 13, border: `1px solid ${BRAND.colors.slate700}`, color: BRAND.colors.slate400, fontFamily: BRAND.fonts.primary, fontWeight: 600, letterSpacing: 1, opacity: 0, animation: `fadeInUp 0.5s ease ${0.6 + i * 0.1}s forwards` }}>{trait}</span>
          ))}
        </div>

        <div style={{ marginTop: 80, animation: "bounce 2s ease-in-out infinite" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={BRAND.colors.slate500} strokeWidth="1.5"><path d="M12 5v14M5 12l7 7 7-7" /></svg>
        </div>
      </section>

      {/* ─── LOGO ─── */}
      <Section id="logo" number="01" title="Logo & Mark">
        <p style={{ color: BRAND.colors.slate400, fontSize: 15, lineHeight: 1.8, maxWidth: 700, marginBottom: 40 }}>
          The ShopPulse logo consists of the 🏪 shop emoji mark in an amber-to-red gradient container alongside the wordmark. "Shop" is set in neutral light text and "Pulse" uses the brand blue gradient. The mark should always appear with the gradient background.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 48 }}>
          {/* On Navy */}
          <div style={{ background: BRAND.colors.navy, borderRadius: 16, padding: 40, textAlign: "center", border: `1px solid ${BRAND.colors.slate700}`, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 8 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏪</div>
              <div style={{ fontSize: 28, fontWeight: 900 }}>
                <span style={{ color: BRAND.colors.slate200 }}>Shop</span>
                <span style={{ background: BRAND.gradients.brand, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pulse</span>
              </div>
            </div>
            <div style={{ position: "absolute", bottom: 12, left: 0, right: 0, textAlign: "center" }}>
              <span style={{ fontSize: 11, color: BRAND.colors.success, background: "rgba(16,185,129,0.1)", padding: "3px 10px", borderRadius: 4 }}>✓ Primary — On Navy</span>
            </div>
          </div>

          {/* On Slate */}
          <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 40, textAlign: "center", border: `1px solid ${BRAND.colors.slate700}`, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 8 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏪</div>
              <div style={{ fontSize: 28, fontWeight: 900 }}>
                <span style={{ color: BRAND.colors.slate200 }}>Shop</span>
                <span style={{ background: BRAND.gradients.brand, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pulse</span>
              </div>
            </div>
            <div style={{ position: "absolute", bottom: 12, left: 0, right: 0, textAlign: "center" }}>
              <span style={{ fontSize: 11, color: BRAND.colors.success, background: "rgba(16,185,129,0.1)", padding: "3px 10px", borderRadius: 4 }}>✓ On Dark Slate</span>
            </div>
          </div>

          {/* On White */}
          <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 40, textAlign: "center", border: `1px solid ${BRAND.colors.slate300}`, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 8 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏪</div>
              <div style={{ fontSize: 28, fontWeight: 900 }}>
                <span style={{ color: BRAND.colors.slate700 }}>Shop</span>
                <span style={{ background: BRAND.gradients.brand, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Pulse</span>
              </div>
            </div>
            <div style={{ position: "absolute", bottom: 12, left: 0, right: 0, textAlign: "center" }}>
              <span style={{ fontSize: 11, color: BRAND.colors.success, background: "rgba(16,185,129,0.08)", padding: "3px 10px", borderRadius: 4 }}>✓ On White</span>
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: 18, color: BRAND.colors.slate200, marginBottom: 20, fontWeight: 800 }}>Logo Don'ts</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
          {[{ label: "Don't stretch", style: { transform: "scaleX(1.5)" } }, { label: "Don't squish", style: { transform: "scaleY(0.6)" } }, { label: "Don't rotate", style: { transform: "rotate(15deg)" } }, { label: "Don't remove gradient", style: {} }].map(item => (
            <div key={item.label} style={{ background: BRAND.colors.slate900, borderRadius: 12, padding: 24, textAlign: "center", border: `1px solid ${BRAND.colors.slate700}`, position: "relative", opacity: 0.6 }}>
              <div style={{ ...item.style, fontSize: 18, fontWeight: 900, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {item.label === "Don't remove gradient" ? <div style={{ width: 28, height: 28, borderRadius: 6, background: BRAND.colors.slate600, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏪</div> : <div style={{ width: 28, height: 28, borderRadius: 6, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏪</div>}
                <span style={{ color: BRAND.colors.slate300 }}>Shop<span style={{ color: BRAND.colors.primary }}>Pulse</span></span>
              </div>
              <div style={{ position: "absolute", top: 8, right: 8, background: BRAND.colors.error, color: "#fff", width: 20, height: 20, borderRadius: "50%", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>✗</div>
              <span style={{ fontSize: 10, color: BRAND.colors.error }}>{item.label}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── COLORS ─── */}
      <Section id="colors" number="02" title="Color System">
        <h3 style={{ fontSize: 15, color: BRAND.colors.primary, marginBottom: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Brand Colors</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginBottom: 36 }}>
          <ColorSwatch name="Primary Blue" hex={BRAND.colors.primary} size="large" onCopy={copyToClipboard} />
          <ColorSwatch name="Primary Dark" hex={BRAND.colors.primaryDark} size="large" onCopy={copyToClipboard} />
          <ColorSwatch name="Primary Light" hex={BRAND.colors.primaryLight} size="large" onCopy={copyToClipboard} />
          <ColorSwatch name="Accent Amber" hex={BRAND.colors.accent} size="large" onCopy={copyToClipboard} />
        </div>

        <h3 style={{ fontSize: 15, color: BRAND.colors.slate400, marginBottom: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Functional Colors</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 36 }}>
          {[["Success", BRAND.colors.success], ["Error", BRAND.colors.error], ["Warning", BRAND.colors.warning], ["Info", BRAND.colors.info], ["Pink", BRAND.colors.pink]].map(([n, h]) => <ColorSwatch key={n} name={n} hex={h} onCopy={copyToClipboard} />)}
        </div>

        <h3 style={{ fontSize: 15, color: BRAND.colors.slate400, marginBottom: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Neutral Scale</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 36 }}>
          {[["Navy", BRAND.colors.navy], ["Slate 900", BRAND.colors.slate900], ["Slate 700", BRAND.colors.slate700], ["Slate 500", BRAND.colors.slate500], ["Slate 400", BRAND.colors.slate400], ["Slate 200", BRAND.colors.slate200], ["White", BRAND.colors.white]].map(([n, h]) => <ColorSwatch key={n} name={n} hex={h} onCopy={copyToClipboard} />)}
        </div>

        <h3 style={{ fontSize: 15, color: BRAND.colors.slate200, marginBottom: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Approved Gradients</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          {Object.entries(BRAND.gradients).map(([name, css]) => (
            <div key={name} onClick={() => copyToClipboard(css)} style={{ cursor: "pointer", borderRadius: 12, overflow: "hidden", border: `1px solid ${BRAND.colors.slate700}` }}>
              <div style={{ height: 72, background: css }} />
              <div style={{ padding: "10px 14px", background: BRAND.colors.slate900 }}>
                <div style={{ fontSize: 13, color: BRAND.colors.slate200, fontWeight: 700, textTransform: "capitalize" }}>{name}</div>
                <div style={{ fontSize: 9, color: BRAND.colors.slate500, fontFamily: "monospace", marginTop: 3 }}>{css.substring(0, 45)}...</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── CATEGORIES ─── */}
      <Section id="categories" number="03" title="Category System">
        <p style={{ color: BRAND.colors.slate400, fontSize: 15, lineHeight: 1.8, maxWidth: 700, marginBottom: 32 }}>
          ShopPulse uses 8 color-coded categories. Each category has a unique emoji, accent color, and tinted backgrounds. These colors are used across tags, filter buttons, chart bars, stat cards, and the revenue breakdown.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
          {BRAND.categories.map(cat => (
            <div key={cat.id} onClick={() => copyToClipboard(cat.color)} style={{ cursor: "pointer", background: `${cat.color}10`, borderRadius: 14, border: `1px solid ${cat.color}25`, padding: 20, transition: "transform 0.2s", position: "relative" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = ""}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{cat.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: cat.color, marginBottom: 4 }}>{cat.label}</div>
              <div style={{ fontSize: 11, color: BRAND.colors.slate500, fontFamily: "monospace" }}>{cat.color}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                <span style={{ background: `${cat.color}20`, color: cat.color, padding: "3px 10px", borderRadius: 100, fontSize: 10, fontWeight: 700 }}>Tag</span>
                <span style={{ background: cat.color, color: "#fff", padding: "3px 10px", borderRadius: 100, fontSize: 10, fontWeight: 700 }}>Active</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── TYPOGRAPHY ─── */}
      <Section id="typography" number="04" title="Typography">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 28, marginBottom: 44 }}>
          <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 32, border: `1px solid ${BRAND.colors.slate700}` }}>
            <div style={{ fontSize: 11, color: BRAND.colors.primary, letterSpacing: 3, textTransform: "uppercase", marginBottom: 16, fontWeight: 800 }}>Primary Font</div>
            <div style={{ fontSize: 44, fontWeight: 900, color: BRAND.colors.slate200, lineHeight: 1 }}>Nunito</div>
            <div style={{ fontSize: 20, color: BRAND.colors.slate400, marginTop: 16, fontWeight: 400, lineHeight: 1.4 }}>Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz</div>
            <div style={{ fontSize: 18, color: BRAND.colors.slate500, marginTop: 10 }}>0 1 2 3 4 5 6 7 8 9</div>
            <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
              {[400, 600, 700, 800, 900].map(w => (<span key={w} style={{ fontSize: 14, fontWeight: w, color: BRAND.colors.slate300 }}>{w}</span>))}
            </div>
          </div>
          <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 32, border: `1px solid ${BRAND.colors.slate700}` }}>
            <div style={{ fontSize: 11, color: BRAND.colors.primary, letterSpacing: 3, textTransform: "uppercase", marginBottom: 16, fontWeight: 800 }}>Code Font</div>
            <div style={{ fontSize: 36, fontFamily: BRAND.fonts.code, fontWeight: 600, color: BRAND.colors.slate200, lineHeight: 1 }}>JetBrains Mono</div>
            <div style={{ fontSize: 16, fontFamily: BRAND.fonts.code, color: BRAND.colors.slate400, marginTop: 16, lineHeight: 1.6 }}>Used for prices, data values, code snippets, and monospace labels</div>
            <div style={{ fontSize: 24, fontFamily: BRAND.fonts.code, fontWeight: 600, color: BRAND.colors.success, marginTop: 12 }}>$1,450.00</div>
          </div>
        </div>

        <h3 style={{ fontSize: 15, color: BRAND.colors.slate200, marginBottom: 16, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Type Scale</h3>
        <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 28, border: `1px solid ${BRAND.colors.slate700}` }}>
          {[{ label: "Display", size: 48, weight: 900 }, { label: "H1", size: 32, weight: 900 }, { label: "H2", size: 24, weight: 800 }, { label: "H3", size: 20, weight: 800 }, { label: "Body", size: 14, weight: 400 }, { label: "Small", size: 12, weight: 600 }, { label: "Micro", size: 11, weight: 700 }].map((t, i, a) => (
            <div key={t.label} style={{ display: "flex", alignItems: "baseline", gap: 16, padding: "10px 0", borderBottom: i < a.length - 1 ? `1px solid ${BRAND.colors.slate700}` : "none", flexWrap: "wrap" }}>
              <span style={{ fontSize: 10, color: BRAND.colors.primary, fontFamily: "monospace", width: 50, flexShrink: 0 }}>{t.label}</span>
              <span style={{ fontSize: Math.min(t.size, 36), fontWeight: t.weight, color: BRAND.colors.slate200, flex: 1 }}>ShopPulse Dashboard</span>
              <span style={{ fontSize: 10, color: BRAND.colors.slate500, fontFamily: "monospace" }}>{t.size}px / {t.weight}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── COMPONENTS ─── */}
      <Section id="components" number="05" title="Component Library">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <ComponentPreview label="Buttons">
            <button style={{ background: BRAND.gradients.brand, color: "#fff", padding: "12px 28px", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 700, fontFamily: BRAND.fonts.primary, cursor: "pointer", boxShadow: "0 4px 20px rgba(59,130,246,0.3)" }}>⚡ Log Sales</button>
            <button style={{ background: BRAND.gradients.action, color: "#fff", padding: "12px 28px", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 700, fontFamily: BRAND.fonts.primary, cursor: "pointer" }}>➕ New Item</button>
            <button style={{ background: BRAND.gradients.purple, color: "#fff", padding: "12px 28px", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 700, fontFamily: BRAND.fonts.primary, cursor: "pointer" }}>🖨️ Print Report</button>
            <button style={{ background: "rgba(255,255,255,0.06)", color: BRAND.colors.slate400, padding: "12px 28px", borderRadius: 10, border: `1px solid rgba(255,255,255,0.08)`, fontSize: 14, fontWeight: 600, fontFamily: BRAND.fonts.primary, cursor: "pointer" }}>Cancel</button>
          </ComponentPreview>

          <ComponentPreview label="Stat Cards">
            {[{ label: "Revenue", value: "$1,280", color: BRAND.colors.primary, icon: "💰" }, { label: "Items Sold", value: "86", color: BRAND.colors.success, icon: "📦" }, { label: "Avg. Daily", value: "$42.50", color: BRAND.colors.accent, icon: "📈" }].map(s => (
              <div key={s.label} style={{ background: `linear-gradient(135deg, ${s.color}15, ${s.color}08)`, borderRadius: 16, border: `1px solid ${s.color}25`, padding: "18px 22px", position: "relative", overflow: "hidden", flex: "1 1 180px", minWidth: 160 }}>
                <div style={{ fontSize: 10, color: BRAND.colors.slate500, textTransform: "uppercase", letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: BRAND.colors.slate200 }}>{s.value}</div>
                <div style={{ position: "absolute", top: 14, right: 14, fontSize: 24, opacity: 0.12 }}>{s.icon}</div>
              </div>
            ))}
          </ComponentPreview>

          <ComponentPreview label="Tags & Badges">
            {BRAND.categories.slice(0, 6).map(c => (<span key={c.id} style={{ background: `${c.color}20`, color: c.color, padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700 }}>{c.icon} {c.label}</span>))}
          </ComponentPreview>

          <ComponentPreview label="Toasts">
            {[{ bg: "rgba(16,185,129,0.12)", border: BRAND.colors.success, icon: "✓", text: "+5 XP — Item added!", color: BRAND.colors.success }, { bg: "rgba(220,38,38,0.12)", border: BRAND.colors.error, icon: "✗", text: "Enter item name", color: BRAND.colors.error }, { bg: "rgba(59,130,246,0.12)", border: BRAND.colors.primary, icon: "ℹ", text: "Entry removed", color: BRAND.colors.primary }].map(t => (
              <div key={t.text} style={{ background: t.bg, border: `1px solid ${t.border}25`, borderRadius: 10, padding: "10px 18px", display: "flex", gap: 10, alignItems: "center", flex: "1 1 200px" }}>
                <span style={{ color: t.color, fontSize: 16, fontWeight: 700 }}>{t.icon}</span>
                <span style={{ color: t.color, fontSize: 13, fontWeight: 600 }}>{t.text}</span>
              </div>
            ))}
          </ComponentPreview>
        </div>
      </Section>

      {/* ─── GAMIFICATION ─── */}
      <Section id="gamification" number="06" title="Gamification System">
        <p style={{ color: BRAND.colors.slate400, fontSize: 15, lineHeight: 1.8, maxWidth: 700, marginBottom: 32 }}>
          ShopPulse rewards users with XP for every action — logging sales, adding items, building streaks. The level system creates engagement and makes daily tracking feel rewarding.
        </p>

        <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 28, border: `1px solid ${BRAND.colors.slate700}`, marginBottom: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.colors.slate200, marginBottom: 20 }}>Level Progression</div>
          {[{ name: "Newcomer", min: 0, emoji: "🌱" }, { name: "Hustler", min: 25, emoji: "💪" }, { name: "Pro Seller", min: 75, emoji: "⭐" }, { name: "Boss Mode", min: 150, emoji: "👑" }, { name: "Legend", min: 300, emoji: "🏆" }, { name: "Untouchable", min: 500, emoji: "🔥" }].map((l, i) => (
            <div key={l.name} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderBottom: i < 5 ? `1px solid ${BRAND.colors.slate700}` : "none" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff" }}>{i + 1}</div>
              <span style={{ fontSize: 20 }}>{l.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.colors.accent }}>{l.name}</div>
                <div style={{ fontSize: 11, color: BRAND.colors.slate500 }}>{l.min} XP required</div>
              </div>
              <div style={{ height: 6, width: 120, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${Math.min((l.min / 500) * 100, 100)}%`, height: "100%", background: BRAND.gradients.xp, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ background: "rgba(16,185,129,0.06)", borderRadius: 14, padding: 22, border: `1px solid rgba(16,185,129,0.15)` }}>
            <div style={{ fontSize: 13, color: BRAND.colors.success, fontWeight: 800, marginBottom: 12 }}>XP Rewards</div>
            {["+5 XP — Add new catalog item", "+2 XP — Per item quantity logged", "+10 XP — First sale of the day (streak)", "+25 XP — Reach a new level"].map(r => (<div key={r} style={{ fontSize: 12, color: BRAND.colors.slate300, padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{r}</div>))}
          </div>
          <div style={{ background: `${BRAND.colors.accent}08`, borderRadius: 14, padding: 22, border: `1px solid ${BRAND.colors.accent}20` }}>
            <div style={{ fontSize: 13, color: BRAND.colors.accent, fontWeight: 800, marginBottom: 12 }}>XP Bar Spec</div>
            {["Height: 8px, rounded 4px", "Track: rgba(255,255,255,0.06)", "Fill: gradient amber #F59E0B → red #EF4444", "Transition: width 0.6s ease", "Shows current/next level threshold"].map(r => (<div key={r} style={{ fontSize: 12, color: BRAND.colors.slate300, padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{r}</div>))}
          </div>
        </div>
      </Section>

      {/* ─── MOTION ─── */}
      <Section id="motion" number="07" title="Motion & Animation">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 18 }}>
          {[{ name: "Entrance", dur: "500ms", css: "cubic-bezier(0, 0, 0.2, 1)", use: "Section reveals, modals" }, { name: "Hover Lift", dur: "200ms", css: "ease", use: "Cards, buttons" }, { name: "Smooth", dur: "300ms", css: "cubic-bezier(0.4, 0, 0.2, 1)", use: "State changes, tabs" }, { name: "Bounce", dur: "2s", css: "ease-in-out infinite", use: "Scroll indicator" }].map(e => {
            const [playing, setPlaying] = useState(false);
            return (
              <div key={e.name} style={{ background: BRAND.colors.slate900, borderRadius: 14, padding: 22, border: `1px solid ${BRAND.colors.slate700}` }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: BRAND.colors.slate200 }}>{e.name}</div>
                <div style={{ fontSize: 11, color: BRAND.colors.slate500, marginTop: 4, marginBottom: 14 }}>{e.use}</div>
                <div style={{ height: 36, position: "relative", background: "rgba(255,255,255,0.04)", borderRadius: 8, overflow: "hidden", marginBottom: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: BRAND.gradients.brand, position: "absolute", top: 4, transition: `left ${e.dur} ${e.css.replace(" infinite", "")}`, left: playing ? "calc(100% - 32px)" : "4px" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: BRAND.colors.slate500, fontFamily: "monospace" }}>{e.dur}</span>
                  <button onClick={() => { setPlaying(false); setTimeout(() => setPlaying(true), 50); }} style={{ fontSize: 10, color: BRAND.colors.primary, background: "rgba(59,130,246,0.1)", border: "none", padding: "4px 12px", borderRadius: 4, cursor: "pointer", fontFamily: BRAND.fonts.primary, fontWeight: 700 }}>▶ Play</button>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ─── VOICE ─── */}
      <Section id="voice" number="08" title="Voice & Tone">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 32 }}>
          <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 28, border: `1px solid ${BRAND.colors.slate700}` }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: BRAND.colors.slate200, marginBottom: 20 }}>Brand Personality</div>
            {[{ left: "Corporate", right: "Friendly", pos: 80 }, { left: "Serious", right: "Playful", pos: 70 }, { left: "Complex", right: "Simple", pos: 85 }, { left: "Passive", right: "Energetic", pos: 75 }].map(s => (
              <div key={s.left} style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 10, color: BRAND.colors.slate500 }}>{s.left}</span>
                  <span style={{ fontSize: 10, color: BRAND.colors.slate500 }}>{s.right}</span>
                </div>
                <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 3, position: "relative" }}>
                  <div style={{ width: 12, height: 12, borderRadius: "50%", background: BRAND.colors.primary, position: "absolute", top: -3.5, left: `${s.pos}%`, transform: "translateX(-50%)", boxShadow: "0 0 12px rgba(59,130,246,0.4)" }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[{ do: "⚡ Log Sales", dont: "Submit Sales Data", ctx: "Actions" }, { do: "+5 XP — Item added!", dont: "Item saved successfully", ctx: "Feedback" }, { do: "Hit \"Log Sales\" to start", dont: "No records found", ctx: "Empty States" }].map(ex => (
              <div key={ex.ctx} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: "rgba(16,185,129,0.06)", borderRadius: 12, padding: 14, border: "1px solid rgba(16,185,129,0.12)" }}>
                  <span style={{ fontSize: 9, color: BRAND.colors.success, fontWeight: 800, letterSpacing: 1 }}>✓ DO — {ex.ctx}</span>
                  <p style={{ fontSize: 13, color: BRAND.colors.slate200, marginTop: 6, lineHeight: 1.4 }}>{ex.do}</p>
                </div>
                <div style={{ background: "rgba(239,68,68,0.06)", borderRadius: 12, padding: 14, border: "1px solid rgba(239,68,68,0.12)" }}>
                  <span style={{ fontSize: 9, color: BRAND.colors.error, fontWeight: 800, letterSpacing: 1 }}>✗ DON'T</span>
                  <p style={{ fontSize: 13, color: BRAND.colors.slate500, marginTop: 6, lineHeight: 1.4, textDecoration: "line-through", textDecorationColor: BRAND.colors.error }}>{ex.dont}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ─── CHEAT SHEET ─── */}
      <Section id="cheatsheet" number="09" title="Quick Reference">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18, marginBottom: 28 }}>
          <div style={{ background: BRAND.colors.slate900, borderRadius: 16, padding: 22, border: `1px solid ${BRAND.colors.slate700}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: BRAND.colors.slate200 }}>CSS Variables</span>
              <button onClick={() => copyToClipboard(`:root {\n  --color-primary: ${BRAND.colors.primary};\n  --color-accent: ${BRAND.colors.accent};\n  --color-success: ${BRAND.colors.success};\n  --color-error: ${BRAND.colors.error};\n  --color-navy: ${BRAND.colors.navy};\n  --color-slate-900: ${BRAND.colors.slate900};\n  --color-slate-700: ${BRAND.colors.slate700};\n  --color-slate-400: ${BRAND.colors.slate400};\n  --color-slate-200: ${BRAND.colors.slate200};\n  --font-primary: '${BRAND.fonts.primary}';\n  --font-code: '${BRAND.fonts.code}';\n}`)} style={{ fontSize: 10, color: BRAND.colors.primary, background: "rgba(59,130,246,0.1)", border: "none", padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontWeight: 700, fontFamily: BRAND.fonts.primary }}>Copy</button>
            </div>
            <pre style={{ fontSize: 10, color: BRAND.colors.slate300, fontFamily: BRAND.fonts.code, lineHeight: 1.7, whiteSpace: "pre-wrap", margin: 0 }}>{`:root {
  --color-primary: ${BRAND.colors.primary};
  --color-accent: ${BRAND.colors.accent};
  --color-success: ${BRAND.colors.success};
  --color-error: ${BRAND.colors.error};
  --color-navy: ${BRAND.colors.navy};
  --color-slate-900: ${BRAND.colors.slate900};
  --color-slate-700: ${BRAND.colors.slate700};
  --color-slate-400: ${BRAND.colors.slate400};
  --color-slate-200: ${BRAND.colors.slate200};
  --font-primary: '${BRAND.fonts.primary}';
  --font-code: '${BRAND.fonts.code}';
}`}</pre>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "rgba(16,185,129,0.06)", borderRadius: 14, padding: 20, border: "1px solid rgba(16,185,129,0.12)" }}>
              <div style={{ fontSize: 13, color: BRAND.colors.success, fontWeight: 800, marginBottom: 12 }}>✓ Always Do</div>
              {["Use gradients for primary action buttons", "Keep dark theme as default", "Use emoji + color for categories", "Round corners 10-16px", "Show XP feedback on every action"].map(r => (<div key={r} style={{ fontSize: 12, color: BRAND.colors.slate300, padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{r}</div>))}
            </div>
            <div style={{ background: "rgba(239,68,68,0.06)", borderRadius: 14, padding: 20, border: "1px solid rgba(239,68,68,0.12)" }}>
              <div style={{ fontSize: 13, color: BRAND.colors.error, fontWeight: 800, marginBottom: 12 }}>✗ Never Do</div>
              {["Use flat single-color buttons", "Use light theme as default", "Mix icon styles (stick to emoji)", "Use sharp corners or square cards", "Skip toast confirmations on actions"].map(r => (<div key={r} style={{ fontSize: 12, color: BRAND.colors.slate300, padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{r}</div>))}
            </div>
          </div>
        </div>
      </Section>

      {/* ─── FOOTER ─── */}
      <footer style={{ padding: "48px 24px", borderTop: `1px solid ${BRAND.colors.slate700}`, textAlign: "center", marginTop: 40 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: BRAND.gradients.fire, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏪</div>
          <span style={{ fontSize: 20, fontWeight: 900 }}><span style={{ color: BRAND.colors.slate200 }}>Shop</span><span style={{ color: BRAND.colors.primary }}>Pulse</span></span>
        </div>
        <div style={{ fontSize: 12, color: BRAND.colors.slate500 }}>Brand Identity Guidelines — © {new Date().getFullYear()} ShopPulse. All rights reserved.</div>
      </footer>

      <Toast message={toast.message} visible={toast.visible} />

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(8px); } }
        * { box-sizing: border-box; margin: 0; }
        html { scroll-behavior: smooth; scroll-padding-top: 80px; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: ${BRAND.colors.navy}; }
        ::-webkit-scrollbar-thumb { background: ${BRAND.colors.slate700}; border-radius: 4px; }
        @media (max-width: 768px) { .desktop-nav { display: none !important; } .mobile-toggle { display: flex !important; } }
        @media (min-width: 769px) { .mobile-toggle { display: none !important; } }
      `}</style>
    </div>
  );
}
