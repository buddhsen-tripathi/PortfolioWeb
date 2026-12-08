import localFont from "next/font/local";

/*
 * Geist Sans with its real italic. The package's `GeistSans` export only
 * loads the upright font, which leaves the browser to fake italics by
 * slanting it. Both files come straight from the installed package.
 *
 * The italic is the static regular weight: italics here are quotes and <em>
 * at body weight. The variable italic's file name has brackets in it
 * ("Italic[wght]"), which the preload link and the CSS encode differently,
 * so browsers downloaded it twice.
 */
export const geistSans = localFont({
  src: [
    { path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2", weight: "100 900", style: "normal" },
    { path: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-geist-sans",
  display: "swap",
});

/*
 * Geist Mono, used only for small labels (dates, counts, tags). It isn't
 * preloaded, so its 70 KB doesn't compete with the page's first images;
 * labels show in a metric-matched fallback for a moment instead.
 */
export const geistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
  // A monospace fallback already has the right widths; resizing Arial to match would be worse.
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});
