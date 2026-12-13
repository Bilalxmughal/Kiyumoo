export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
}
