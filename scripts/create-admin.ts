/**
 * Script to create the first admin user, and/or save the admin's phone number so the admin can
 * log in with the phone number too.
 * Run with: npx tsx --env-file=.env.local scripts/create-admin.ts
 *
 *   ADMIN_EMAIL, ADMIN_PASSWORD  the admin login (the password is only used when creating it)
 *   ADMIN_PHONE                  optional: 10-digit phone number for logging in by phone
 */

import { createUser, getUserByEmail, updateUser } from "../lib/db/users";
import { phone as asPhone } from "../lib/validate";

/** Saves ADMIN_PHONE on the admin login, if it was given. */
async function savePhone(email: string) {
	const raw = process.env.ADMIN_PHONE;
	if (!raw) return;
	const phone = asPhone(raw);
	if (!phone) {
		console.error("ADMIN_PHONE must be a 10-digit phone number.");
		process.exit(1);
	}
	const admin = await getUserByEmail(email);
	if (!admin || admin.role !== "admin") {
		console.error(`No admin login with the email ${email}.`);
		process.exit(1);
	}
	await updateUser(admin.id, { phone });
	console.log(`📱 Phone ${phone} saved: the admin can now log in with it too.`);
}

async function main() {
	// No built-in defaults: a guessable admin login must never reach production.
	const email = process.env.ADMIN_EMAIL;
	const password = process.env.ADMIN_PASSWORD;
	if (!email) {
		console.error("Set ADMIN_EMAIL (and ADMIN_PASSWORD to create the admin, or ADMIN_PHONE to save its phone number).");
		process.exit(1);
	}

	// The admin exists already: only the phone number can be saved here (no password needed).
	if (await getUserByEmail(email)) {
		console.log("ℹ️  Admin user already exists.");
		await savePhone(email);
		process.exit(0);
	}

	if (!password || password.length < 10) {
		console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) before running this script.");
		process.exit(1);
	}

	try {
		await createUser({
			email,
			password,
			role: "admin",
			name: "Admin User",
		});

		// Verify email for admin
		await import("../lib/db/users").then(({ verifyUserEmail }) => verifyUserEmail(email));

		console.log("✅ Admin user created successfully!");
		console.log(`Email: ${email}`);
		await savePhone(email);
		console.log("\nYou can now login with these credentials.");
		process.exit(0);
	} catch (error) {
		if (error instanceof Error && error.message.includes("already exists")) {
			console.log("ℹ️  Admin user already exists.");
			await savePhone(email);
			process.exit(0);
		}
		console.error("❌ Error creating admin:", error);
		process.exit(1);
	}
}

main();

