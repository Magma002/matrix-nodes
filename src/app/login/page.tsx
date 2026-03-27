'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const { currentTheme } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await login(email, password);
      router.push('/client');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Invalid email or password');
    }
  };

  return (
    <div style={{ 
      background: "linear-gradient(180deg, #05070b 0%, #030712 100%)", 
      minHeight: "100vh", 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center",
      padding: "20px"
    }}>
      <div style={{
        background: "#0b1118",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "12px",
        padding: "40px",
        width: "100%",
        maxWidth: "400px"
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ 
            fontSize: "28px", 
            fontWeight: 700, 
            color: "white", 
            marginBottom: "8px" 
          }}>
            Sign In
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "14px" }}>
            Use your Pterodactyl panel credentials to sign in
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ 
              display: "block", 
              color: "white", 
              fontSize: "14px", 
              fontWeight: 600, 
              marginBottom: "8px" 
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "12px 16px",
                background: "#020617",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "white",
                fontSize: "14px"
              }}
              placeholder="Enter your email"
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{ 
              display: "block", 
              color: "white", 
              fontSize: "14px", 
              fontWeight: 600, 
              marginBottom: "8px" 
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "12px 16px",
                background: "#020617",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "white",
                fontSize: "14px"
              }}
              placeholder="Enter your password"
            />
          </div>

          {error && (
            <div style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "8px",
              padding: "12px",
              marginBottom: "20px",
              color: "#ef4444",
              fontSize: "14px",
              textAlign: "center"
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: "100%",
              background: `linear-gradient(135deg, ${currentTheme.primary} 0%, ${currentTheme.secondary} 100%)`,
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 600,
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.7 : 1,
              transition: "all 0.2s"
            }}
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div style={{ 
          textAlign: "center", 
          marginTop: "24px", 
          paddingTop: "24px", 
          borderTop: "1px solid rgba(255,255,255,0.1)" 
        }}>
          <p style={{ color: "#9ca3af", fontSize: "14px" }}>
            Don't have an account?{" "}
            <Link 
              href="/register" 
              style={{ 
                color: currentTheme.primary, 
                textDecoration: "none",
                fontWeight: 600
              }}
            >
              Sign Up
            </Link>
          </p>
        </div>

        <div style={{ 
          textAlign: "center", 
          marginTop: "16px"
        }}>
          <p style={{ color: "#6b7280", fontSize: "12px" }}>
            Login with your existing Pterodactyl panel account
          </p>
        </div>
      </div>
    </div>
  );
}