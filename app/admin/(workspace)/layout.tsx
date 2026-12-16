import { Geist } from "next/font/google";
import { AdminShell } from "@/components/admin/shell";

const geist = Geist({ subsets: ["latin"], variable: "--font-admin-geist" });
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className={geist.variable}>
			<style>{`:root { --font-admin-content-family: ${geist.style.fontFamily}; }`}</style>
			<AdminShell>{children}</AdminShell>
		</div>
	);
}
