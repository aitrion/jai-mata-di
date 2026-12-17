import Link from "next/link";
import { getAdminUser } from "@/lib/auth/session";
import { getDashboardData, type DashboardData } from "@/lib/db/dashboard";
import AdminDashboard from "@/components/admin/dashboard/AdminDashboard";
import RefreshButton from "@/components/admin/dashboard/RefreshButton";
import LogoutButton from "@/components/LogoutButton";
import AccessDenied from "@/components/admin/AccessDenied";

export const metadata = { title: "Admin" };

const TIME_ZONE = "Asia/Kolkata";

function greeting(now: Date) {
	const hour = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hourCycle: "h23", timeZone: TIME_ZONE }).format(now));
	if (hour < 12) return "Good morning";
	if (hour < 17) return "Good afternoon";
	return "Good evening";
}

export default async function AdminPage() {
	// Signed session, re-checked against the database.
	const user = await getAdminUser();
	if (!user) {
		return <AccessDenied />;
	}

	let data: DashboardData | null = null;
	try {
		data = await getDashboardData();
	} catch (error) {
		console.error("Failed to load dashboard:", error);
	}

	const now = new Date();
	const firstName = user.name?.trim().split(/\s+/)[0];
	const dateLabel = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE }).format(now);

	const hello = `${greeting(now)}${firstName ? `, ${firstName}` : ""}`;

	if (!data) {
		return (
			<div className="max-w-wrap container-px py-6 sm:py-10">
				<div className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
					<p className="font-semibold text-red-800">Couldn&apos;t load the dashboard numbers.</p>
					<p className="mt-1 text-sm text-red-700">Check the internet / database connection, then try again.</p>
					<RefreshButton label="Try again" className="mt-4" />
				</div>
			</div>
		);
	}

	return (
		<div className="max-w-wrap container-px py-5 sm:py-8">
			<AdminDashboard
				data={data}
				greeting={hello}
				dateLabel={dateLabel}
				actions={
					<>
						<Link
							href="/admin/bills"
							className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-primary shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:flex-none"
						>
							<span className="text-lg leading-none">+</span> New bill
						</Link>
						<Link
							href="/admin/bills/list"
							className="hidden h-10 items-center justify-center rounded-xl bg-white/15 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/25 sm:inline-flex"
						>
							All bills
						</Link>
						<Link
							href="/admin/settings"
							aria-label="Settings"
							title="Settings: business details, login and password"
							className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/25"
						>
							<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
								<path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
								<path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
							</svg>
							<span className="hidden sm:inline">Settings</span>
						</Link>
						<RefreshButton variant="glass" label="" className="w-10 px-0" />
						{/* On laptops the site header already has Logout. */}
						<LogoutButton className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white/15 px-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50 lg:hidden [&>svg]:h-4 [&>svg]:w-4" />
					</>
				}
			/>
		</div>
	);
}
