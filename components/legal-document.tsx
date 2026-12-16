import type { ReactNode } from "react";

export function LegalDocument({
	title,
	updated,
	sections,
}: {
	title: string;
	updated: string;
	sections: { id: string; title: string; body: ReactNode }[];
}) {
	return (
		<div className="mx-auto w-full max-w-[1100px] px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
			<h1 className="text-center">{title}</h1>
			<p className="mt-3 text-center text-muted-foreground">Last updated {updated}</p>

			<div className="mt-12 grid gap-12 border-t border-border pt-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
				<nav aria-label="On this page" className="hidden lg:block">
					<ol className="sticky top-36 space-y-3.5 text-[15px]">
						{sections.map((section, index) => (
							<li key={section.id}>
								<a
									href={`#${section.id}`}
									className="flex gap-3 text-foreground/75 transition-colors hover:text-foreground"
								>
									<span className="tabular-nums">{String(index + 1).padStart(2, "0")}</span>
									{section.title}
								</a>
							</li>
						))}
					</ol>
				</nav>

				<div>
					{sections.map((section, index) => (
						<section
							key={section.id}
							id={section.id}
							className="scroll-mt-36 border-b border-border pb-10 not-first:pt-10 last:border-b-0"
						>
							<h2 className="flex items-baseline gap-4 text-[28px]! leading-tight!">
								<span className="text-muted-foreground tabular-nums">
									{String(index + 1).padStart(2, "0")}
								</span>
								{section.title}
							</h2>
							<div className="mt-5 text-[17px] leading-[1.8] text-foreground/90 sm:text-lg">
								{section.body}
							</div>
						</section>
					))}
				</div>
			</div>
		</div>
	);
}
