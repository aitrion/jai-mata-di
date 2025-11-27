import { MongoClient, Db, MongoClientOptions } from "mongodb";

const uri = process.env.MONGO_URI?.trim();
const dbName = process.env.MONGO_DB_NAME?.trim();

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

// MongoDB connection options for better reliability
// Optimized for AWS Amplify (longer timeouts, better retry logic)
const mongoOptions: MongoClientOptions = {
	maxPoolSize: 10,
	serverSelectionTimeoutMS: 30000, // Increased for AWS Amplify (30 seconds)
	socketTimeoutMS: 60000, // Increased for AWS Amplify (60 seconds)
	connectTimeoutMS: 30000, // Increased for AWS Amplify (30 seconds)
	retryWrites: true,
	retryReads: true,
	// Add appName for better debugging
	appName: "JaiMataDi-Enterprises",
	// Additional options for AWS Amplify
	compressors: ["zlib"], // Enable compression
	tls: true, // Ensure TLS for mongodb+srv://
	tlsAllowInvalidCertificates: false, // Strict TLS validation
	directConnection: false, // Use SRV records for mongodb+srv://
};

function getMongoClient(): Promise<MongoClient> {
	if (!uri) {
		console.error("[MongoDB] MONGO_URI is not set");
		throw new Error("MONGO_URI environment variable is not set. Please configure it in your deployment environment (AWS Amplify Environment Variables).");
	}

	if (!dbName) {
		console.error("[MongoDB] MONGO_DB_NAME is not set");
		throw new Error("MONGO_DB_NAME environment variable is not set. Please configure it in your deployment environment (AWS Amplify Environment Variables).");
	}

	// Validate URI format
	if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
		console.error("[MongoDB] Invalid URI format:", uri.substring(0, 20) + "...");
		throw new Error("Invalid MongoDB URI format. Must start with mongodb:// or mongodb+srv://");
	}

	// Log connection attempt (without sensitive data)
	console.log("[MongoDB] Attempting connection to:", uri.split("@")[1] || "MongoDB Atlas");
	console.log("[MongoDB] Database name:", dbName);

	if (process.env.NODE_ENV === "development") {
		// In development mode, use a global variable so that the value
		// is preserved across module reloads caused by HMR (Hot Module Replacement).
		let globalWithMongo = global as typeof globalThis & {
			_mongoClientPromise?: Promise<MongoClient>;
		};

		if (!globalWithMongo._mongoClientPromise) {
			client = new MongoClient(uri, mongoOptions);
			globalWithMongo._mongoClientPromise = client.connect().catch((error) => {
				const errorMessage = error instanceof Error ? error.message : "Unknown error";
				const errorName = error instanceof Error ? error.name : "MongoDBError";
				
				// Log detailed error for server-side debugging
				console.error("[MongoDB] Connection error:", {
					name: errorName,
					message: errorMessage,
					code: (error as any)?.code,
					errorLabels: (error as any)?.errorLabels,
				});
				
				globalWithMongo._mongoClientPromise = undefined;
				
				// Create a sanitized error that doesn't leak the URI
				let userMessage = "Database connection failed. Please check your MongoDB configuration.";
				
				if (errorMessage.includes("authentication") || errorMessage.includes("Authentication failed")) {
					userMessage = "MongoDB authentication failed. Please check your username and password in the connection string.";
				} else if (errorMessage.includes("ENOTFOUND") || errorMessage.includes("getaddrinfo") || errorMessage.includes("ENODATA")) {
					userMessage = "MongoDB server not found. Please check your connection string and ensure MongoDB Atlas Network Access allows AWS Amplify IPs (add 0.0.0.0/0 to whitelist).";
				} else if (errorMessage.includes("timeout") || errorMessage.includes("ETIMEDOUT") || errorName === "MongoServerSelectionError") {
					userMessage = "MongoDB connection timeout. Please check your network and MongoDB Atlas IP whitelist. Add 0.0.0.0/0 to allow all IPs or whitelist AWS Amplify IP ranges.";
				} else if (errorMessage.includes("ECONNREFUSED")) {
					userMessage = "MongoDB connection refused. Please check your MongoDB Atlas Network Access settings and whitelist AWS Amplify IPs.";
				}
				
				const sanitizedError = new Error(userMessage);
				sanitizedError.name = errorName;
				throw sanitizedError;
			});
		}
		return globalWithMongo._mongoClientPromise;
	} else {
		// In production mode, it's best to not use a global variable.
		if (!clientPromise) {
			client = new MongoClient(uri, mongoOptions);
			clientPromise = client.connect().catch((error) => {
				const errorMessage = error instanceof Error ? error.message : "Unknown error";
				const errorName = error instanceof Error ? error.name : "MongoDBError";
				
				// Log detailed error for server-side debugging
				console.error("[MongoDB] Connection error:", {
					name: errorName,
					message: errorMessage,
					code: (error as any)?.code,
					errorLabels: (error as any)?.errorLabels,
				});
				
				clientPromise = null;
				
				// Create a sanitized error that doesn't leak the URI
				let userMessage = "Database connection failed. Please check your MongoDB configuration.";
				
				if (errorMessage.includes("authentication") || errorMessage.includes("Authentication failed")) {
					userMessage = "MongoDB authentication failed. Please check your username and password in the connection string.";
				} else if (errorMessage.includes("ENOTFOUND") || errorMessage.includes("getaddrinfo") || errorMessage.includes("ENODATA")) {
					userMessage = "MongoDB server not found. Please check your connection string and ensure MongoDB Atlas Network Access allows AWS Amplify IPs (add 0.0.0.0/0 to whitelist).";
				} else if (errorMessage.includes("timeout") || errorMessage.includes("ETIMEDOUT") || errorName === "MongoServerSelectionError") {
					userMessage = "MongoDB connection timeout. Please check your network and MongoDB Atlas IP whitelist. Add 0.0.0.0/0 to allow all IPs or whitelist AWS Amplify IP ranges.";
				} else if (errorMessage.includes("ECONNREFUSED")) {
					userMessage = "MongoDB connection refused. Please check your MongoDB Atlas Network Access settings and whitelist AWS Amplify IPs.";
				}
				
				const sanitizedError = new Error(userMessage);
				sanitizedError.name = errorName;
				throw sanitizedError;
			});
		}
		return clientPromise;
	}
}

export async function getDb(): Promise<Db> {
	try {
		const client = await getMongoClient();
		return client.db(dbName!);
	} catch (error) {
		console.error("Failed to get database connection:", error);
		// Ensure we don't leak the connection string in error messages
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		if (errorMessage.includes("mongodb://") || errorMessage.includes("mongodb+srv://")) {
			throw new Error("Database connection failed. Please check your MongoDB configuration.");
		}
		throw new Error(
			errorMessage.includes("MONGO_URI") || errorMessage.includes("MONGO_DB_NAME")
				? errorMessage
				: "Database connection failed. Please check your MongoDB configuration."
		);
	}
}

// Export the client promise getter for direct use if needed
export { getMongoClient };

