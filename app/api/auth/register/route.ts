import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/db/users";
import { createShop } from "@/lib/db/shops";
import { createOTP } from "@/lib/db/otp";
import { sendOTPEmail } from "@/lib/email";
import { email as asEmail, gstin, phone as asPhone, str } from "@/lib/validate";

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const email = asEmail(body?.email);
		const password = str(body?.password, { min: 1, max: 200 });
		const name = str(body?.name, { min: 2, max: 120 });
		const phone = asPhone(body?.phone);
		const address = str(body?.address, { min: 3, max: 500 });
		const gst_number = gstin(body?.gst_number);

		if (!email || !password) {
			return NextResponse.json({ error: "Enter a valid email and password" }, { status: 400 });
		}
		if (password.length < 6) {
			return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 });
		}
		if (!name || !phone || !address) {
			return NextResponse.json({ error: "Shop name, a valid phone number and address are required" }, { status: 400 });
		}
		if (gst_number === null) {
			return NextResponse.json({ error: "GSTIN should be 15 characters, e.g. 10ABCDE1234F1Z5" }, { status: 400 });
		}

		// Create user (email not verified yet)
		const user = await createUser({
			email,
			password,
			name,
			phone,
			role: "user",
		});

		// Create shop entry linked to user
		try {
			await createShop({
				name: name,
				owner_name: name, // Use name as owner name if not provided separately
				phone: phone,
				address: address,
				gst_number: gst_number || undefined,
				userId: user.id,
				email: email,
			});
		} catch (shopError) {
			console.error("Error creating shop:", shopError);
			// Continue even if shop creation fails - user is still created
		}

		// Generate and send OTP
		const otp = await createOTP(email, "verify");
		
		// Send email (only if email credentials are configured)
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			try {
				await sendOTPEmail(email, otp);
			} catch (emailError) {
				console.error("Email send error:", emailError);
				// Continue even if email fails - OTP is still in database
			}
		}

		return NextResponse.json({
			ok: true,
			message: "Registration successful. Please verify your email with the OTP sent to your inbox.",
			// In development, return OTP for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		console.error("Registration error:", error);
		const duplicate = (error as { code?: number })?.code === 11000; // unique index on users.email
		if (duplicate || (error instanceof Error && error.message.includes("already exists"))) {
			return NextResponse.json({ error: "An account with this email already exists. Try logging in or resetting your password." }, { status: 409 });
		}
		return NextResponse.json({ error: "Failed to register user" }, { status: 500 });
	}
}

