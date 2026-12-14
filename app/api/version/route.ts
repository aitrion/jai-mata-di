/**
 * Which commit the live site was built from. Netlify sets COMMIT_REF during the build, and
 * this answer is fixed at build time. The GitHub Actions "Deploy" check reads it to know
 * when a merge to main is actually live.
 */
export const dynamic = "force-static";

export function GET() {
	return Response.json({ commit: process.env.COMMIT_REF || "local" });
}
