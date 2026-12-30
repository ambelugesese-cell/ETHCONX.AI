import { useCallback, useEffect, useState } from "react";
import type { SiteTable } from "@/lib/site.functions";

export type QueueItem = {
  clientUuid: string;
  table: SiteTable;
  payload: Record<string, unknown>;
  capturedAt: string;
  projectId: string;
  attempts: number;
  lastError?: string;
};

const KEY = "etconx.site.offline.queue.v1";

function read(): QueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as QueueItem[];
  } catch {
    return [];
  }
}

function write(items: QueueItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("etconx-offline-queue"));
}

export function newClientUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function enqueue(item: Omit<QueueItem, "attempts" | "capturedAt" | "clientUuid"> & { clientUuid?: string; capturedAt?: string }) {
  const items = read();
  const entry: QueueItem = {
    clientUuid: item.clientUuid ?? newClientUuid(),
    table: item.table,
    payload: item.payload,
    projectId: item.projectId,
    capturedAt: item.capturedAt ?? new Date().toISOString(),
    attempts: 0,
  };
  // Duplicate prevention on the device as well
  if (!items.some(i => i.clientUuid === entry.clientUuid)) items.push(entry);
  write(items);
  return entry;
}

export function removeItems(clientUuids: string[]) {
  write(read().filter(i => !clientUuids.includes(i.clientUuid)));
}

export function markFailed(clientUuid: string, message: string) {
  write(read().map(i => (i.clientUuid === clientUuid ? { ...i, attempts: i.attempts + 1, lastError: message } : i)));
}

export function clearQueue() {
  write([]);
}

/** Offline-first queue state + online/offline detection. */
export function useOfflineQueue(projectId: string | null) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [online, setOnline] = useState(true);

  const refresh = useCallback(() => setQueue(read()), []);

  useEffect(() => {
    refresh();
    setOnline(typeof navigator === "undefined" ? true : navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    window.addEventListener("etconx-offline-queue", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
      window.removeEventListener("etconx-offline-queue", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  const pending = projectId ? queue.filter(i => i.projectId === projectId) : queue;
  return { queue: pending, online, refresh };
}

/** Capture the device GPS position, resolving to nulls when unavailable. */
export function getPosition(): Promise<{ latitude: number | null; longitude: number | null }> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return resolve({ latitude: null, longitude: null });
    navigator.geolocation.getCurrentPosition(
      p => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
      () => resolve({ latitude: null, longitude: null }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}

/** Export any record set to a CSV download. */
export function exportCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const esc = (v: unknown) => {
    const s = v == null ? "" : Array.isArray(v) ? v.join(" | ") : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [cols.join(","), ...rows.map(r => cols.map(c => esc(r[c])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
