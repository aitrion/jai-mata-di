import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/db/otp";
import { verifyUserEmail } from "@/lib/db/users";
import { email as asEmail } from "@/lib/validate";

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const email = asEmail(body?.email);
		if (!email || typeof body?.code !== "string") {
			return NextResponse.json({ error: "Email and OTP code are required" }, { status: 400 });
		}

		if (!(await verifyOTP(email, body.code.trim(), "verify"))) {
			return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
		}

		await verifyUserEmail(email);
		return NextResponse.json({ ok: true, message: "Email verified successfully" });
	} catch (error) {
		console.error("Verify OTP error:", error);
		return NextResponse.json({ error: "Failed to verify OTP" }, { status: 500 });
	}
}
