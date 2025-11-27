import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/db/users";
import { createShop } from "@/lib/db/shops";
import { createOTP } from "@/lib/db/otp";
import { sendOTPEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
	try {
		const { email, password, name, phone, address, gst_number } = await req.json();

		if (!email || !password) {
			return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
		}

		if (!name || !phone || !address) {
			return NextResponse.json({ error: "Shop name, phone, and address are required" }, { status: 400 });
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
		const otp = await createOTP(email);
		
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
			userId: user.id,
			// In development, return OTP for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		console.error("Registration error:", error);
		if (error instanceof Error && error.message.includes("already exists")) {
			return NextResponse.json({ error: error.message }, { status: 409 });
		}
		return NextResponse.json({ error: "Failed to register user" }, { status: 500 });
	}
}

