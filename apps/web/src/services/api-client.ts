const browserApiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';
const serverApiUrl = process.env.API_INTERNAL_URL ?? browserApiUrl;
export function getApiUrl(): string { return typeof window === 'undefined' ? serverApiUrl : browserApiUrl; }
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
 const response = await fetch(`${getApiUrl()}${path}`, { ...init, headers: { Accept:'application/json','Content-Type':'application/json',...init.headers }, credentials:'include' });
 if (!response.ok) throw new Error(`API request failed: ${response.status}`);
 return response.json() as Promise<T>;
}
