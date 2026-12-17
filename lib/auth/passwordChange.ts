import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createOTP, OTPRateLimitError, verifyOTP } from "@/lib/db/otp";
import { updateUser, type User } from "@/lib/db/users";
import { sendOTPEmail } from "@/lib/email";
import { sessionCookies } from "@/lib/auth/session";
import { bad, str } from "@/lib/validate";

/**
 * Changing the password of the logged-in user (a shop or the admin), in two steps:
 *   1. current password → a 6-digit code is emailed to the login email
 *   2. current password + code + new password → changed; every other device is signed out,
 *      this one gets a fresh session cookie.
 */

export async function sendPasswordChangeCode(user: User, body: unknown): Promise<Response> {
	try {
		const current = str((body as { currentPassword?: unknown } | null)?.currentPassword, { min: 1, max: 200 });
		if (!current || !(await bcrypt.compare(current, user.password))) return bad("Your current password is not correct");

		const otp = await createOTP(user.email, "change");
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			try {
				await sendOTPEmail(user.email, otp, "change");
			} catch (emailError) {
				console.error("Email send error:", emailError);
				return bad("Couldn't send the email. Please try again.", 500);
			}
		}

		return Response.json({
			ok: true,
			email: user.email,
			// In development, return the code for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		if (error instanceof OTPRateLimitError) return bad(error.message, 429);
		console.error("Change password OTP error:", error);
		return bad("Something went wrong. Please try again.", 500);
	}
}

export async function changePassword(user: User, body: unknown): Promise<Response> {
	try {
		const b = (body ?? {}) as { currentPassword?: unknown; newPassword?: unknown; code?: unknown };
		const current = str(b.currentPassword, { min: 1, max: 200 });
		const next = str(b.newPassword, { min: 1, max: 200 });
		const code = typeof b.code === "string" ? b.code.trim() : "";

		if (!current || !(await bcrypt.compare(current, user.password))) return bad("Your current password is not correct");
		if (!next || next.length < 6) return bad("The new password must be at least 6 characters long");
		if (next === current) return bad("The new password must be different from the current one");
		if (!(await verifyOTP(user.email, code, "change"))) return bad("The code is wrong or has expired. Ask for a new one.");

		const updated = await updateUser(user.id, { password: next });
		if (!updated) return bad("Couldn't change the password. Please try again.", 500);

		const res = NextResponse.json({ ok: true, message: "Password changed" });
		for (const c of sessionCookies(updated)) res.headers.append("Set-Cookie", c);
		return res;
	} catch (error) {
		console.error("Change password error:", error);
		return bad("Couldn't change the password. Please try again.", 500);
	}
}
