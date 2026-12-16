import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { PageHead } from "@/components/admin/kestrel";
import { TeamForm } from "@/components/admin/team-form";
import { getDb } from "@/lib/db";
import { staffRoles, users } from "@/lib/db/schema";
import { getStaff } from "@/lib/staff";

export default async function Page() {
	const actor = await getStaff();
	if (actor?.role !== "owner") redirect("/admin");
	const staff = await getDb()
		.select({ name: users.name, email: users.email, role: staffRoles.role })
		.from(staffRoles)
		.innerJoin(users, eq(users.id, staffRoles.userId));
	return (
		<div className="mx-auto max-w-3xl space-y-8">
			<PageHead title="Team access" sub="Staff must create an account first. Only owner can assign roles." />
			<TeamForm />
			<ul className="divide-y rounded-lg border">
				{staff.map((member) => (
					<li key={member.email} className="flex justify-between gap-4 p-4 text-sm">
						<span>
							{member.name} <span className="text-muted-foreground">{member.email}</span>
						</span>
						<span className="capitalize">{member.role}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
