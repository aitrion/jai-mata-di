import { NextRequest, NextResponse } from "next/server";
import { verifyOTP, getLatestOTP } from "@/lib/db/otp";
import { verifyUserEmail } from "@/lib/db/users";

export async function POST(req: NextRequest) {
	try {
		const { email, code } = await req.json();

		if (!email || !code) {
			return NextResponse.json({ error: "Email and OTP code are required" }, { status: 400 });
		}

		const isValid = await verifyOTP(email, code);

		if (!isValid) {
			return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
		}

		// Verify user email
		await verifyUserEmail(email);

		return NextResponse.json({
			ok: true,
			message: "Email verified successfully",
		});
	} catch (error) {
		console.error("Verify OTP error:", error);
		return NextResponse.json({ error: "Failed to verify OTP" }, { status: 500 });
	}
}

