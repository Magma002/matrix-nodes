'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function FAQ() {
  const { currentTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqItems = [
    {
      q: "How quickly can I deploy a server?",
      a: "Most servers are deployed within 60 seconds of payment confirmation. Our automated provisioning system ensures rapid deployment across all our global locations."
    },
    {
      q: "What games and applications do you support?",
      a: "We support Minecraft, CS:GO, Garry's Mod, Rust, ARK, Discord bots, web hosting, and custom NodeJS applications. Our platform is designed to handle diverse hosting needs."
    },
    {
      q: "Do you offer DDoS protection?",
      a: "Yes, all our servers include enterprise-grade DDoS protection with automatic mitigation. We monitor traffic 24/7 and can handle attacks up to 100+ Gbps."
    },
    {
      q: "Can I upgrade or downgrade my plan?",
      a: "Absolutely! You can scale your resources up or down at any time through our control panel. Changes take effect immediately with prorated billing."
    },
    {
      q: "What kind of support do you provide?",
      a: "We offer 24/7 technical support via Discord, email, and live chat. Our expert team averages under 5-minute response times for critical issues."
    }
  ];

  return (
    <section className="section" style={{ background: "linear-gradient(180deg,#05070b,#060c08,#05070b)" }}>
      <div className="container">
        <div className="faq-cols" style={{ display: "flex", gap: "60px", alignItems: "center" }}>
          {/* Minecraft character */}
          <div style={{ flex: "0 0 auto", display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 280 }}>
              {/* Glowing background */}
              <div style={{ 
                position: "absolute", 
                inset: 0, 
                background: `radial-gradient(ellipse at center, var(--theme-glow, rgba(34,197,94,0.08)) 0%, transparent 70%)` 
              }} />
              
              {/* CSS Minecraft character */}
              <div style={{ position: "relative", padding: "40px 20px", textAlign: "center" }}>
                <div style={{ position: "relative", display: "inline-block" }}>
                  {/* Lightning */}
                  <div style={{ 
                    position: "absolute", 
                    top: -20, 
                    left: -70, 
                    fontSize: 70, 
                    filter: `drop-shadow(0 0 25px var(--theme-primary, #22c55e))`, 
                    animation: "lightning 2s infinite alternate" 
                  }}>
                    ⚡
                  </div>
                  
                  {/* Head */}
                  <div style={{ 
                    width: 90, 
                    height: 90, 
                    background: "linear-gradient(135deg,#c17a4a,#a86030)", 
                    borderRadius: 6, 
                    margin: "0 auto", 
                    boxShadow: `0 0 40px var(--theme-glow, rgba(34,197,94,0.7))`, 
                    position: "relative", 
                    zIndex: 2 
                  }}>
                    {/* Eyes */}
                    <div style={{ position: "absolute", top: 32, left: 14, width: 14, height: 12, background: "#1a0a00" }} />
                    <div style={{ position: "absolute", top: 32, right: 14, width: 14, height: 12, background: "#1a0a00" }} />
                    {/* Mouth */}
                    <div style={{ position: "absolute", bottom: 18, left: 18, right: 18, height: 6, background: "#1a0a00", borderRadius: 2 }} />
                  </div>
                  
                  {/* Helmet */}
                  <div style={{ 
                    position: "absolute", 
                    top: -6, 
                    left: "50%", 
                    transform: "translateX(-50%)", 
                    width: 100, 
                    height: 30, 
                    background: "linear-gradient(135deg,#6b4a2a,#4a2a10)", 
                    borderRadius: "6px 6px 0 0", 
                    zIndex: 3 
                  }} />
                  
                  {/* Body */}
                  <div style={{ 
                    width: 70, 
                    height: 90, 
                    background: "#8B4513", 
                    margin: "0 auto", 
                    marginTop: -2, 
                    borderRadius: 2, 
                    position: "relative", 
                    zIndex: 1 
                  }}>
                    {/* Arm L */}
                    <div style={{ 
                      position: "absolute", 
                      left: -28, 
                      top: 0, 
                      width: 26, 
                      height: 80, 
                      background: "#c17a4a", 
                      borderRadius: 3, 
                      transform: "rotate(-15deg)", 
                      transformOrigin: "top center" 
                    }} />
                    
                    {/* Arm R with weapon */}
                    <div style={{ 
                      position: "absolute", 
                      right: -28, 
                      top: 0, 
                      width: 26, 
                      height: 80, 
                      background: "#8B4513", 
                      borderRadius: 3, 
                      transform: "rotate(15deg)", 
                      transformOrigin: "top center" 
                    }}>
                      <div style={{ 
                        position: "absolute", 
                        top: 70, 
                        left: 6, 
                        width: 14, 
                        height: 60, 
                        background: currentTheme.primary, 
                        borderRadius: 4, 
                        boxShadow: `0 0 15px ${currentTheme.glow}` 
                      }} />
                    </div>
                  </div>
                  
                  {/* Legs */}
                  <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: -2 }}>
                    <div style={{ width: 30, height: 80, background: "#4a2a0a", borderRadius: "0 0 4px 4px" }} />
                    <div style={{ width: 30, height: 80, background: "#3a1a00", borderRadius: "0 0 4px 4px" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div style={{ flex: 1 }}>
            <h2 className="orbitron" style={{ fontSize: "clamp(24px,4vw,40px)", fontWeight: 700, marginBottom: 10 }}>
              Frequently Asked <span className="green green-underline">Questions</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 32 }}>
              Find answers to common questions about our game server hosting services
            </p>

            {faqItems.map((item, i) => (
              <div 
                key={i} 
                className={`faq-item ${openFaq === i ? "open" : ""}`}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  background: "#0b1118",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "8px",
                  padding: "20px",
                  marginBottom: "12px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span 
                      className="faq-num"
                      style={{
                        background: `color-mix(in srgb, var(--theme-primary, #22c55e) 15%, transparent)`,
                        color: "var(--theme-primary, #22c55e)",
                        borderRadius: 6,
                        padding: "4px 8px",
                        fontSize: 12,
                        fontWeight: 700
                      }}
                    >
                      0{i + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{item.q}</span>
                  </div>
                  <span style={{ 
                    color: "var(--theme-primary, #22c55e)", 
                    transform: openFaq === i ? "rotate(90deg)" : "none", 
                    transition: "transform 0.2s", 
                    flexShrink: 0 
                  }}>
                    ↗
                  </span>
                </div>
                {openFaq === i && (
                  <p style={{ 
                    color: "#9ca3af", 
                    fontSize: 14, 
                    lineHeight: 1.65, 
                    marginTop: 14, 
                    paddingLeft: 50 
                  }}>
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes lightning {
          0% { opacity: 0.8; transform: rotate(-5deg); }
          50% { opacity: 1; transform: rotate(5deg); }
          100% { opacity: 0.8; transform: rotate(-5deg); }
        }
      `}</style>
    </section>
  );
}