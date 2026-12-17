import { NextRequest } from "next/server";
import { requireCustomer } from "../_guard";
import { changePassword } from "@/lib/auth/passwordChange";

/**
 * Step 2 of changing the password: current password + emailed code + new password.
 * Changing the password signs out every other device; this one gets a fresh session cookie.
 */
export async function POST(req: NextRequest) {
	const me = await requireCustomer();
	if (me instanceof Response) return me;
	return changePassword(me.user, await req.json().catch(() => null));
}
