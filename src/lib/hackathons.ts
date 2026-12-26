/* Placement rules shared by the home preview and /hackathons.
 * "1st Place", "2nd Place", "3rd Place" rank by number. "Winner, <track>" is a track
 * prize: 1.5 keeps it beside the firsts in sorted lists. "Finalist" follows the
 * podium places and isn't counted as a podium or a win. */
export const rank = (placement: string) => {
  const place = parseInt(placement, 10);
  if (!Number.isNaN(place)) return place;
  if (placement.startsWith("Winner")) return 1.5;
  if (placement.startsWith("Finalist")) return 4;
  return 99;
};

export const isWin = (placement: string) => rank(placement) === 1 || placement.startsWith("Winner");

export const isPodium = (placement: string) => rank(placement) <= 3;

export const isFinalist = (placement: string) => rank(placement) === 4;

/* Badge colours by rank: gold, silver, bronze, then plain for finalists. */
export const medal: Record<number, string> = {
  1: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  1.5: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  2: "border-zinc-400/40 bg-zinc-400/10 text-zinc-600 dark:text-zinc-300",
  3: "border-orange-700/40 bg-orange-700/10 text-orange-700 dark:text-orange-400",
  4: "border-border bg-muted/40 text-muted-foreground",
};

/* "9 podiums · 4 wins", plus "· 1 finalist" when there are any. */
export function placementSummary(placements: string[]) {
  const podiums = placements.filter(isPodium).length;
  const wins = placements.filter(isWin).length;
  const finalists = placements.filter(isFinalist).length;
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const parts = [count(podiums, "podium"), count(wins, "win")];
  if (finalists) parts.push(count(finalists, "finalist"));
  return parts;
}
