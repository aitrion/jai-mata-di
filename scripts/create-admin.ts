/**
 * Script to create the first admin user
 * Run with: npx tsx scripts/create-admin.ts
 */

import { createUser } from "../lib/db/users";

async function main() {
	// No built-in defaults: a guessable admin login must never reach production.
	const email = process.env.ADMIN_EMAIL;
	const password = process.env.ADMIN_PASSWORD;
	if (!email || !password || password.length < 10) {
		console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) before running this script.");
		process.exit(1);
	}

	try {
		const user = await createUser({
			email,
			password,
			role: "admin",
			name: "Admin User",
		});

		// Verify email for admin
		await import("../lib/db/users").then(({ verifyUserEmail }) => verifyUserEmail(email));

		console.log("✅ Admin user created successfully!");
		console.log(`Email: ${email}`);
		console.log("\nYou can now login with these credentials.");
		process.exit(0);
	} catch (error) {
		if (error instanceof Error && error.message.includes("already exists")) {
			console.log("ℹ️  Admin user already exists.");
			process.exit(0);
		}
		console.error("❌ Error creating admin:", error);
		process.exit(1);
	}
}

main();

