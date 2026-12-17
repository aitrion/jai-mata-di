/**
 * Small input checks for API routes. JSON bodies are untrusted: a field can be an object such as
 * {"$ne": ""} (a MongoDB operator), an array or a number, so always check the type before using it.
 */

/** A trimmed string, or null when the value isn't a string or is outside the length limits. */
export function str(v: unknown, { min = 1, max = 500 }: { min?: number; max?: number } = {}): string | null {
	if (typeof v !== "string") return null;
	const s = v.trim();
	return s.length >= min && s.length <= max ? s : null;
}

/** Optional string: undefined/null/"" → "", otherwise same rules as `str`. */
export function optStr(v: unknown, max = 500): string | null {
	if (v === undefined || v === null || v === "") return "";
	return str(v, { min: 0, max });
}

export function email(v: unknown): string | null {
	const s = str(v, { min: 3, max: 254 });
	return s && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s.toLowerCase() : null;
}

/** Indian mobile/landline: 10–13 digits once spaces, dashes and a leading + are removed. */
export function phone(v: unknown): string | null {
	const s = typeof v === "number" ? String(v) : str(v, { min: 10, max: 20 });
	if (!s) return null;
	const digits = s.replace(/[\s()-]/g, "").replace(/^\+/, "");
	return /^\d{10,13}$/.test(digits) ? s.trim() : null;
}

/** 15-character GSTIN, upper-cased; "" when not given; null when given but malformed. */
export function gstin(v: unknown): string | null {
	if (v === undefined || v === null || v === "") return "";
	const s = str(v, { min: 15, max: 15 })?.toUpperCase();
	return s && /^\d{2}[A-Z0-9]{13}$/.test(s) ? s : null;
}

/** A finite number ≥ min (default 0), accepting numeric strings; null otherwise. */
export function num(v: unknown, { min = 0, max = 1e9, integer = false }: { min?: number; max?: number; integer?: boolean } = {}): number | null {
	if (v === null || v === undefined || v === "" || typeof v === "boolean" || typeof v === "object") return null;
	const n = Number(v);
	if (!Number.isFinite(n) || n < min || n > max) return null;
	if (integer && !Number.isInteger(n)) return null;
	return n;
}

/**
 * A month as "YYYY-MM" (a full date such as "2026-12-14" keeps its month); "" when not given;
 * null when given but not a month.
 */
export function month(v: unknown): string | null {
	if (v === undefined || v === null || v === "") return "";
	if (typeof v !== "string") return null;
	const m = /^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?$/.exec(v.trim());
	return m ? `${m[1]}-${m[2]}` : null;
}

export const bad = (error: string, status = 400) => Response.json({ error }, { status });
