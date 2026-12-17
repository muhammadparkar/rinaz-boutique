import { Urbanist } from "next/font/google";
import { AdminShell } from "@/components/admin/shell";

const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-admin-urbanist" });
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className={urbanist.variable}>
			<style>{`:root { --font-admin-content-family: ${urbanist.style.fontFamily}; }`}</style>
			<AdminShell>{children}</AdminShell>
		</div>
	);
}
