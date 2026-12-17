/**
 * NDA lock (Ben Dec 16): the past engineering pages (Roblox, Meta, Oculus)
 * sit behind a second password, separate from the site password.
 *
 * The password lives only in the NDA_PASSWORD environment variable (set in
 * Vercel), never in the code. The cookie holds a SHA-256 of it, so it can't
 * be forged without knowing the password, and changing the password locks
 * everyone out again. With no NDA_PASSWORD set the lock stays shut.
 */
export const NDA_COOKIE = "bh-nda";

/** Pages behind the lock: each path and everything under it. */
export const NDA_PATHS = ["/roblox", "/meta", "/oculus"];

export function isNdaPath(pathname: string) {
  return NDA_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** The cookie value for the current password, or null when none is set. */
export async function ndaToken(): Promise<string | null> {
  const password = process.env.NDA_PASSWORD;
  return password ? ndaTokenFor(password) : null;
}

/** The cookie value a given password would earn. */
export async function ndaTokenFor(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`bh-nda:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
