'use client';

import { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function ExperienceOurPlatform() {
  const { currentTheme } = useTheme();
  const [activeFeature, setActiveFeature] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const features = [
    {
      title: "Shell Access",
      desc: "Manage your server directly via our own custom made Shell system. No need for any third party tools!",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
      ),
      image: "/images/shell.avif"
    },
    {
      title: "Plugin Manager",
      desc: "Our developers worked hard to bring you the best experience when hosting ur minecraft server. Install plugins in a single click.",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22v-5" />
          <path d="M9 8V2" />
          <path d="M15 8V2" />
          <path d="M18 8H6a2 2 0 0 0-2 2v3a6 6 0 0 0 12 0v-3a2 2 0 0 0-2-2Z" />
        </svg>
      ),
      image: "/images/plugin.avif"
    },
    {
      title: "Mod Manager",
      desc: "Our developers worked hard to bring you the best experience when hosting ur minecraft server. Install mods in a single click.",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m21 16-9 5-9-5V8l9-5 9 5z" />
          <polyline points="3.29 7 12 12 20.71 7" />
          <line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      ),
      image: "/images/mod.avif"
    },
    {
      title: "Analytics",
      desc: "View ur server analytic in 1 minute, giving you detailed logs and charts.",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      ),
      image: "/images/analytics.avif"
    }
  ];

  // Auto-switch features every 5 seconds
  useEffect(() => {
    const startCycle = () => {
      // Clear existing intervals
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

      // Reset progress
      setProgress(0);

      // Progress animation (0 to 100 over 5 seconds)
      const progressStep = 100 / (5000 / 50); // Update every 50ms
      progressIntervalRef.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            return 100;
          }
          return prev + progressStep;
        });
      }, 50);

      // Switch to next feature after 5 seconds
      intervalRef.current = setTimeout(() => {
        setActiveFeature(prev => (prev + 1) % features.length);
      }, 5000);
    };

    startCycle();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [activeFeature]);

  // Handle manual card click
  const handleCardClick = (index: number) => {
    if (index !== activeFeature) {
      setActiveFeature(index);
    }
  };

  return (
    <section
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "100px 24px",
        fontFamily: "'Inter', sans-serif",
        background: "linear-gradient(180deg, #020617 0%, #030712 100%)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "60px",
          alignItems: "start",
        }}
        className="platform-grid"
      >
        {/* Left: header + feature cards */}
        <div className="features-col">
          {/* Badge */}
          <div
            style={{
              display: "inline-block",
              background: `${currentTheme.primary}20`,
              color: currentTheme.primary,
              padding: "4px 14px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: 600,
              marginBottom: "20px",
              border: `1px solid ${currentTheme.primary}40`,
            }}
          >
            Our Panel
          </div>

          {/* Title */}
          <h2
            style={{
              fontSize: "40px",
              fontWeight: 800,
              color: "white",
              lineHeight: 1.15,
              marginBottom: "12px",
            }}
          >
            Experience Our{" "}
            <span style={{ color: currentTheme.primary }}>Platform</span>
          </h2>

          {/* Subtitle */}
          <p
            style={{
              color: "#9CA3AF",
              fontSize: "16px",
              lineHeight: 1.6,
              marginBottom: "36px",
            }}
          >
            Discover the powerful features that make our platform the perfect
            choice for your needs
          </p>

          {/* Feature cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {features.map((f, i) => {
              const isActive = i === activeFeature;
              return (
                <div
                  key={i}
                  onClick={() => handleCardClick(i)}
                  style={{
                    background: isActive
                      ? `linear-gradient(90deg, ${currentTheme.primary}20 0%, transparent 100%)`
                      : "#020617",
                    border: `1px solid ${isActive ? currentTheme.primary : "#1E293B"}`,
                    borderRadius: "10px",
                    padding: "20px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "16px",
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                    boxShadow: isActive 
                      ? `0 0 20px ${currentTheme.primary}20, 0 0 40px ${currentTheme.primary}10`
                      : "none",
                    position: "relative",
                    overflow: "hidden"
                  }}
                >
                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "white",
                        marginBottom: "6px",
                      }}
                    >
                      {f.title}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#6B7280",
                        lineHeight: 1.55,
                      }}
                    >
                      {f.desc}
                    </div>
                  </div>

                  {/* Icon box */}
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      flexShrink: 0,
                      background: "#020617",
                      border: "1px solid #1E293B",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: currentTheme.primary,
                    }}
                  >
                    {f.icon}
                  </div>

                  {/* Progress bar */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: "3px",
                      background: "rgba(255,255,255,0.1)",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        background: currentTheme.primary,
                        width: isActive ? `${progress}%` : "0%",
                        transition: isActive ? "none" : "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: dashboard image */}
        <div
          style={{ 
            aspectRatio: "16/9",
            width: "100%",
            maxWidth: "600px",
            position: "relative" 
          }}
          className="dashboard-col"
        >
          {/* Image card */}
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "14px",
              overflow: "hidden",
              border: "1px solid #1E293B",
              position: "relative",
            }}
          >
            <img
              src={features[activeFeature].image}
              alt={`${features[activeFeature].title} Preview`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
                display: "block",
                transition: "opacity 0.4s ease-in-out",
              }}
            />
            {/* Bottom fade overlay */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "100px",
                background: "linear-gradient(to top, #020617, transparent)",
                pointerEvents: "none",
              }}
            />
          </div>

          {/* Ambient glow beneath card */}
          <div
            style={{
              position: "absolute",
              bottom: "-40px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "55%",
              height: "60px",
              background: currentTheme.glow,
              filter: "blur(32px)",
              borderRadius: "50%",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 1024px) {
          .platform-grid {
            grid-template-columns: 1fr !important;
          }
          .dashboard-col {
            order: 2;
            aspect-ratio: 16/9 !important;
            max-width: 100% !important;
          }
          .features-col {
            order: 1;
          }
        }
        @media (max-width: 640px) {
          section {
            padding: 60px 20px !important;
          }
          h2 {
            font-size: 28px !important;
          }
        }
      `}</style>
    </section>
  );
}