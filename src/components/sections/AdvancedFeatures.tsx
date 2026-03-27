'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function AdvancedFeatures() {
  const { currentTheme } = useTheme();

  const features = [
    {
      icon: "⚡",
      title: "Lightning Fast",
      desc: "Deploy servers in under 60 seconds with our optimized infrastructure"
    },
    {
      icon: "🔒",
      title: "Enterprise Security",
      desc: "Bank-grade security with DDoS protection and SSL certificates"
    },
    {
      icon: "📊",
      title: "Real-time Analytics",
      desc: "Monitor performance with detailed metrics and usage statistics"
    },
    {
      icon: "🌍",
      title: "Global Network",
      desc: "Servers in 15+ locations worldwide for optimal performance"
    },
    {
      icon: "🔧",
      title: "Easy Management",
      desc: "Intuitive control panel with one-click installations"
    },
    {
      icon: "💬",
      title: "24/7 Support",
      desc: "Expert support team available around the clock"
    }
  ];

  return (
    <section className="section" style={{ background: "linear-gradient(180deg,#05070b,#060c08,#05070b)" }}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div 
            className="badge" 
            style={{ 
              background: `color-mix(in srgb, var(--theme-primary, #22c55e) 10%, transparent)`,
              color: "var(--theme-primary, #22c55e)",
              border: "1px solid color-mix(in srgb, var(--theme-primary, #22c55e) 25%, transparent)"
            }}
          >
            Advanced Features
          </div>
          <h2 className="orbitron" style={{ fontSize: "clamp(28px,4vw,44px)", fontWeight: 700, marginBottom: 10 }}>
            <span className="green green-underline">Advanced Features</span>
          </h2>
          <p style={{ color: "#6b7280", fontSize: 14, maxWidth: 420, margin: "0 auto" }}>
            Experience the next generation of hosting with our cutting-edge features and infrastructure
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
          {features.map((feature, i) => (
            <div 
              key={i} 
              style={{ 
                background: "#0b1118", 
                border: "1px solid rgba(255,255,255,0.06)", 
                borderRadius: "12px", 
                padding: "24px",
                transition: "all 0.2s",
                cursor: "pointer"
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = `var(--theme-primary, #22c55e)40`;
                (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 25px rgba(0,0,0,0.15)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = "none";
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <div style={{ 
                  fontSize: "32px", 
                  background: `var(--theme-primary, #22c55e)20`, 
                  padding: "12px", 
                  borderRadius: "12px",
                  border: `1px solid var(--theme-primary, #22c55e)40`,
                  minWidth: "56px",
                  textAlign: "center"
                }}>
                  {feature.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: "white", fontSize: "18px", fontWeight: 600, marginBottom: "8px" }}>
                    {feature.title}
                  </h3>
                  <p style={{ color: "#9ca3af", fontSize: "14px", lineHeight: 1.6 }}>
                    {feature.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}