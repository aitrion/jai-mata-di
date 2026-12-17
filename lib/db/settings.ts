import { getDb } from "./mongodb";
import { DEFAULT_BUSINESS, type BusinessProfile } from "../business";

/** Settings live in one collection, one document per kind ("business", …). */
const COLLECTION = "settings";
type SettingsDoc = { _id: string; updatedAt?: string; updatedBy?: string } & Partial<BusinessProfile>;

/** The business details for bills: the saved ones, or the original details until Settings is saved. */
export async function getBusinessProfile(): Promise<BusinessProfile> {
	const db = await getDb();
	const doc = await db.collection<SettingsDoc>(COLLECTION).findOne({ _id: "business" });
	if (!doc) return DEFAULT_BUSINESS;
	return {
		name: doc.name ?? DEFAULT_BUSINESS.name,
		tagline: doc.tagline ?? DEFAULT_BUSINESS.tagline,
		proprietor: doc.proprietor ?? DEFAULT_BUSINESS.proprietor,
		address: doc.address ?? DEFAULT_BUSINESS.address,
		phone: doc.phone ?? DEFAULT_BUSINESS.phone,
		email: doc.email ?? DEFAULT_BUSINESS.email,
		gstin: doc.gstin ?? DEFAULT_BUSINESS.gstin,
	};
}

export async function saveBusinessProfile(profile: BusinessProfile, updatedBy: string): Promise<BusinessProfile> {
	const db = await getDb();
	await db
		.collection<SettingsDoc>(COLLECTION)
		.updateOne({ _id: "business" }, { $set: { ...profile, updatedAt: new Date().toISOString(), updatedBy } }, { upsert: true });
	return profile;
}
