import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface Session {
  token: string | null;
  setToken: (token: string | null) => void;
}

export const useSession = create<Session>()(
  persist(
    set => ({ token: null, setToken: token => set({ token }) }),
    { name: 'kiyumoo-admin', storage: createJSONStorage(() => sessionStorage) },
  ),
);

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = useSession.getState().token;
  const res = await fetch(`/v1${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) useSession.getState().setToken(null);
    const msg = json?.message;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : (msg ?? `Request failed (${res.status})`));
  }
  return json as T;
}

export function useGet<T>(path: string, enabled = true) {
  return useQuery({ queryKey: [path], queryFn: () => api<T>(path), enabled });
}

export function useSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path, method, body }: { path: string; method: string; body?: unknown }) =>
      api(path, method, body),
    onSuccess: () => qc.invalidateQueries(),
    onError: (e: Error) => window.alert(e.message),
  });
}

export interface Me {
  id: string;
  superadmin: boolean;
  role: string | null;
  permissions: string[];
}

export const can = (me: Me, permission: string) => me.superadmin || me.permissions.includes(permission);

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const date = (iso: string) => new Date(iso).toLocaleDateString('en-PK', { dateStyle: 'medium' });
