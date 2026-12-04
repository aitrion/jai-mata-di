/**
 * One list of product categories, shared by the home page, the shop filter and the
 * admin product form, so a category link always matches how products are tagged.
 */
export type CategoryInfo = { name: string; icon: string; blurb: string };

/** The four big groups shown as cards on the home page. */
export const MAIN_CATEGORIES: CategoryInfo[] = [
	{ name: "Pharma", icon: "💊", blurb: "Tablets, capsules, syrups & injections" },
	{ name: "Medical Devices", icon: "🩺", blurb: "BP monitors, glucometers, nebulisers" },
	{ name: "Surgical Items", icon: "⚕️", blurb: "Gloves, syringes, dressings & sutures" },
	{ name: "Consumables", icon: "📦", blurb: "Cotton, bandages, masks & sanitisers" },
];

/** Therapy areas a medicine can also be tagged with. */
export const THERAPY_CATEGORIES: string[] = [
	"Antibiotic",
	"Analgesic",
	"Antacid",
	"Antihistamine",
	"Vitamin",
	"Diabetic Care",
	"Cardiac Care",
	"Dermatology",
];

export const STANDARD_CATEGORIES: string[] = [...MAIN_CATEGORIES.map((c) => c.name), ...THERAPY_CATEGORIES];

/** Case-insensitive match against the standard list, returning its proper spelling. */
export function canonicalCategory(name: string): string {
	const n = name.trim();
	return STANDARD_CATEGORIES.find((c) => c.toLowerCase() === n.toLowerCase()) ?? n;
}
