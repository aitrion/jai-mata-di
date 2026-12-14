import { randomInt, timingSafeEqual } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

/** What a code is for, so a sign-up code can't be used to reset a password (and vice versa). */
export type OTPPurpose = "verify" | "reset" | "change";

export interface OTP {
	id: string;
	email: string;
	code: string;
	purpose?: OTPPurpose;
	attempts?: number;
	expiresAt: string;
	used: boolean;
	createdAt: string;
}

interface OTPDocument extends Omit<OTP, "id"> {
	_id?: ObjectId;
}

const TTL_MS = 10 * 60 * 1000; // codes last 10 minutes
const RESEND_MS = 60 * 1000; // at most one new code per minute per email
const MAX_ATTEMPTS = 5; // wrong guesses before the code is burned

export class OTPRateLimitError extends Error {
	constructor() {
		super("Please wait a minute before asking for another code.");
	}
}

/**
 * Creates a new 6-digit code (cryptographically random) and removes any earlier unused codes
 * for the same email, so only one code is live at a time. Throws OTPRateLimitError when asked
 * again within a minute.
 */
export async function createOTP(email: string, purpose: OTPPurpose = "verify"): Promise<string> {
	const db = await getDb();
	const collection = db.collection<OTPDocument>("otps");
	const addr = email.toLowerCase();
	const now = Date.now();

	const recent = await collection.findOne({ email: addr, createdAt: { $gt: new Date(now - RESEND_MS).toISOString() } });
	if (recent) throw new OTPRateLimitError();

	await collection.deleteMany({ email: addr, used: false });

	const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
	await collection.insertOne({
		email: addr,
		code,
		purpose,
		attempts: 0,
		expiresAt: new Date(now + TTL_MS).toISOString(),
		used: false,
		createdAt: new Date(now).toISOString(),
	});

	// Tidy up: drop used or expired codes for this email.
	await collection.deleteMany({ email: addr, $or: [{ used: true }, { expiresAt: { $lt: new Date(now).toISOString() } }] });
	return code;
}

/**
 * Checks a code. Only plain 6-digit strings are accepted (never an object such as {"$ne": ""}),
 * the comparison is constant-time, and the code is burned after 5 wrong tries.
 */
export async function verifyOTP(email: unknown, code: unknown, purpose: OTPPurpose = "verify"): Promise<boolean> {
	if (typeof email !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) return false;
	const db = await getDb();
	const collection = db.collection<OTPDocument>("otps");

	const otp = await collection.findOne(
		{ email: email.toLowerCase(), used: false, expiresAt: { $gt: new Date().toISOString() } },
		{ sort: { createdAt: -1 } }
	);
	if (!otp || (otp.purpose && otp.purpose !== purpose)) return false;

	const match = otp.code.length === code.length && timingSafeEqual(Buffer.from(otp.code), Buffer.from(code));
	if (!match) {
		const attempts = (otp.attempts ?? 0) + 1;
		await collection.updateOne({ _id: otp._id }, { $set: { attempts, ...(attempts >= MAX_ATTEMPTS ? { used: true } : {}) } });
		return false;
	}

	// Mark used atomically, so the same code can't be redeemed twice in parallel.
	const res = await collection.updateOne({ _id: otp._id, used: false }, { $set: { used: true } });
	return res.modifiedCount === 1;
}
