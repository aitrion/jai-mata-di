const whole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,23,456 (whole rupees) or ₹1,23,456.50 when `paise` is set. */
export const formatRupees = (n: number, paise = false) => (paise ? exact : whole).format(Number.isFinite(n) ? n : 0);

/** "4 Dec" (adds the year when it isn't the current one). */
export function formatDay(key: string, currentYear?: string) {
	if (!key) return "";
	const d = new Date(`${key}T00:00:00Z`);
	if (Number.isNaN(d.getTime())) return key;
	const sameYear = currentYear ? key.slice(0, 4) === currentYear : true;
	return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }), timeZone: "UTC" }).format(d);
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const initials = (name: string) =>
	name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0]?.toUpperCase())
		.join("") || "?";
