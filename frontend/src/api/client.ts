import type { BranchRequest, BranchResult, Comparison, ErrorResponse, FixtureRequest, Presets, ScenarioConfig } from './schema';

async function request<T>(path: string, payload?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, payload && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    const detail: ErrorResponse | null = await response.json().catch(() => null);
    throw new Error(detail?.error?.message ?? `The server returned HTTP ${response.status}.`);
  }
  return response.json() as Promise<T>;
}

export const getPresets = () => request<Presets>('/api/v1/presets');
export const compare = (config: ScenarioConfig | FixtureRequest, signal?: AbortSignal) => request<Comparison>('/api/v1/runs', config, signal);
export const fork = (payload: BranchRequest, signal?: AbortSignal) => request<BranchResult>('/api/v1/branches', payload, signal);
