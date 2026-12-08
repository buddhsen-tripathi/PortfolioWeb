import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One child in a tree list: a line runs down the left edge to the next item, and a
 * rounded elbow turns in toward this one. `elbow` sets the elbow's height, so it meets
 * the middle of the item's first line; the last item has no line below its elbow.
 */
export function TreeItem({
  last,
  elbow,
  className,
  children,
}: {
  last: boolean;
  elbow: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li className={cn("relative pl-7", className)}>
      {!last && <span aria-hidden className="absolute inset-y-0 left-0 border-l border-muted-foreground/30" />}
      <span aria-hidden className={cn("absolute left-0 top-0 w-4 rounded-bl-lg border-b border-l border-muted-foreground/30", elbow)} />
      {children}
    </li>
  );
}
