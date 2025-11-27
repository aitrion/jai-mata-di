import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, updateUser } from "@/lib/db/users";
import { verifyOTP } from "@/lib/db/otp";

export async function POST(req: NextRequest) {
	try {
		const { email, code, newPassword } = await req.json();

		if (!email || !code || !newPassword) {
			return NextResponse.json(
				{ error: "Email, OTP code, and new password are required" },
				{ status: 400 }
			);
		}

		if (newPassword.length < 6) {
			return NextResponse.json(
				{ error: "Password must be at least 6 characters long" },
				{ status: 400 }
			);
		}

		// Verify OTP
		const isValid = await verifyOTP(email, code);

		if (!isValid) {
			return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
		}

		// Check if user exists
		const user = await getUserByEmail(email);
		if (!user) {
			return NextResponse.json({ error: "User not found" }, { status: 404 });
		}

		// Update password
		await updateUser(user.id, { password: newPassword });

		return NextResponse.json({
			ok: true,
			message: "Password reset successfully. You can now login with your new password.",
		});
	} catch (error) {
		console.error("Reset password error:", error);
		return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
	}
}

