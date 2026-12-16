import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { createUser, getUserByEmail, getUserById, updateUser } from "./users";
import { getShopByUserId } from "./shops";
import type { Shop } from "../types";

/**
 * Customer logins for shops the admin adds by hand.
 *
 * The admin types the customer's email on the shop form. That makes a login for the email (with a
 * random password nobody knows) and links it to the shop. The customer then uses "Forgot password"
 * on the Account page: a code goes to the email, they set their own password and log in to see the
 * shop's bills, khata and orders. The admin never sets or sees the password.
 */

export type LoginPlan =
	/** Nothing to do: no email, or the email is already this shop's login. */
	| { action: "none"; userId?: string; email?: string }
	/** Make a new login for this email. */
	| { action: "create"; email: string }
	/** Link a login that exists but has no shop (e.g. its shop was deleted). */
	| { action: "link"; userId: string; email: string }
	/** The shop's login moves to a new email. */
	| { action: "change"; userId: string; email: string };

export type LoginError = { error: string; status: number };

/**
 * Works out what the email on the shop form means, without changing anything yet.
 * `email` is the cleaned address, or "" when the field is empty.
 */
export async function planShopLogin(email: string, shop?: Pick<Shop, "userId" | "email">): Promise<LoginPlan | LoginError> {
	const owner = email ? await getUserByEmail(email) : null;
	const current = shop?.userId ? await getUserById(shop.userId) : null;

	if (current) {
		if (!email) return { error: "This shop has a customer login, so it needs an email. You can change the email but not remove it.", status: 400 };
		if (owner?.id === current.id) return { action: "none", userId: current.id, email };
		if (owner) return { error: "That email is already used by another login. Use a different email.", status: 409 };
		return { action: "change", userId: current.id, email };
	}

	// The shop has no login (or its login was deleted).
	if (!email) return { action: "none" };
	if (!owner) return { action: "create", email };
	if (owner.role === "admin") return { error: "That email belongs to the admin login. Use the customer's own email.", status: 409 };
	const ownShop = await getShopByUserId(owner.id);
	if (ownShop) return { error: `That email already has a login, for the shop "${ownShop.name}". Use a different email.`, status: 409 };
	return { action: "link", userId: owner.id, email };
}

/** Carries out a plan for a shop. Returns the userId and email to store on the shop. */
export async function applyShopLogin(plan: LoginPlan, shop: Pick<Shop, "name" | "phone">): Promise<{ userId?: string; email?: string; created: boolean }> {
	switch (plan.action) {
		case "none":
			return { userId: plan.userId, email: plan.email, created: false };
		case "link":
			return { userId: plan.userId, email: plan.email, created: false };
		case "change":
			// A new address hasn't been confirmed yet: the next "Forgot password" code confirms it.
			await updateUser(plan.userId, { email: plan.email, emailVerified: false });
			return { userId: plan.userId, email: plan.email, created: false };
		case "create": {
			const user = await createUser({
				email: plan.email,
				password: randomBytes(32).toString("base64url"),
				role: "user",
				name: shop.name,
				phone: shop.phone,
				needsPassword: true,
			});
			return { userId: user.id, email: user.email, created: true };
		}
	}
}

/** Removes a login made by applyShopLogin when saving its shop then failed (so the email can be used again). */
export async function undoCreatedLogin(userId: string): Promise<void> {
	if (!ObjectId.isValid(userId)) return;
	const db = await getDb();
	await db.collection("users").deleteOne({ _id: new ObjectId(userId), needsPassword: true });
}

/** A duplicate-email error from the database (two saves raced for the same email). */
export function isDuplicateEmail(error: unknown): boolean {
	return (error as { code?: number })?.code === 11000 || (error instanceof Error && error.message.includes("already exists"));
}
