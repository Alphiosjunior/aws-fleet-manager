import React, { useState } from 'react';
import { Instance, fleetApi, MetricDatapoint } from '../api/fleetApi';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  instance: Instance;
  onRefresh: () => void;
}

const statusColor: Record<string, string> = {
  healthy:     'var(--color-healthy)',
  stopped:     'var(--color-stopping)',
  starting:    'var(--color-accent)',
  stopping:    'var(--color-stopping)',
  terminated:  'var(--color-danger)',
};

export default function InstanceCard({ instance, onRefresh }: Props) {
  const [stopping, setStopping]     = useState(false);
  const [terminating, setTerminating] = useState(false);
  const [metrics, setMetrics]       = useState<MetricDatapoint[] | null>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);

  async function handleStop() {
    setStopping(true);
    await fleetApi.stopInstance(instance.instanceId);
    setStopping(false);
    onRefresh();
  }

  async function handleTerminate() {
    if (!window.confirm(`Terminate ${instance.instanceId}?`)) return;
    setTerminating(true);
    await fleetApi.terminateInstance(instance.instanceId);
    setTerminating(false);
    onRefresh();
  }

  async function handleMetrics() {
    if (showMetrics) { setShowMetrics(false); return; }
    setLoadingMetrics(true);
    const res = await fleetApi.getMetrics(instance.instanceId);
    setMetrics(res.data.datapoints);
    setLoadingMetrics(false);
    setShowMetrics(true);
  }

  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius)',
      padding: 'var(--space-3)',
      boxShadow: 'var(--shadow)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-2)' }}>
        <div>
          <p style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>{instance.name}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
            {instance.instanceId}
          </p>
        </div>
        <span style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 600,
          color: statusColor[instance.status],
          background: `${statusColor[instance.status]}18`,
          padding: '4px 10px',
          borderRadius: 'var(--radius)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {instance.status}
        </span>
      </div>

      {/* Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-1)', marginBottom: 'var(--space-2)' }}>
        {[
          ['Type', instance.type],
          ['Public IP', instance.publicIp],
          ['Launched', new Date(instance.launchTime).toLocaleDateString()],
          ['State', instance.state],
        ].map(([label, value]) => (
          <div key={label}>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{label}</p>
            <p style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Metrics Chart */}
      {showMetrics && (
        <div style={{ marginBottom: 'var(--space-2)' }}>
          {loadingMetrics ? (
            <div style={{ height: 80, background: 'var(--color-border)', borderRadius: 'var(--radius)' }} />
          ) : metrics && metrics.length > 0 ? (
            <ResponsiveContainer width="100%" height={80}>
              <LineChart data={metrics}>
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 100]} hide />
                <Tooltip
                  contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', fontSize: 12 }}
                  formatter={(v) => [`${v ?? 0}%`, 'CPU'] as [string, string]}
                />
                <Line type="monotone" dataKey="value" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textAlign: 'center', padding: 'var(--space-2)' }}>
              No metric data yet — instance may be too new
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
        <button onClick={handleMetrics} style={btnStyle('var(--color-accent)')}>
          {showMetrics ? 'Hide CPU' : 'View CPU'}
        </button>
        <button onClick={handleStop} disabled={stopping || instance.state !== 'running'} style={btnStyle('var(--color-warning)')}>
          {stopping ? 'Stopping...' : 'Stop'}
        </button>
        <button onClick={handleTerminate} disabled={terminating || instance.state === 'terminated'} style={btnStyle('var(--color-danger)')}>
          {terminating ? 'Terminating...' : 'Terminate'}
        </button>
      </div>
    </div>
  );
}

function btnStyle(color: string): React.CSSProperties {
  return {
    flex: 1,
    padding: '8px 0',
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    color,
    background: `${color}18`,
    border: `1px solid ${color}40`,
    borderRadius: 'var(--radius)',
    transition: 'opacity 0.15s ease',
  };
}
