/**
 * Persistent, link-independent download counter.
 *
 * The APK URL changes with every release, so the counter is keyed to a single
 * permanent namespace/key (`tilawatify-app/website-downloads`) on a free public
 * counter service. A localStorage mirror keeps the number alive (and keeps
 * counting this device) even when the endpoint is unreachable.
 */

const NAMESPACE = "tilawatify-app";
const KEY = "website-downloads"; // Permanent — never derived from the APK URL.
const LOCAL_KEY = "tilawatify-download-count";
const EVENT = "tilawatify:download-count";
const BASE_URL = "https://abacus.jasoncameron.dev";

function readLocal(): number {
  try {
    const value = Number(window.localStorage.getItem(LOCAL_KEY));
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function writeLocal(value: number) {
  try {
    window.localStorage.setItem(LOCAL_KEY, String(Math.max(0, Math.floor(value))));
  } catch {
    /* Private browsing can block storage — the remote counter still works. */
  }
}

function emit(value: number) {
  window.dispatchEvent(new CustomEvent<number>(EVENT, { detail: value }));
}

function sanitizeRemote(value: unknown): number {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export async function fetchDownloadCount(): Promise<number> {
  try {
    const response = await fetch(`${BASE_URL}/get/${NAMESPACE}/${KEY}`, {
      cache: "no-store",
    });
    // A 404 simply means nobody has hit the counter yet — start at zero.
    if (response.status === 404) {
      const fallback = readLocal();
      writeLocal(fallback);
      return fallback;
    }
    if (!response.ok) throw new Error("Counter endpoint unavailable");
    const data = await response.json();
    const merged = Math.max(sanitizeRemote(data?.value), readLocal());
    writeLocal(merged);
    return merged;
  } catch {
    // Graceful fallback: keep the last known number and this device's clicks.
    return readLocal();
  }
}

export async function trackDownloadClick(): Promise<number> {
  const local = readLocal() + 1;
  writeLocal(local);
  emit(local); // Instant feedback for every visitor, even offline.
  try {
    const response = await fetch(`${BASE_URL}/hit/${NAMESPACE}/${KEY}`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Counter endpoint unavailable");
    const data = await response.json();
    const merged = Math.max(sanitizeRemote(data?.value), local);
    writeLocal(merged);
    emit(merged);
    return merged;
  } catch {
    // The local increment remains and will merge on the next successful sync.
    return local;
  }
}

export function subscribeDownloadCount(callback: (value: number) => void) {
  const handler = (event: Event) =>
    callback((event as CustomEvent<number>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
