/**
 * One list of product categories, shared by the home page, the shop filter and the
 * admin product form, so a category link always matches how products are tagged.
 */
export type CategoryInfo = { name: string; icon: string; blurb: string; nameHi?: string; blurbHi?: string };

/** The four big groups shown as cards on the home page. */
export const MAIN_CATEGORIES: CategoryInfo[] = [
	{ name: "Pharma", icon: "💊", blurb: "Tablets, capsules, syrups & injections", nameHi: "फार्मा", blurbHi: "टैबलेट, कैप्सूल, सिरप और इंजेक्शन" },
	{ name: "Medical Devices", icon: "🩺", blurb: "BP monitors, glucometers, nebulisers", nameHi: "मेडिकल उपकरण", blurbHi: "BP मशीन, ग्लूकोमीटर, नेबुलाइज़र" },
	{ name: "Surgical Items", icon: "⚕️", blurb: "Gloves, syringes, dressings & sutures", nameHi: "सर्जिकल सामान", blurbHi: "दस्ताने, सिरिंज, ड्रेसिंग और टांके" },
	{ name: "Consumables", icon: "📦", blurb: "Cotton, bandages, masks & sanitisers", nameHi: "रोज़मर्रा का सामान", blurbHi: "रुई, पट्टी, मास्क और सैनिटाइज़र" },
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

/** Hindi names for the standard categories (display only: links and the API keep the English name). */
const CATEGORY_HI: Record<string, string> = {
	...Object.fromEntries(MAIN_CATEGORIES.map((c) => [c.name, c.nameHi ?? c.name])),
	Antibiotic: "एंटीबायोटिक",
	Analgesic: "दर्द निवारक",
	Antacid: "एंटासिड",
	Antihistamine: "एंटीहिस्टामिन",
	Vitamin: "विटामिन",
	"Diabetic Care": "डायबिटीज़ केयर",
	"Cardiac Care": "हृदय देखभाल",
	Dermatology: "त्वचा देखभाल",
};

/** A category's Hindi name; any category outside the standard list keeps its own name. */
export const categoryHi = (name = ""): string => CATEGORY_HI[canonicalCategory(name)] ?? name;

export const STANDARD_CATEGORIES: string[] = [...MAIN_CATEGORIES.map((c) => c.name), ...THERAPY_CATEGORIES];

/** Case-insensitive match against the standard list, returning its proper spelling. */
export function canonicalCategory(name: string): string {
	const n = name.trim();
	return STANDARD_CATEGORIES.find((c) => c.toLowerCase() === n.toLowerCase()) ?? n;
}
