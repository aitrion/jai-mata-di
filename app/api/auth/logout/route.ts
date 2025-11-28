import { NextResponse } from "next/server";

export async function POST() {
	const isProduction = process.env.NODE_ENV === "production";
	const secureFlag = isProduction ? "Secure; " : "";
	const headers = new Headers();
	headers.append("Set-Cookie", `role=; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=0`);
	headers.append("Set-Cookie", `userId=; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=0`);
	headers.append("Set-Cookie", `auth_token=; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=0`);
	return NextResponse.json({ ok: true, redirect: "/" }, { status: 200, headers });
}


