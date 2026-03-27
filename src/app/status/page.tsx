'use client';

import React, { useState, useEffect } from 'react';
import PageWrapper from '@/components/ui/PageWrapper';
import { useTheme } from '@/contexts/ThemeContext';
import { useNodeStatus } from '@/hooks/useNodeStatus';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const StatusPage = () => {
  const { currentTheme } = useTheme();
  const { loading, error, getAllNodes, lastFetched } = useNodeStatus();
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setLastUpdate(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (lastFetched) {
      setLastUpdate(lastFetched);
    }
  }, [lastFetched]);

  const allNodes = getAllNodes();

  const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

  const formatStorage = (value: number) => {
    if (!value) return '0 GB';
    const gb = value / 1024;
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${value.toFixed(0)} MB`;
  };

  const formatCpuLabel = (value: number) => `${Math.max(0, Math.round(value))} cores`;

  const getUsageColor = (value: number) => {
    if (value >= 85) return '#f87171';
    if (value >= 65) return '#facc15';
    return '#4ade80';
  };

  const renderResourceMeter = (
    label: string,
    percent: number,
    usedLabel: string,
    totalLabel: string
  ) => {
    const usagePercent = clampPercent(percent);
    const accentColor = getUsageColor(usagePercent);

    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{label}</span>
          <span className="font-semibold text-[11px]" style={{ color: accentColor }}>
            {usagePercent}%
          </span>
        </div>
        <div className="relative h-2.5 rounded-full bg-[#050c0d] overflow-hidden border border-white/5">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${usagePercent}%`,
              background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`,
              boxShadow: usagePercent > 0 ? `0 0 12px ${currentTheme.glow}` : 'none'
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-gray-500">
          <span>{usedLabel}</span>
          <span>{totalLabel}</span>
        </div>
      </div>
    );
  };

  const getNodeDisplayStatus = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'online': case 'running': return 'online';
      case 'offline': case 'stopped': return 'offline';
      default: return 'warning';
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'online':  return { color: '#4ade80', background: 'rgba(74,222,128,0.12)', dot: '#4ade80' };
      case 'offline': return { color: '#f87171', background: 'rgba(248,113,113,0.12)', dot: '#f87171' };
      case 'warning': return { color: '#facc15', background: 'rgba(250,204,21,0.12)',  dot: '#facc15' };
      default:        return { color: '#9ca3af', background: 'rgba(156,163,175,0.12)', dot: '#9ca3af' };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':  return 'fas fa-check-circle';
      case 'offline': return 'fas fa-times-circle';
      case 'warning': return 'fas fa-exclamation-triangle';
      default:        return 'fas fa-question-circle';
    }
  };

  const onlineCount = allNodes.filter(n => getNodeDisplayStatus(n.status) === 'online').length;
  const systemStatus = onlineCount === allNodes.length ? 'operational'
    : onlineCount > 0 ? 'degraded' : 'major outage';

  const systemStatusStyle = {
    operational:   { color: '#4ade80', dot: '#4ade80', label: 'All Systems Operational' },
    degraded:      { color: '#facc15', dot: '#facc15', label: 'Partially Degraded' },
    'major outage':{ color: '#f87171', dot: '#f87171', label: 'Major Outage' },
  }[systemStatus] ?? { color: '#9ca3af', dot: '#9ca3af', label: 'Unknown' };

  // ── Loading ──
  if (loading) {
    return (
      <PageWrapper currentPage="status">
        <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0a' }}>
          <div className="text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
              style={{
                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                boxShadow: `0 0 30px ${currentTheme.glow}`,
              }}>
              <i className="fas fa-heartbeat text-white text-2xl" />
            </div>
            <LoadingSpinner size="lg" />
            <p className="text-gray-400 font-medium mt-4">Loading system status...</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <PageWrapper currentPage="status">
        <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0a' }}>
          <div className="text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg,#ef4444,#f97316)' }}>
              <i className="fas fa-exclamation-triangle text-white text-2xl" />
            </div>
            <p className="text-red-400 font-medium mb-2">Failed to load system status</p>
            <p className="text-gray-500 text-sm">{error}</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper currentPage="status">

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-16 overflow-hidden" style={{ background: '#0a0a0a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 mb-8"
            style={{
              background: currentTheme.glow.replace('0.5', '0.1'),
              border: `1px solid ${currentTheme.primary}`,
            }}>
            <i className="fas fa-heartbeat" style={{ color: currentTheme.accent }} />
            <span className="text-sm font-medium" style={{ color: currentTheme.accent }}>
              Live System Status
            </span>
          </div>

          {/* Two-tone heading */}
          <h1 className="text-5xl sm:text-6xl font-bold mb-4">
            <span className="text-white">System </span>
            <span style={{ color: currentTheme.primary }}>Status</span>
          </h1>

          <p className="text-gray-400 text-lg max-w-xl mx-auto mt-3">
            Real-time status of our server infrastructure
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Last updated: {new Date(lastUpdate).toLocaleString()}
          </p>

          {/* Overall status banner */}
          <div className="inline-flex items-center gap-3 mt-8 px-6 py-3 rounded-full"
            style={{
              background: `${systemStatusStyle.dot}15`,
              border: `1px solid ${systemStatusStyle.dot}50`,
            }}>
            {/* Animated pulse dot */}
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ background: systemStatusStyle.dot }} />
              <span className="relative inline-flex rounded-full h-3 w-3"
                style={{ background: systemStatusStyle.dot }} />
            </span>
            <span className="font-semibold text-sm capitalize" style={{ color: systemStatusStyle.color }}>
              {systemStatusStyle.label}
            </span>
          </div>
        </div>
      </section>

      {/* ── Stats row ── */}
      <section style={{ background: '#0a0a0a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: 'System Status',
                value: systemStatus,
                icon: 'fas fa-circle-notch',
                valueColor: systemStatusStyle.color,
                capitalize: true,
              },
              {
                label: 'Uptime',
                value: '99.99%',
                icon: 'fas fa-chart-line',
                valueColor: '#4ade80',
              },
              {
                label: 'Online Nodes',
                value: `${onlineCount} / ${allNodes.length}`,
                icon: 'fas fa-server',
                valueColor: currentTheme.accent,
              },
              {
                label: 'Total Nodes',
                value: allNodes.length,
                icon: 'fas fa-layer-group',
                valueColor: currentTheme.accent,
              },
            ].map((stat, i) => (
              <div key={i} className="rounded-xl p-6"
                style={{
                  background: '#0f1a1a',
                  border: `1px solid ${currentTheme.primary}25`,
                }}>
                <div className="flex items-center gap-2 mb-3">
                  <i className={`${stat.icon} text-sm`} style={{ color: currentTheme.accent }} />
                  <span className="text-sm text-gray-400">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold capitalize" style={{ color: stat.valueColor }}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div style={{ borderTop: `1px solid ${currentTheme.primary}15` }} />

      {/* ── Server Nodes ── */}
      <section className="py-16" style={{ background: '#0a0a0a' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})` }}>
              <i className="fas fa-server text-white text-sm" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">
                <span className="text-white">Server </span>
                <span style={{ color: currentTheme.primary }}>Nodes</span>
              </h2>
              <p className="text-sm text-gray-500">{allNodes.length} nodes monitored</p>
            </div>
          </div>

          {allNodes.length === 0 ? (
            <div className="text-center py-20 rounded-xl"
              style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}>
              <i className="fas fa-server text-4xl mb-4" style={{ color: currentTheme.primary }} />
              <p className="text-gray-400">No nodes available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {allNodes.map((node) => {
                const displayStatus = getNodeDisplayStatus(node.status);
                const statusStyle = getStatusStyle(displayStatus);
                const resourceMemory = node.resources?.memory ?? {
                  used: 0,
                  total: node.specs?.ramTotal ?? 0,
                  usage: node.usage?.ram ?? 0
                };
                const resourceDisk = node.resources?.disk ?? {
                  used: 0,
                  total: node.specs?.storageTotal ?? 0,
                  usage: node.usage?.disk ?? 0
                };
                const resourceCpu = node.resources?.cpu ?? {
                  used: 0,
                  total: 100,
                  usage: node.usage?.cpu ?? 0
                };
                const cpuUsage = node.usage?.cpu ?? resourceCpu.usage;
                const ramUsage = node.usage?.ram ?? resourceMemory.usage;
                const diskUsage = node.usage?.disk ?? resourceDisk.usage;
                const totalRam = resourceMemory.total;
                const totalDisk = resourceDisk.total;

                return (
                  <div key={node.id}
                    className="rounded-xl p-6 transition-all duration-300"
                    style={{ background: '#0f1a1a', border: `1px solid ${currentTheme.primary}25` }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}`;
                      (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px ${currentTheme.glow}`;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.border = `1px solid ${currentTheme.primary}25`;
                      (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
                    }}
                  >
                    {/* Node header */}
                    <div className="flex items-start justify-between mb-5">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="h-3 w-3 rounded-full"
                            style={{
                              background: displayStatus === 'online' ? '#4ade80' : '#f87171',
                              boxShadow: displayStatus === 'online'
                                ? '0 0 12px rgba(74,222,128,0.7)'
                                : '0 0 12px rgba(248,113,113,0.7)'
                            }} />
                          <h3 className="text-lg font-semibold text-white">{node.name}</h3>
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          <i className="fas fa-map-marker-alt mr-1" style={{ color: currentTheme.accent }} />
                          {node.location || 'Unknown Location'}
                        </p>
                      </div>
                      {/* Status pill */}
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                        style={{ background: statusStyle.background, color: statusStyle.color }}>
                        <i className={getStatusIcon(displayStatus)} />
                        {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid gap-3 md:grid-cols-2">
                        {/* Node ID */}
                        <div className="flex items-center justify-between p-3 rounded-lg"
                          style={{ background: currentTheme.glow.replace('0.5', '0.05'), border: `1px solid ${currentTheme.primary}15` }}>
                          <div className="flex items-center gap-2">
                            <i className="fas fa-fingerprint text-xs" style={{ color: currentTheme.accent }} />
                            <span className="text-xs text-gray-400">Node ID</span>
                          </div>
                          <span className="text-xs font-mono text-gray-300">#{node.id}</span>
                        </div>

                        {/* Server count + RAM */}
                        <div className="p-3 rounded-lg"
                          style={{ background: currentTheme.glow.replace('0.5', '0.05'), border: `1px solid ${currentTheme.primary}15` }}>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs text-gray-400">Servers Deployed</p>
                              <p className="text-2xl font-semibold text-white">{node.currentServers}</p>
                              <p className="text-[11px] text-gray-500">{node.maxServers} capacity</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Total RAM</p>
                              <p className="text-lg font-semibold text-white">{formatStorage(totalRam)}</p>
                              <p className="text-[11px] text-gray-500">{node.currentServers} active</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Resource usage meters */}
                      <div className="p-3 rounded-lg space-y-4"
                        style={{ background: currentTheme.glow.replace('0.5', '0.05'), border: `1px solid ${currentTheme.primary}15` }}>
                        {renderResourceMeter(
                          'CPU Usage',
                          cpuUsage,
                          `${formatCpuLabel(resourceCpu.used)} used`,
                          `${formatCpuLabel(resourceCpu.total)} total`
                        )}
                        {renderResourceMeter(
                          'RAM Usage',
                          ramUsage,
                          `${formatStorage(resourceMemory.used)} used`,
                          `${formatStorage(totalRam)} total`
                        )}
                        {renderResourceMeter(
                          'Disk Usage',
                          diskUsage,
                          `${formatStorage(resourceDisk.used)} used`,
                          `${formatStorage(totalDisk)} total`
                        )}
                      </div>

                      {/* Server Capacity */}
                      <div className="p-3 rounded-lg"
                        style={{ background: currentTheme.glow.replace('0.5', '0.05'), border: `1px solid ${currentTheme.primary}15` }}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <i className="fas fa-layer-group text-xs" style={{ color: currentTheme.accent }} />
                            <span className="text-xs text-gray-400">Server Capacity</span>
                          </div>
                          <span className="text-xs text-gray-300">
                            {node.currentServers}/{node.maxServers}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full w-full" style={{ background: '#1a2e2e' }}>
                          <div className="h-1.5 rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(100, (node.currentServers / (node.maxServers || 1)) * 100)}%`,
                              background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`,
                            }} />
                        </div>
                      </div>

                      {/* Processor */}
                      {node.specs?.processor && (
                        <div className="flex items-center justify-between p-3 rounded-lg"
                          style={{ background: currentTheme.glow.replace('0.5', '0.05'), border: `1px solid ${currentTheme.primary}15` }}>
                          <div className="flex items-center gap-2">
                            <i className="fas fa-microchip text-xs" style={{ color: currentTheme.accent }} />
                            <span className="text-xs text-gray-400">Processor</span>
                          </div>
                          <span className="text-xs font-mono text-gray-300 truncate max-w-[140px] text-right">
                            {node.specs.processor}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="mt-4 pt-4 flex items-center justify-between"
                      style={{ borderTop: `1px solid ${currentTheme.primary}15` }}>
                      <span className="text-xs text-gray-600">Node #{node.id}</span>
                      <span className="text-xs" style={{ color: statusStyle.color }}>
                        ● {node.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <div className="py-8 text-center" style={{ background: '#0a0a0a', borderTop: `1px solid ${currentTheme.primary}15` }}>
        <p className="text-sm text-gray-600">
          Status page v3.0.0 &nbsp;•&nbsp; Real-time data from Pterodactyl API
        </p>
        <p className="text-xs text-gray-700 mt-1">
          Last updated: {new Date(lastUpdate).toLocaleString()}
        </p>
      </div>

    </PageWrapper>
  );
};

export default StatusPage;
