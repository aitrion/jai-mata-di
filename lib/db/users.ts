import { ObjectId, type Document } from "mongodb";
import { getDb } from "./mongodb";
import bcrypt from "bcryptjs";
import { phoneKey } from "./shops";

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

/**
 * Logins that go with a phone number: a login whose own phone matches, or the login of a shop
 * whose phone matches (the shop's phone is the one the admin and the shop keep up to date).
 * "+91 87898 53926", "087898-53926" and "8789853926" are the same number. One number can belong
 * to several logins (e.g. one owner with two shops), so this returns all of them.
 */
export async function getUsersByPhone(phone: string): Promise<User[]> {
	const key = phoneKey(phone);
	if (key.length !== 10) return [];
	const db = await getDb();
	const [users, shops] = await Promise.all([
		db.collection<UserDocument>("users").find({ phone: { $exists: true, $ne: "" } }, { projection: { phone: 1 } }).toArray(),
		db.collection("shops").find({ userId: { $exists: true, $ne: "" } }, { projection: { phone: 1, userId: 1 } }).toArray(),
	]);
	const ids = new Set<string>();
	for (const u of users) if (u.phone && phoneKey(u.phone) === key) ids.add(u._id.toString());
	for (const s of shops) if (typeof s.userId === "string" && phoneKey(String(s.phone ?? "")) === key) ids.add(s.userId);
	const objectIds = [...ids].filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
	if (objectIds.length === 0) return [];
	const docs = await db.collection<UserDocument>("users").find({ _id: { $in: objectIds } }).toArray();
	return docs.map(userFromDoc);
}

export type LoginResult =
	| { user: User }
	/** No login matched, or the password was wrong. */
	| { error: "invalid" }
	/** The login exists but nobody has set its password yet (made by the admin for a shop). */
	| { error: "needs-password" }
	/** The phone number and password fit more than one login: log in with the email instead. */
	| { error: "ambiguous" };

/**
 * Checks a login typed as an email or a phone number, with its password. For a phone number the
 * password decides which of the number's logins it is.
 */
export async function verifyLogin(identifier: { email: string } | { phone: string }, password: string): Promise<LoginResult> {
	const candidates = "email" in identifier ? [await getUserByEmail(identifier.email)].filter((u): u is User => !!u) : (await getUsersByPhone(identifier.phone)).slice(0, 10);
	const matches: User[] = [];
	for (const u of candidates) if (await bcrypt.compare(password, u.password)) matches.push(u);
	if (matches.length === 1) return { user: matches[0] };
	if (matches.length > 1) return { error: "ambiguous" };
	return candidates.some((u) => u.needsPassword) ? { error: "needs-password" } : { error: "invalid" };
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

