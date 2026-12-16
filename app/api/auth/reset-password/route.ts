import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, updateUser } from "@/lib/db/users";
import { verifyOTP } from "@/lib/db/otp";
import { email as asEmail, str } from "@/lib/validate";

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const email = asEmail(body?.email);
		const newPassword = str(body?.newPassword, { min: 1, max: 200 });
		if (!email || typeof body?.code !== "string" || !newPassword) {
			return NextResponse.json({ error: "Email, OTP code, and new password are required" }, { status: 400 });
		}
		if (newPassword.length < 6) {
			return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 });
		}

		// Only a real 6-digit code for this email and purpose passes (see verifyOTP).
		if (!(await verifyOTP(email, body.code.trim(), "reset"))) {
			return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
		}

		const user = await getUserByEmail(email);
		if (!user) {
			return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
		}

		// Changing the password also signs out every existing session (see lib/auth/session.ts).
		// The emailed code also proves the email is theirs, and a login the admin made now has a password.
		await updateUser(user.id, { password: newPassword, emailVerified: true, needsPassword: false });
		return NextResponse.json({ ok: true, message: "Password reset successfully. You can now login with your new password." });
	} catch (error) {
		console.error("Reset password error:", error);
		return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
	}
}
