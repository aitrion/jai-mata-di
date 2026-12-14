import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getUserById, type User } from "@/lib/db/users";

/**
 * Signed session cookie.
 *
 * The cookie holds `{ uid, role, pv, exp }` plus an HMAC-SHA256 signature, so it can't be forged or
 * edited (the old setup trusted a plain `userId` + `role` cookie). `pv` is a fingerprint of the user's
 * password hash, so changing/resetting a password logs out every existing session.
 *
 * Secret: SESSION_SECRET if set (recommended), otherwise derived from MONGO_URI, which is already
 * a server-only secret, so deployments keep working without extra setup.
 */

export const SESSION_COOKIE = "jmd_session";
/** Non-secret, readable by the browser: only tells the header which buttons to show. Never trusted. */
export const UI_COOKIE = "jmd_ui";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

type Payload = { uid: string; role: User["role"]; pv: string; exp: number };

function secret(): Buffer {
	const s = process.env.SESSION_SECRET || process.env.MONGO_URI;
	if (!s) throw new Error("SESSION_SECRET (or MONGO_URI) must be set");
	return createHash("sha256").update(`jmd-session-v1:${s}`).digest();
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");
const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

/** Short fingerprint of the stored password hash (changes whenever the password changes). */
const passwordVersion = (user: Pick<User, "password">) => createHash("sha256").update(user.password ?? "").digest("base64url").slice(0, 16);

export function createSessionToken(user: Pick<User, "id" | "role" | "password">): string {
	const payload: Payload = { uid: user.id, role: user.role, pv: passwordVersion(user), exp: Math.floor(Date.now() / 1000) + MAX_AGE };
	const data = b64(JSON.stringify(payload));
	return `${data}.${sign(data)}`;
}

function readToken(token: string | undefined): Payload | null {
	if (!token) return null;
	const [data, sig] = token.split(".");
	if (!data || !sig) return null;
	const expected = Buffer.from(sign(data));
	const given = Buffer.from(sig);
	if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
	try {
		const p = JSON.parse(Buffer.from(data, "base64url").toString()) as Payload;
		if (typeof p.uid !== "string" || typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
		return p;
	} catch {
		return null;
	}
}

/** The logged-in user (re-read from the database), or null. */
export async function getSessionUser(): Promise<User | null> {
	const jar = await cookies();
	const p = readToken(jar.get(SESSION_COOKIE)?.value);
	if (!p) return null;
	const user = await getUserById(p.uid);
	if (!user || passwordVersion(user) !== p.pv) return null;
	return user;
}

export async function getAdminUser(): Promise<User | null> {
	const user = await getSessionUser();
	return user?.role === "admin" ? user : null;
}

/** The logged-in customer (a shop's login, not the admin), or null. */
export async function getCustomerUser(): Promise<User | null> {
	const user = await getSessionUser();
	return user?.role === "user" ? user : null;
}

function cookieAttrs(maxAge: number, httpOnly: boolean) {
	const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
	return `Path=/; SameSite=Lax; Max-Age=${maxAge}${httpOnly ? "; HttpOnly" : ""}${secure}`;
}

/** Set-Cookie header values for a fresh login. */
export function sessionCookies(user: Pick<User, "id" | "role" | "password">): string[] {
	return [
		`${SESSION_COOKIE}=${createSessionToken(user)}; ${cookieAttrs(MAX_AGE, true)}`,
		`${UI_COOKIE}=${user.role === "admin" ? "admin" : "user"}; ${cookieAttrs(MAX_AGE, false)}`,
	];
}

/** Set-Cookie header values that log out (also clears the old pre-signing cookies). */
export function clearSessionCookies(): string[] {
	return [
		`${SESSION_COOKIE}=; ${cookieAttrs(0, true)}`,
		`${UI_COOKIE}=; ${cookieAttrs(0, false)}`,
		`userId=; ${cookieAttrs(0, true)}`,
		`role=; ${cookieAttrs(0, true)}`,
		`auth_token=; ${cookieAttrs(0, true)}`,
	];
}
