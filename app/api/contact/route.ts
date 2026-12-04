import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { email as asEmail, str } from "@/lib/validate";

/** Escape text before putting it into the email's HTML. */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Light per-visitor throttle (per server instance): 5 messages per 10 minutes.
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
	const now = Date.now();
	const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
	recent.push(now);
	hits.set(ip, recent);
	if (hits.size > 5000) hits.clear();
	return recent.length > 5;
}

export async function POST(req: NextRequest) {
	try {
		const contentType = req.headers.get("content-type") || "";
		let payload: Record<string, unknown> = {};
		if (contentType.includes("application/json")) {
			payload = await req.json();
		} else if (contentType.includes("application/x-www-form-urlencoded")) {
			const form = await req.formData();
			payload = Object.fromEntries(form.entries());
		}
		const name = str(payload.name, { min: 1, max: 120 });
		const email = asEmail(payload.email);
		const message = str(payload.message, { min: 1, max: 5000 });
		if (!name || !email || !message) {
			return NextResponse.json({ error: "Please fill in your name, a valid email and a message." }, { status: 400 });
		}
		const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
		if (tooMany(ip)) {
			return NextResponse.json({ error: "Too many messages. Please try again in a few minutes, or call us." }, { status: 429 });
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
				replyTo: email,
				subject: `Contact Form: ${name.replace(/[\r\n]+/g, " ")}`,
				html: `
					<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
						<h2 style="color: #A0241E;">New Contact Form Submission</h2>
						<p><strong>Name:</strong> ${esc(name)}</p>
						<p><strong>Email:</strong> ${esc(email)}</p>
						<p><strong>Message:</strong></p>
						<div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
							${esc(message).replace(/\n/g, "<br>")}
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
		console.log("Contact form submission (email not configured) from", email);
		return NextResponse.json({ ok: true, message: "Message received (email service not configured)" }, { status: 200 });
	} catch (error) {
		console.error("Contact form error:", error);
		return NextResponse.json({ error: "Failed to send message. Please try again later." }, { status: 500 });
	}
}


