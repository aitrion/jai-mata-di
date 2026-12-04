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
		if (!user) {
			// Don't reveal if user exists or not for security
			return NextResponse.json({
				ok: true,
				message: "If an account exists with this email, an OTP has been sent.",
			});
		}

		// Generate and send OTP
		const otp = await createOTP(email, "reset");

		// Send email (only if email credentials are configured)
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			try {
				// Send password reset OTP email
				const mailOptions = {
					from: `"${process.env.EMAIL_FROM_NAME || 'Jai Mata Di Enterprises'}" <${process.env.EMAIL_FROM || process.env.APP_EMAIL_ID}>`,
					to: email,
					subject: "Password Reset - Jai Mata Di Enterprises",
					html: `
						<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
							<h2 style="color: #A0241E;">Password Reset Request</h2>
							<p>You have requested to reset your password for Jai Mata Di Enterprises.</p>
							<p>Your verification code is:</p>
							<div style="background: #F4B645; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
								<h1 style="color: #3A0F0C; margin: 0; font-size: 32px; letter-spacing: 4px;">${otp}</h1>
							</div>
							<p>This code will expire in 10 minutes.</p>
							<p>If you didn't request this password reset, please ignore this email.</p>
							<hr style="border: none; border-top: 1px solid #E5C89E; margin: 20px 0;">
							<p style="color: #7f5539; font-size: 12px;">Jai Mata Di Enterprises - Medical Wholesaler</p>
						</div>
					`,
				};

				const nodemailer = await import("nodemailer");
				const transporter = nodemailer.default.createTransport({
					host: process.env.SMTP_HOST || "smtp.gmail.com",
					port: Number(process.env.SMTP_PORT) || 587,
					secure: false,
					auth: {
						user: process.env.APP_EMAIL_ID,
						pass: process.env.APP_EMAIL_PWD,
					},
				});

				await transporter.sendMail(mailOptions);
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
			message: "If an account exists with this email, an OTP has been sent.",
			// In development, return OTP for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		if (error instanceof OTPRateLimitError) return NextResponse.json({ error: error.message }, { status: 429 });
		console.error("Forgot password error:", error);
		return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
	}
}

