import React, { useState, useEffect, useCallback } from 'react';
import { fleetApi, Instance, HealthSummary, FleetEvent } from './api/fleetApi';
import HealthBanner from './components/HealthBanner';
import InstanceCard from './components/InstanceCard';
import EventLog from './components/EventLog';
import './index.css';

export default function App() {
  const [instances, setInstances]   = useState<Instance[]>([]);
  const [health, setHealth]         = useState<HealthSummary | null>(null);
  const [events, setEvents]         = useState<FleetEvent[]>([]);
  const [loadingInstances, setLoadingInstances] = useState(true);
  const [loadingHealth, setLoadingHealth]       = useState(true);
  const [loadingEvents, setLoadingEvents]       = useState(true);
  const [launching, setLaunching]   = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchAll = useCallback(async () => {
    try {
      const [instRes, healthRes, eventsRes] = await Promise.all([
        fleetApi.getInstances(),
        fleetApi.getHealth(),
        fleetApi.getEvents(),
      ]);
      setInstances(instRes.data.instances);
      setHealth(healthRes.data);
      setEvents(eventsRes.data.events);
      setLastRefresh(new Date());
    } finally {
      setLoadingInstances(false);
      setLoadingHealth(false);
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  async function handleLaunch() {
    setLaunching(true);
    await fleetApi.launchInstances(1);
    await fetchAll();
    setLaunching(false);
  }

  return (
    <div style={{ minHeight: '100vh', padding: 'var(--space-3)' }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 'var(--space-3)',
      }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>Fleet Manager</h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
            Last updated {lastRefresh.toLocaleTimeString()} · Auto-refreshes every 30s
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
          <button onClick={fetchAll} style={actionBtn('var(--color-accent)')}>
            Refresh
          </button>
          <button onClick={handleLaunch} disabled={launching} style={actionBtn('var(--color-healthy)')}>
            {launching ? 'Launching...' : '+ Launch Instance'}
          </button>
        </div>
      </div>

      {/* Health Banner */}
      <div style={{ marginBottom: 'var(--space-3)' }}>
        <HealthBanner health={health} loading={loadingHealth} />
      </div>

      {/* Instances Grid */}
      <div style={{ marginBottom: 'var(--space-3)' }}>
        <p style={{ fontWeight: 600, fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>
          Instances ({instances.length})
        </p>
        {loadingInstances ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-2)' }}>
            {[1, 2].map(i => (
              <div key={i} style={{ height: 200, background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }} />
            ))}
          </div>
        ) : instances.length === 0 ? (
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius)',
            padding: 'var(--space-5)',
            textAlign: 'center',
          }}>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              No instances running. Launch one to get started.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-2)' }}>
            {instances.map(inst => (
              <InstanceCard key={inst.instanceId} instance={inst} onRefresh={fetchAll} />
            ))}
          </div>
        )}
      </div>

      {/* Event Log */}
      <EventLog events={events} loading={loadingEvents} />

    </div>
  );
}

function actionBtn(color: string): React.CSSProperties {
  return {
    padding: '10px var(--space-2)',
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color,
    background: `${color}18`,
    border: `1px solid ${color}40`,
    borderRadius: 'var(--radius)',
    transition: 'opacity 0.15s ease',
  };
}
