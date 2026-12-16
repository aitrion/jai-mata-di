import { ObjectId, type Document } from "mongodb";
import { getDb } from "./mongodb";
import bcrypt from "bcryptjs";

export type UserRole = "admin" | "user";

export interface User {
	id: string;
	email: string;
	password: string;
	role: UserRole;
	name?: string;
	phone?: string;
	emailVerified: boolean;
	/** Login made by the admin for a shop: no one knows its password until the customer sets one with "Forgot password". */
	needsPassword?: boolean;
	createdAt: string;
	updatedAt: string;
}

interface UserDocument extends Omit<User, "id"> {
	_id?: ObjectId;
}

function userFromDoc(doc: UserDocument): User {
	const { _id, ...rest } = doc;
	return {
		...rest,
		id: _id?.toString() || "",
	};
}

export async function getUserByEmail(email: string): Promise<User | null> {
	const db = await getDb();
	const collection = db.collection<UserDocument>("users");
	const doc = await collection.findOne({ email: email.toLowerCase() });
	return doc ? userFromDoc(doc) : null;
}

export async function getUserById(id: string): Promise<User | null> {
	const db = await getDb();
	const collection = db.collection<UserDocument>("users");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const doc = await collection.findOne({ _id: new ObjectId(id) });
	return doc ? userFromDoc(doc) : null;
}

export async function createUser(data: {
	email: string;
	password: string;
	role?: UserRole;
	name?: string;
	phone?: string;
	needsPassword?: boolean;
}): Promise<User> {
	const db = await getDb();
	const collection = db.collection<UserDocument>("users");

	// Check if user already exists
	const existing = await getUserByEmail(data.email);
	if (existing) {
		throw new Error("User with this email already exists");
	}

	// Hash password
	const hashedPassword = await bcrypt.hash(data.password, 10);

	const now = new Date().toISOString();
	const newUser: UserDocument = {
		email: data.email.toLowerCase(),
		password: hashedPassword,
		role: data.role || "user",
		name: data.name,
		phone: data.phone,
		emailVerified: false,
		...(data.needsPassword ? { needsPassword: true } : {}),
		createdAt: now,
		updatedAt: now,
	};

	const result = await collection.insertOne(newUser);
	return userFromDoc({ ...newUser, _id: result.insertedId });
}

export async function verifyPassword(email: string, password: string): Promise<User | null> {
	const user = await getUserByEmail(email);
	if (!user) return null;

	const isValid = await bcrypt.compare(password, user.password);
	return isValid ? user : null;
}

export async function updateUser(id: string, updates: Partial<Omit<User, "id" | "createdAt">>): Promise<User | null> {
	const db = await getDb();
	const collection = db.collection<UserDocument>("users");

	if (!ObjectId.isValid(id)) {
		return null;
	}

	const updateDoc: Document = {
		...updates,
		updatedAt: new Date().toISOString(),
	};

	// Hash password if it's being updated
	if (updates.password) {
		updateDoc.password = await bcrypt.hash(updates.password, 10);
	}

	const result = await collection.findOneAndUpdate(
		{ _id: new ObjectId(id) },
		{ $set: updateDoc },
		{ returnDocument: "after" }
	);

	return result ? userFromDoc(result) : null;
}

export async function verifyUserEmail(email: string): Promise<boolean> {
	const db = await getDb();
	const collection = db.collection<UserDocument>("users");

	const result = await collection.updateOne(
		{ email: email.toLowerCase() },
		{ $set: { emailVerified: true, updatedAt: new Date().toISOString() } }
	);

	return result.modifiedCount > 0;
}

