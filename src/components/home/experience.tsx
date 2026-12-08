import Image from "next/image";
import { formatTenure, groupByCompany, monthsBetween, parseYearRange } from "@/lib/experience";
import { getSiteConfig } from "@/lib/r2Client";
import Section from "@/components/site/section";
import { TreeItem } from "@/components/site/tree";

export default async function Experience() {
  const config = await getSiteConfig();
  const companies = groupByCompany(config.experiences);
  if (!companies.length) return null;

  return (
    <Section
      id="experience"
      title={config.home.sections.experience.title}
      more={{ href: "/experience", label: "Full experience" }}
    >
      {companies.map(({ company, roles }, index) => {
        const newest = roles[0];
        const tenure = roles.reduce((sum, r) => sum + monthsBetween(r.year), 0);
        const current = /present/i.test(parseYearRange(newest.year).end);
        const city = newest.location?.split(",")[0];

        return (
          <div
            key={company}
            className={`px-6 py-6 ${index > 0 ? "border-t border-dashed border-border" : ""}`}
          >
            <div className="flex items-center gap-3">
              {newest.logo && (
                <span className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                  <Image src={newest.logo} alt={`${company} logo`} fill sizes="40px" className="object-cover" />
                </span>
              )}
              <div className="flex min-w-0 flex-col">
                <h3 className="text-[15px] font-semibold tracking-tight">{company}</h3>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {city && `${city} · `}
                  {formatTenure(tenure)}
                </span>
              </div>
              {current && (
                <span className="ml-auto rounded border border-brand/30 bg-brand/10 px-1.5 py-px font-mono text-[10px] uppercase tracking-wide text-brand">
                  Present
                </span>
              )}
            </div>

            <ol className="ml-5 mt-1">
              {roles.map((role, i) => (
                <TreeItem key={role.role} last={i === roles.length - 1} elbow="h-[22px]" className="pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                    <h4 className="text-sm font-medium">{role.role}</h4>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {role.year} · {formatTenure(monthsBetween(role.year))}
                    </span>
                  </div>
                </TreeItem>
              ))}
            </ol>
          </div>
        );
      })}
    </Section>
  );
}
