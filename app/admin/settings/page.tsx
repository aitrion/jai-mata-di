import { getAdminUser } from "@/lib/auth/session";
import { getBusinessProfile } from "@/lib/db/settings";
import { DEFAULT_BUSINESS, type BusinessProfile } from "@/lib/business";
import AccessDenied from "@/components/admin/AccessDenied";
import PageHeader from "@/components/admin/PageHeader";
import SettingsForms from "@/components/admin/settings/SettingsForms";

export const metadata = { title: "Settings", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Admin settings: the business details printed on bills, the admin's own login, and password. */
export default async function AdminSettingsPage() {
	const admin = await getAdminUser();
	if (!admin) return <AccessDenied />;

	let business: BusinessProfile = DEFAULT_BUSINESS;
	let loadError = false;
	try {
		business = await getBusinessProfile();
	} catch (error) {
		console.error("Failed to load business details:", error);
		loadError = true;
	}

	return (
		<div className="max-w-wrap container-px py-8 sm:py-12">
			<PageHeader title="Settings" subtitle="Business details on your bills, and your own login" />
			<SettingsForms
				business={business}
				businessLoadError={loadError}
				account={{ name: admin.name ?? "", email: admin.email, phone: admin.phone ?? "" }}
			/>
		</div>
	);
}
