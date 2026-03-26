import React from 'react';
import { FleetEvent } from '../api/fleetApi';

interface Props {
  events: FleetEvent[];
  loading: boolean;
}

const eventColor: Record<string, string> = {
  AUTO_HEAL:      'var(--color-warning)',
  LAUNCH:         'var(--color-healthy)',
  STOP:           'var(--color-stopping)',
  TERMINATE:      'var(--color-danger)',
};

export default function EventLog({ events, loading }: Props) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius)',
      padding: 'var(--space-3)',
      boxShadow: 'var(--shadow)',
    }}>
      <p style={{ fontWeight: 600, fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>
        Event Log
      </p>

      {loading ? (
        [1, 2, 3].map(i => (
          <div key={i} style={{ height: 40, background: 'var(--color-border)', borderRadius: 'var(--radius)', marginBottom: 'var(--space-1)' }} />
        ))
      ) : events.length === 0 ? (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', textAlign: 'center', padding: 'var(--space-3)' }}>
          No events yet
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
          {events.slice(0, 10).map(event => (
            <div key={event.eventId} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px var(--space-2)',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--color-border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                <span style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: eventColor[event.type] ?? 'var(--color-accent)',
                  flexShrink: 0,
                }} />
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{event.type}</span>
                {event.newInstance && (
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    → {event.newInstance}
                  </span>
                )}
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                {new Date(event.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
