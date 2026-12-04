import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db/users";
import { createOTP, OTPRateLimitError } from "@/lib/db/otp";
import { email as asEmail } from "@/lib/validate";
import { sendOTPEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const email = asEmail(body?.email);
		if (!email) {
			return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
		}

		// Check if user exists
		const user = await getUserByEmail(email);
		if (!user || user.emailVerified) {
			// Same answer either way, so this can't be used to find out who has an account.
			return NextResponse.json({ ok: true, message: "If this email needs verifying, a new code has been sent." });
		}

		// Generate and send OTP
		const otp = await createOTP(email, "verify");

		// Send email (only if email credentials are configured)
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			try {
				await sendOTPEmail(email, otp);
			} catch (emailError) {
				console.error("Email send error:", emailError);
				return NextResponse.json(
					{ error: "Failed to send email. Please try again." },
					{ status: 500 }
				);
			}
		}

		return NextResponse.json({
			ok: true,
			message: "OTP sent to your email",
			// In development, return OTP for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		if (error instanceof OTPRateLimitError) return NextResponse.json({ error: error.message }, { status: 429 });
		console.error("Send OTP error:", error);
		return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
	}
}

