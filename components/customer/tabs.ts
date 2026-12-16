/** Dashboard tab names. Kept out of the "use client" files so the server page can read them too. */
export const DASHBOARD_TABS = ["home", "orders", "khata", "bills", "billing", "account"] as const;
export type DashboardTab = (typeof DASHBOARD_TABS)[number];
