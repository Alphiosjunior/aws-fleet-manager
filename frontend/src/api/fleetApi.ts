import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:8000' });

export interface Instance {
  instanceId: string;
  name: string;
  type: string;
  status: 'healthy' | 'stopped' | 'starting' | 'stopping' | 'terminated';
  state: string;
  publicIp: string;
  launchTime: string;
}

export interface HealthSummary {
  status: 'healthy' | 'degraded' | 'critical';
  summary: {
    healthy: number;
    stopped: number;
    starting: number;
    terminating: number;
    total: number;
  };
}

export interface FleetEvent {
  eventId: string;
  type: string;
  timestamp: string;
  newInstance?: string;
  replacedInstance?: string;
}

export interface MetricDatapoint {
  time: string;
  value: number;
}

export const fleetApi = {
  getInstances: () => api.get<{ instances: Instance[]; total: number }>('/fleet/instances'),
  launchInstances: (count: number) => api.post('/fleet/launch', { instance_type: 't3.micro', count }),
  stopInstance: (id: string) => api.post(`/fleet/stop/${id}`),
  terminateInstance: (id: string) => api.post(`/fleet/terminate/${id}`),
  getMetrics: (id: string) => api.get<{ instanceId: string; datapoints: MetricDatapoint[] }>(`/fleet/metrics/${id}`),
  getHealth: () => api.get<HealthSummary>('/health/'),
  getEvents: () => api.get<{ events: FleetEvent[]; total: number }>('/events/'),
};
