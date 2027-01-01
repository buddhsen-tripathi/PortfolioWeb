import { createElement, useId, type SVGProps } from "react";

// Hugeicons ship each icon as a list of [tag, attributes] pairs drawn on a 24px grid.
type IconNode = readonly (readonly [string, Readonly<Record<string, string | number>>])[];

export type GlassIconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
};

/**
 * Wraps a Hugeicons stroke icon in the site's glass style: the shapes listed in
 * `glass` get a soft fill that fades from top to bottom in the current text
 * colour, under the original strokes. Icons without a closed shape (arrows,
 * ticks, chevrons) pass no indices and render as plain strokes.
 */
export function createGlassIcon(node: IconNode, glass: readonly number[], displayName: string) {
  function GlassIcon({ size = 24, strokeWidth, className, ...props }: GlassIconProps) {
    // Each instance needs its own gradient id because `currentColor` in a
    // gradient resolves where the gradient is defined, not where it is used.
    const gradientId = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden
        focusable="false"
        {...props}
      >
        {glass.length > 0 && (
          <>
            <defs>
              <linearGradient id={gradientId} x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="currentColor" stopOpacity="0.3" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0.04" />
              </linearGradient>
            </defs>
            {glass.map((index) => {
              // Copy the shape's geometry (path, circle, ellipse, rect) without its stroke.
              const [tag, { key: _key, stroke: _stroke, strokeWidth: _width, strokeLinecap: _cap, strokeLinejoin: _join, ...shape }] = node[index];
              return createElement(tag, { ...shape, key: `glass-${index}`, fill: `url(#${gradientId})` });
            })}
          </>
        )}
        {node.map(([tag, { key: _key, ...attrs }], index) =>
          createElement(tag, {
            ...attrs,
            ...(strokeWidth !== undefined && "strokeWidth" in attrs ? { strokeWidth } : {}),
            key: index,
          }),
        )}
      </svg>
    );
  }

  GlassIcon.displayName = displayName;
  return GlassIcon;
}
