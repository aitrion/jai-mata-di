"use client";

import { useSyncExternalStore } from "react";
import { getCookie } from "@/lib/utils/cookies";

export type SignedInRole = "admin" | "user" | null;

// Login and logout always change the page, and the component re-renders then,
// which reads the cookie again. Nothing to subscribe to in between.
const subscribe = () => () => {};

/**
 * Who is signed in, from the display-only "jmd_ui" cookie set at login. Use it only to pick which
 * buttons to show: the pages and APIs behind those buttons check the signed, HttpOnly session.
 * Returns null during server rendering and the first paint, then the real value.
 */
export function useSignedInRole(): SignedInRole {
	const r = useSyncExternalStore(subscribe, () => getCookie("jmd_ui"), () => null);
	return r === "admin" || r === "user" ? r : null;
}
