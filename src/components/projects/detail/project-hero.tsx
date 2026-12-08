import Image from "next/image";
import type { ProjectImpact } from "@/site.config";
import { cn } from "@/lib/utils";

/*
 * The screenshot with the project's headline numbers in a column beside it.
 * On phones the numbers drop into one row under the image. Either half works
 * alone: no screenshot leaves a row of numbers, no numbers leaves the image.
 */
export default function ProjectHero({
  title,
  preview,
  previewDark,
  stats,
}: {
  title: string;
  preview?: string;
  previewDark?: string;
  stats: ProjectImpact[];
}) {
  const items = stats.slice(0, 4);
  if (!preview && !items.length) return null;

  const statList = items.length > 0 && (
    <dl
      className={cn(
        "grid border-dashed border-border",
        preview
          ? "grid-cols-3 border-t sm:grid-cols-1 sm:border-l sm:border-t-0"
          : "grid-cols-2 sm:grid-cols-4",
        preview && items.length === 2 && "grid-cols-2",
        preview && items.length === 4 && "grid-cols-2",
      )}
    >
      {items.map((s) => (
        <div
          key={`${s.value}-${s.label}`}
          className={cn(
            "flex flex-col justify-center gap-1.5 border-dashed border-border px-6 py-4",
            preview
              ? "border-r last:border-r-0 sm:border-r-0 sm:border-b sm:last:border-b-0"
              : "border-r last:border-r-0",
          )}
        >
          <dd className="text-[22px] font-semibold leading-none tracking-tight tabular-nums sm:text-[28px]">
            {s.value}
          </dd>
          <dt className="text-[12px] leading-snug text-muted-foreground sm:text-[13px]">{s.label}</dt>
        </div>
      ))}
    </dl>
  );

  if (!preview) {
    return <div className="border-t border-dashed border-border">{statList}</div>;
  }

  return (
    <div
      className={cn(
        "grid border-y border-dashed border-border",
        items.length > 0 && "sm:grid-cols-[minmax(0,1fr)_13rem]",
      )}
    >
      <div className="p-6">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-border bg-muted">
          <Image
            src={preview}
            alt={`${title} screenshot`}
            fill
            fetchPriority="high"
            sizes="(max-width: 640px) 100vw, 520px"
            className={previewDark ? "object-cover object-top dark:hidden" : "object-cover object-top"}
          />
          {previewDark && (
            <Image
              src={previewDark}
              alt={`${title} screenshot`}
              fill
              fetchPriority="high"
              sizes="(max-width: 640px) 100vw, 520px"
              className="hidden object-cover object-top dark:block"
            />
          )}
        </div>
      </div>
      {statList}
    </div>
  );
}
