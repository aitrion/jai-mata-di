import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/db/users";
import { createOTP } from "@/lib/db/otp";
import { sendOTPEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
	try {
		const { email } = await req.json();

		if (!email) {
			return NextResponse.json({ error: "Email is required" }, { status: 400 });
		}

		// Check if user exists
		const user = await getUserByEmail(email);
		if (!user) {
			return NextResponse.json({ error: "User not found" }, { status: 404 });
		}

		// Generate and send OTP
		const otp = await createOTP(email);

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
		console.error("Send OTP error:", error);
		return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
	}
}

