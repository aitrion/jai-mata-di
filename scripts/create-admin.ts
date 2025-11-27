/**
 * Script to create the first admin user
 * Run with: npx tsx scripts/create-admin.ts
 */

import { createUser } from "../lib/db/users";

async function main() {
	const email = process.env.ADMIN_EMAIL || "admin@demo.com";
	const password = process.env.ADMIN_PASSWORD || "demo123";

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
		console.log(`Password: ${password}`);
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

