import { auth } from "@/firebase/firebase";

/** Every answer from the backend has this shape. */
export type Reply<T> = { success: true; data: T } | { success: false; message: string };

export const UNREACHABLE = "We could not reach the race server. Try again in a moment.";

const TIMEOUT_MS = 10_000;

/** Address of the backend. Empty in development, where Vite passes requests on. */
export const SERVER_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

/** A fresh Firebase token, which tells the server who is asking. */
export const getToken = async () => (await auth.currentUser?.getIdToken()) ?? "";

/** Gets data from the backend. Fails with a message that can be shown to the person. */
export async function apiGet<T>(path: string): Promise<T> {
  let reply: Reply<T>;
  try {
    const res = await fetch(SERVER_URL + path, {
      headers: { Authorization: `Bearer ${await getToken()}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    reply = (await res.json()) as Reply<T>;
  } catch {
    // Offline, too slow, or a proxy answered with something that is not JSON.
    throw new Error(UNREACHABLE);
  }
  if (!reply.success) throw new Error(reply.message);
  return reply.data;
}
