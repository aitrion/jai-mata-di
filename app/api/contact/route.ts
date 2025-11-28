import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
	try {
		const contentType = req.headers.get("content-type") || "";
		let payload: any = {};
		if (contentType.includes("application/json")) {
			payload = await req.json();
		} else if (contentType.includes("application/x-www-form-urlencoded")) {
			const form = await req.formData();
			payload = Object.fromEntries(form.entries());
		}
		if (!payload.name || !payload.email || !payload.message) {
			return NextResponse.json({ error: "Missing fields" }, { status: 400 });
		}

		// Use nodemailer with server-side credentials (private, not NEXT_PUBLIC_)
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			const transporter = nodemailer.createTransport({
				host: process.env.SMTP_HOST || "smtp.gmail.com",
				port: Number(process.env.SMTP_PORT) || 587,
				secure: false,
				auth: {
					user: process.env.APP_EMAIL_ID,
					pass: process.env.APP_EMAIL_PWD,
				},
			});

			const mailOptions = {
				from: `"${process.env.EMAIL_FROM_NAME || 'Jai Mata Di Enterprises'}" <${process.env.EMAIL_FROM || process.env.APP_EMAIL_ID}>`,
				to: process.env.CONTACT_EMAIL || process.env.APP_EMAIL_ID,
				replyTo: payload.email,
				subject: `Contact Form: ${payload.name}`,
				html: `
					<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
						<h2 style="color: #A0241E;">New Contact Form Submission</h2>
						<p><strong>Name:</strong> ${payload.name}</p>
						<p><strong>Email:</strong> ${payload.email}</p>
						<p><strong>Message:</strong></p>
						<div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
							${payload.message.replace(/\n/g, "<br>")}
						</div>
						<hr style="border: none; border-top: 1px solid #E5C89E; margin: 20px 0;">
						<p style="color: #7f5539; font-size: 12px;">Jai Mata Di Enterprises - Medical Wholesaler</p>
					</div>
				`,
			};

			await transporter.sendMail(mailOptions);
			return NextResponse.json({ ok: true, message: "Message sent successfully" }, { status: 200 });
		}

		// Fallback: If email is not configured, return success (mock behavior for development)
		console.log("Contact form submission (email not configured):", payload);
		return NextResponse.json({ ok: true, message: "Message received (email service not configured)" }, { status: 200 });
	} catch (error) {
		console.error("Contact form error:", error);
		return NextResponse.json({ error: "Failed to send message. Please try again later." }, { status: 500 });
	}
}


