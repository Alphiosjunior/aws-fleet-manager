import React from 'react';
import { HealthSummary } from '../api/fleetApi';

interface Props {
  health: HealthSummary | null;
  loading: boolean;
}

const statusColor: Record<string, string> = {
  healthy: 'var(--color-healthy)',
  degraded: 'var(--color-warning)',
  critical: 'var(--color-danger)',
};

export default function HealthBanner({ health, loading }: Props) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius)',
      padding: 'var(--space-3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: 'var(--shadow)',
    }}>
      <div>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 4 }}>
          Fleet Status
        </p>
        {loading ? (
          <div style={skeletonStyle(120, 28)} />
        ) : (
          <p style={{
            fontSize: 'var(--text-xl)',
            fontWeight: 700,
            color: statusColor[health?.status ?? 'critical'],
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}>
            {health?.status ?? 'unknown'}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        {loading ? (
          [1, 2, 3].map(i => <div key={i} style={skeletonStyle(64, 48)} />)
        ) : (
          Object.entries(health?.summary ?? {}).filter(([k]) => k !== 'total').map(([key, val]) => (
            <div key={key} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{val as number}</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{key}</p>
            </div>
          ))
        )}
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>{health?.summary.total ?? 0}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>Total</p>
        </div>
      </div>
    </div>
  );
}

function skeletonStyle(width: number, height: number): React.CSSProperties {
  return {
    width,
    height,
    borderRadius: 'var(--radius)',
    background: 'var(--color-border)',
    animation: 'pulse 1.5s ease-in-out infinite',
  };
}
