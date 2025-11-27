import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export interface OTP {
	id: string;
	email: string;
	code: string;
	expiresAt: string;
	used: boolean;
	createdAt: string;
}

interface OTPDocument extends Omit<OTP, "id"> {
	_id?: ObjectId;
}

function otpFromDoc(doc: OTPDocument): OTP {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export async function createOTP(email: string): Promise<string> {
	const db = await getDb();
	const collection = db.collection<OTPDocument>("otps");

	// Generate 6-digit OTP
	const code = Math.floor(100000 + Math.random() * 900000).toString();

	// Expires in 10 minutes
	const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

	const otp: OTPDocument = {
		email: email.toLowerCase(),
		code,
		expiresAt,
		used: false,
		createdAt: new Date().toISOString(),
	};

	await collection.insertOne(otp);

	// Delete old unused OTPs for this email
	await collection.deleteMany({
		email: email.toLowerCase(),
		used: false,
		expiresAt: { $lt: new Date().toISOString() },
	});

	return code;
}

export async function verifyOTP(email: string, code: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<OTPDocument>("otps");

	const otp = await collection.findOne({
		email: email.toLowerCase(),
		code,
		used: false,
		expiresAt: { $gt: new Date().toISOString() },
	});

	if (!otp) {
		return false;
	}

	// Mark OTP as used
	await collection.updateOne(
		{ _id: otp._id },
		{ $set: { used: true } }
	);

	return true;
}

export async function getLatestOTP(email: string): Promise<OTP | null> {
	const db = await getDb();
	const collection = db.collection<OTPDocument>("otps");

	const doc = await collection.findOne(
		{
			email: email.toLowerCase(),
			used: false,
			expiresAt: { $gt: new Date().toISOString() },
		},
		{ sort: { createdAt: -1 } }
	);

	return doc ? otpFromDoc(doc) : null;
}

