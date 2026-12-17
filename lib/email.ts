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
/** Wording of each kind of code email: sign-up, password change, or confirming a new login email. */
const OTP_TEXT = {
	verify: {
		subject: "Email Verification - Jai Mata Di Enterprises",
		heading: "Email Verification",
		intro: "Thank you for registering with Jai Mata Di Enterprises!",
		outro: "If you didn't request this code, please ignore this email.",
	},
	change: {
		subject: "Password change code - Jai Mata Di Enterprises",
		heading: "Change your password",
		intro: "You asked to change your Jai Mata Di Enterprises password.",
		outro: "If you didn't ask for this, someone may know your password: change it and contact us.",
	},
	email: {
		subject: "Confirm your new login email - Jai Mata Di Enterprises",
		heading: "Confirm your new email",
		intro: "This email address is being set as the login email of a Jai Mata Di Enterprises account.",
		outro: "If you didn't ask for this, please ignore this email: nothing will change.",
	},
} as const;

export async function sendOTPEmail(email: string, otp: string, kind: keyof typeof OTP_TEXT = "verify"): Promise<void> {
	const text = OTP_TEXT[kind];
	// Validate that email credentials are configured
	if (!process.env.APP_EMAIL_ID || !process.env.APP_EMAIL_PWD) {
		throw new Error("Email credentials not configured");
	}

	// Configure email options with HTML template
	const mailOptions = {
		from: `"${process.env.EMAIL_FROM_NAME || 'Jai Mata Di Enterprises'}" <${process.env.EMAIL_FROM || process.env.APP_EMAIL_ID}>`,
		to: email,
		subject: text.subject,
		html: `
			<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
				<h2 style="color: #A0241E;">${text.heading}</h2>
				<p>${text.intro}</p>
				<p>Your verification code is:</p>
				<div style="background: #F4B645; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
					<h1 style="color: #3A0F0C; margin: 0; font-size: 32px; letter-spacing: 4px;">${otp}</h1>
				</div>
				<p>This code will expire in 10 minutes.</p>
				<p>${text.outro}</p>
				<hr style="border: none; border-top: 1px solid #E5C89E; margin: 20px 0;">
				<p style="color: #7f5539; font-size: 12px;">Jai Mata Di Enterprises - Medical Wholesaler</p>
			</div>
		`,
	};

	// Send the email using the configured transporter
	await transporter.sendMail(mailOptions);
}

