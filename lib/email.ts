import nodemailer from "nodemailer";

/**
 * Nodemailer transporter configuration for sending emails
 * Uses SMTP server settings from environment variables with fallback defaults
 * 
 * Configuration:
 * - host: SMTP server hostname (defaults to Gmail SMTP)
 * - port: SMTP server port (defaults to 587 for TLS)
 * - secure: false indicates TLS will be used on port 587
 * - auth: Email credentials from environment variables
 */
const transporter = nodemailer.createTransport({
	host: process.env.SMTP_HOST || "smtp.gmail.com",
	port: Number(process.env.SMTP_PORT) || 587,
	secure: false,
	auth: {
		user: process.env.APP_EMAIL_ID,
		pass: process.env.APP_EMAIL_PWD,
	},
});

/**
 * Sends an OTP (One-Time Password) verification email to the specified recipient
 * 
 * @param email - The recipient's email address
 * @param otp - The OTP code to be sent for verification
 * @throws Error if email credentials are not configured in environment variables
 * 
 * The email includes:
 * - A styled HTML template with company branding
 * - The OTP code displayed prominently
 * - Expiration notice (10 minutes)
 * - Security notice for unsolicited emails
 */
export async function sendOTPEmail(email: string, otp: string, kind: "verify" | "change" = "verify"): Promise<void> {
	// Validate that email credentials are configured
	if (!process.env.APP_EMAIL_ID || !process.env.APP_EMAIL_PWD) {
		throw new Error("Email credentials not configured");
	}

	// Configure email options with HTML template
	const mailOptions = {
		from: `"${process.env.EMAIL_FROM_NAME || 'Jai Mata Di Enterprises'}" <${process.env.EMAIL_FROM || process.env.APP_EMAIL_ID}>`,
		to: email,
		subject: kind === "change" ? "Password change code - Jai Mata Di Enterprises" : "Email Verification - Jai Mata Di Enterprises",
		html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
				<h2 style="color: #A0241E;">${kind === "change" ? "Change your password" : "Email Verification"}</h2>
				<p>${kind === "change" ? "You asked to change your Jai Mata Di Enterprises password." : "Thank you for registering with Jai Mata Di Enterprises!"}</p>
				<p>Your verification code is:</p>
				<div style="background: #F4B645; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
					<h1 style="color: #3A0F0C; margin: 0; font-size: 32px; letter-spacing: 4px;">${otp}</h1>
				</div>
				<p>This code will expire in 10 minutes.</p>
				<p>${kind === "change" ? "If you didn't ask for this, someone may know your password: change it and contact us." : "If you didn't request this code, please ignore this email."}</p>
				<hr style="border: none; border-top: 1px solid #E5C89E; margin: 20px 0;">
				<p style="color: #7f5539; font-size: 12px;">Jai Mata Di Enterprises - Medical Wholesaler</p>
			</div>
		`,
	};

	// Send the email using the configured transporter
	await transporter.sendMail(mailOptions);
}

