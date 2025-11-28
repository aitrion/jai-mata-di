import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "../_guard";

/**
 * Upload endpoint that converts images to base64 and stores them in MongoDB
 * This approach works on AWS Amplify where filesystem is ephemeral
 */
export async function POST(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const formData = await req.formData();
		const file = formData.get("file") as File;

		if (!file) {
			return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
		}

		// Validate file type
		const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
		if (!validTypes.includes(file.type)) {
			return NextResponse.json({ error: "Invalid file type. Only images are allowed." }, { status: 400 });
		}

		// Validate file size (max 5MB)
		const maxSize = 5 * 1024 * 1024; // 5MB
		if (file.size > maxSize) {
			return NextResponse.json({ error: "File size too large. Maximum size is 5MB." }, { status: 400 });
		}

		// Convert file to base64
		const bytes = await file.arrayBuffer();
		const buffer = Buffer.from(bytes);
		const base64String = buffer.toString("base64");
		
		// Determine MIME type for data URL
		const mimeType = file.type || "image/jpeg";
		
		// Create data URL (data:image/jpeg;base64,...)
		const dataUrl = `data:${mimeType};base64,${base64String}`;

		// Return the base64 data URL
		// This will be stored directly in MongoDB as part of the product document
		return NextResponse.json({ 
			url: dataUrl, 
			filename: file.name,
			size: file.size,
			type: mimeType
		});
	} catch (error) {
		console.error("Error uploading file:", error);
		return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
	}
}

