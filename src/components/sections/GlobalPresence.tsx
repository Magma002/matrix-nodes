'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function GlobalPresence() {
  const { currentTheme } = useTheme();

  const locations = [
    { flag: "🇩🇪", city: "Frankfurt", region: "Germany" },
    { flag: "🇺🇸", city: "Chicago, IL", region: "US Central" },
    { flag: "🇺🇸", city: "Dallas, TX", region: "US South" },
    { flag: "🇺🇸", city: "Seattle, WA", region: "US West" }
  ];

  return (
    <section className="section" style={{ background: "linear-gradient(180deg,#05070b,#060c08,#05070b)" }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "60px", alignItems: "center" }}>
          {/* Left: Map */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ 
              position: "relative",
              width: "480px",
              height: "480px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <img 
                src="/images/map.jpg" 
                alt="Global Network Map"
                style={{
                  width: "100%",
                  height: "auto",
                  maxWidth: "400px",
                  filter: `drop-shadow(0 0 40px var(--theme-glow, rgba(34,197,94,0.4))) brightness(1.1) contrast(1.2)`,
                  opacity: 0.9
                }}
              />
              {/* Glow effect overlay */}
              <div style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at center, var(--theme-glow, rgba(34,197,94,0.1)) 0%, transparent 70%)`,
                pointerEvents: "none"
              }} />
            </div>
          </div>

          {/* Right: Content */}
          <div>
            <div 
              className="badge" 
              style={{ 
                background: `color-mix(in srgb, var(--theme-primary, #22c55e) 10%, transparent)`,
                color: "var(--theme-primary, #22c55e)",
                border: "1px solid color-mix(in srgb, var(--theme-primary, #22c55e) 25%, transparent)"
              }}
            >
              Global Network
            </div>
            <h2 className="orbitron" style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 700, marginBottom: 10 }}>
              Global Presence, <span className="green green-underline">Local Performance</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 32 }}>
              Our worldwide network ensures your servers run close to your users for optimal performance and minimal latency.
            </p>

            <div className="loc-cols" style={{ display: "flex", gap: "48px", flexWrap: "wrap" }}>
              <div>
                <div style={{ color: "var(--theme-primary, #22c55e)", fontWeight: 700, fontSize: 13, marginBottom: 12 }}>
                  Europe
                </div>
                <div className="loc-item">
                  <span style={{ fontSize: 20 }}>🇩🇪</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>Frankfurt</div>
                    <div style={{ color: "#6b7280", fontSize: 12 }}>Germany</div>
                  </div>
                </div>
              </div>
              <div>
                <div style={{ color: "var(--theme-primary, #22c55e)", fontWeight: 700, fontSize: 13, marginBottom: 12 }}>
                  Americas
                </div>
                {locations.slice(1).map((location) => (
                  <div key={location.city} className="loc-item">
                    <span style={{ fontSize: 20 }}>{location.flag}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{location.city}</div>
                      <div style={{ color: "#6b7280", fontSize: 12 }}>{location.region}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}