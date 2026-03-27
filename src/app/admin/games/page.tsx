'use client';

import React, { useState, useEffect } from 'react';
import AdminRoute from '@/components/admin/AdminRoute';
import { apiClient } from '@/utils/api';
import { useToastContext } from '@/contexts/ToastContext';
import { GameConfig, GameEgg } from '@/types/gamePlans';

const INITIAL_GAME_FORM = { id: '', name: '', description: '' };
const INITIAL_EGG_FORM = {
  gameId: '',
  id: '',
  name: '',
  description: '',
  eggId: '',
  nestId: '',
  dockerImage: '',
  startup: ''
};

export default function AdminGamesConfigPage() {
  const { success: showSuccess, error: showError } = useToastContext();
  const [games, setGames] = useState<GameConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [gameForm, setGameForm] = useState(INITIAL_GAME_FORM);
  const [eggForm, setEggForm] = useState(INITIAL_EGG_FORM);

  // Same styling constants as other admin pages
  const G = "#22C55E";
  const G15 = "rgba(34,197,94,0.15)";
  const G08 = "rgba(34,197,94,0.08)";
  const BD = "#1F2937";
  const BD2 = "#161e2e";
  const MT = "#9CA3AF";
  const BG = "#020617";

  useEffect(() => {
    loadGamesConfig();
  }, []);

  useEffect(() => {
    if (!eggForm.gameId && games.length > 0) {
      setEggForm((prev) => ({ ...prev, gameId: games[0].id }));
    }
  }, [games]);

  const loadGamesConfig = async () => {
    try {
      setLoading(true);
      const token = apiClient.getToken();
      const response = await fetch('/api/admin/games-config', {
        method: 'GET',
        headers: { 'Authorization': token ? `Bearer ${token}` : '' }
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.games)) {
        setGames(data.games);
      } else {
        showError('Unable to load games configuration');
      }
    } catch (error) {
      console.error('[Admin Games] Load error:', error);
      showError('Failed to load games configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGame = () => {
    if (!gameForm.id.trim() || !gameForm.name.trim()) {
      showError('Game ID and name are required');
      return;
    }

    if (games.some((game) => game.id === gameForm.id.trim())) {
      showError('A game with that ID already exists');
      return;
    }

    const newGame: GameConfig = {
      id: gameForm.id.trim(),
      name: gameForm.name.trim(),
      description: gameForm.description.trim(),
      category: 'game',
      eggs: []
    };

    setGames((prev) => [...prev, newGame]);
    setGameForm(INITIAL_GAME_FORM);
    setEggForm((prev) => ({ ...prev, gameId: newGame.id }));
  };

  const handleAddEgg = () => {
    if (!eggForm.gameId) {
      showError('Select a game before adding an egg');
      return;
    }
    if (!eggForm.id.trim() || !eggForm.name.trim() || !eggForm.eggId.trim()) {
      showError('Egg ID, name, and egg number are required');
      return;
    }

    setGames((prev) =>
      prev.map((game) => {
        if (game.id !== eggForm.gameId) return game;

        if (game.eggs.find((egg) => egg.id === eggForm.id.trim())) {
          showError('Egg ID already exists on this game');
          return game;
        }

        const newEgg: GameEgg = {
          id: eggForm.id.trim(),
          name: eggForm.name.trim(),
          description: eggForm.description.trim() || undefined,
          eggId: Number(eggForm.eggId),
          nestId: eggForm.nestId ? Number(eggForm.nestId) : undefined,
          dockerImage: eggForm.dockerImage.trim() || undefined,
          startup: eggForm.startup.trim() || undefined
        };

        return { ...game, eggs: [...game.eggs, newEgg] };
      })
    );

    setEggForm((prev) => ({
      ...prev,
      id: '',
      name: '',
      description: '',
      eggId: '',
      nestId: '',
      dockerImage: '',
      startup: ''
    }));
  };

  const handleRemoveGame = (gameId: string) => {
    setGames((prev) => prev.filter((game) => game.id !== gameId));
  };

  const handleRemoveEgg = (gameId: string, eggId: string) => {
    setGames((prev) =>
      prev.map((game) => (game.id === gameId ? { ...game, eggs: game.eggs.filter((egg) => egg.id !== eggId) } : game))
    );
  };

  const handleSaveConfig = async () => {
    try {
      setSaving(true);
      const token = apiClient.getToken();
      const response = await fetch('/api/admin/games-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ games })
      });
      const data = await response.json();
      if (data.success) {
        showSuccess('Games configuration saved');
      } else {
        showError(data.error || 'Failed to save configuration');
      }
    } catch (error) {
      console.error('[Admin Games] Save error:', error);
      showError('Failed to save games configuration');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminRoute>
      <div style={{ fontFamily: "'DM Sans',sans-serif", background: `linear-gradient(180deg,${BG} 0%,#030712 100%)`, minHeight: "100vh", color: "white", position: "relative", overflowX: "hidden" }}>
        <div style={{ maxWidth: 1250, margin: "0 auto", padding: "72px 28px 96px", position: "relative", zIndex: 1 }}>
          
          {/* Header - Same as other admin pages */}
          <div style={{ position: "relative", marginBottom: 48 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 18,
              background: "rgba(34,197,94,0.12)", border: `1px solid ${G}`,
              borderRadius: 50, padding: "6px 14px"
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: G }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: G }}>ADMIN PANEL</span>
            </div>
            
            <h1 style={{ fontSize: 48, fontWeight: 700, color: "white", lineHeight: 1.1, marginBottom: 12 }}>
              Game Configuration
            </h1>
            <p style={{ fontSize: 18, color: MT, lineHeight: 1.6, maxWidth: 600, marginBottom: 20 }}>
              Configure which eggs belong to each game so users can choose the exact server flavor before checkout.
            </p>
          </div>

          <div style={{ display: "grid", gap: 24 }}>
            <section style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16,
              padding: 24
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 16 }}>Add new game</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16 }}>
                <input
                  type="text"
                  placeholder="Game ID (e.g. minecraft)"
                  value={gameForm.id}
                  onChange={(e) => setGameForm((prev) => ({ ...prev, id: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Display name"
                  value={gameForm.name}
                  onChange={(e) => setGameForm((prev) => ({ ...prev, name: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={gameForm.description}
                  onChange={(e) => setGameForm((prev) => ({ ...prev, description: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
              </div>
              <button
                onClick={handleAddGame}
                style={{
                  background: G,
                  border: "none",
                  borderRadius: 8,
                  padding: "10px 16px",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                Add Game
              </button>
            </section>

            <section style={{
              background: "rgba(255,255,255,0.02)",
              border: `1px solid ${BD}`,
              borderRadius: 16,
              padding: 24
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "white", marginBottom: 16 }}>Add egg to game</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16 }}>
                <select
                  value={eggForm.gameId}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, gameId: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                >
                  <option value="">Select a game</option>
                  {games.map((game) => (
                    <option key={game.id} value={game.id}>
                      {game.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Egg key (e.g. paper)"
                  value={eggForm.id}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, id: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Name"
                  value={eggForm.name}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, name: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16 }}>
                <input
                  type="text"
                  placeholder="Egg ID (numeric)"
                  value={eggForm.eggId}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, eggId: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Nest ID (optional)"
                  value={eggForm.nestId}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, nestId: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Docker image"
                  value={eggForm.dockerImage}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, dockerImage: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <input
                  type="text"
                  placeholder="Startup command"
                  value={eggForm.startup}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, startup: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={eggForm.description}
                  onChange={(e) => setEggForm((prev) => ({ ...prev, description: e.target.value }))}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${BD}`,
                    borderRadius: 8,
                    padding: "12px 16px",
                    fontSize: 14,
                    color: "white"
                  }}
                />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  onClick={handleAddEgg}
                  style={{
                    background: G,
                    border: "none",
                    borderRadius: 8,
                    padding: "10px 16px",
                    color: "white",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  Add Egg
                </button>
                <button
                  onClick={handleSaveConfig}
                  disabled={saving}
                  style={{
                    background: "#3B82F6",
                    border: "none",
                    borderRadius: 8,
                    padding: "10px 16px",
                    color: "white",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.6 : 1,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {saving ? 'Saving config...' : 'Save configuration'}
                </button>
              </div>
              {loading && <p style={{ fontSize: 14, color: MT, marginTop: 12 }}>Loading game metadata...</p>}
            </section>

            <section style={{ display: "grid", gap: 16 }}>
              {games.length === 0 && (
                <div style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  borderRadius: 16,
                  padding: 24,
                  textAlign: "center",
                  color: MT
                }}>
                  No games configured yet. Add a game above to start creating eggs.
                </div>
              )}

              {games.map((game) => (
                <div key={game.id} style={{
                  background: "rgba(255,255,255,0.02)",
                  border: `1px solid ${BD}`,
                  borderRadius: 16,
                  padding: 24
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div>
                      <h3 style={{ fontSize: 18, fontWeight: 600, color: "white", marginBottom: 4 }}>{game.name}</h3>
                      <p style={{ fontSize: 14, color: MT }}>{game.description}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveGame(game.id)}
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        border: "1px solid rgba(239,68,68,0.3)",
                        borderRadius: 6,
                        padding: "6px 12px",
                        color: "#EF4444",
                        fontSize: 12,
                        fontWeight: 500,
                        cursor: "pointer",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em"
                      }}
                    >
                      Remove game
                    </button>
                  </div>

                  <div style={{ display: "grid", gap: 12 }}>
                    {game.eggs.length === 0 && (
                      <p style={{ fontSize: 14, color: MT }}>No eggs added yet for this game.</p>
                    )}
                    {game.eggs.map((egg) => (
                      <div
                        key={`${game.id}-${egg.id}`}
                        style={{
                          background: "#080d18",
                          border: `1px solid ${BD2}`,
                          borderRadius: 12,
                          padding: 16,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between"
                        }}
                      >
                        <div>
                          <p style={{ fontSize: 14, color: MT, marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, color: "white" }}>{egg.name}</span> — {egg.id}
                          </p>
                          <p style={{ fontSize: 12, color: "#6B7280" }}>Egg ID: {egg.eggId}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveEgg(game.id, egg.id)}
                          style={{
                            background: "rgba(239,68,68,0.1)",
                            border: "1px solid rgba(239,68,68,0.3)",
                            borderRadius: 6,
                            padding: "6px 12px",
                            color: "#EF4444",
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: "pointer",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em"
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </div>
        </div>
      </div>
    </AdminRoute>
  );
}
