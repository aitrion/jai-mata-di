import { NextResponse } from "next/server";
import { sendOTPEmail } from "@/lib/email";

/**
 * Test endpoint to verify email configuration in production
 * Visit: https://jmd.aitrion.in/api/test-email?email=your-email@example.com
 * 
 * WARNING: This will send a real email! Use only for testing.
 */
export async function GET(req: Request) {
	try {
		const { searchParams } = new URL(req.url);
		const testEmail = searchParams.get("email");

		if (!testEmail) {
			return NextResponse.json(
				{
					error: "Please provide email parameter: /api/test-email?email=your-email@example.com",
				},
				{ status: 400 }
			);
		}

		// Check environment variables
		const envCheck = {
			APP_EMAIL_ID: !!process.env.APP_EMAIL_ID,
			APP_EMAIL_PWD: !!process.env.APP_EMAIL_PWD,
			SMTP_HOST: process.env.SMTP_HOST || "NOT SET",
			SMTP_PORT: process.env.SMTP_PORT || "NOT SET",
			EMAIL_FROM: process.env.EMAIL_FROM || "NOT SET",
			EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME || "NOT SET",
		};

		// Try to send test email
		const testOTP = "123456";
		await sendOTPEmail(testEmail, testOTP);

		return NextResponse.json({
			success: true,
			message: `Test email sent successfully to ${testEmail}`,
			environment: envCheck,
			timestamp: new Date().toISOString(),
		});
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";

		return NextResponse.json(
			{
				success: false,
				error: errorMessage,
				environment: {
					APP_EMAIL_ID: !!process.env.APP_EMAIL_ID,
					APP_EMAIL_PWD: !!process.env.APP_EMAIL_PWD,
					SMTP_HOST: process.env.SMTP_HOST || "NOT SET",
					SMTP_PORT: process.env.SMTP_PORT || "NOT SET",
				},
				timestamp: new Date().toISOString(),
			},
			{ status: 500 }
		);
	}
}

