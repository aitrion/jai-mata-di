import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookies } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
	// The header's logout is a plain <form> post: send the browser home instead of showing JSON.
	const isFormPost = !req.headers.get("content-type")?.includes("application/json") && req.headers.get("accept")?.includes("text/html");
	const res = isFormPost ? NextResponse.redirect(new URL("/", req.url), 303) : NextResponse.json({ ok: true, redirect: "/" });
	for (const c of clearSessionCookies()) res.headers.append("Set-Cookie", c);
	return res;
}
