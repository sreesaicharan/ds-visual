import { ExternalLink } from "lucide-react";
import type { PlatformId, PlatformLink } from "../data/striverLinks";

const META: Record<PlatformId, { short: string; colorVar: string }> = {
  leetcode: { short: "LC", colorVar: "var(--signal)" },
  gfg: { short: "GFG", colorVar: "var(--ok)" },
  youtube: { short: "YT", colorVar: "var(--bad)" },
  article: { short: "TUF", colorVar: "var(--dim)" },
  cn: { short: "CN", colorVar: "var(--mark)" },
};

/**
 * Platform icon chips (LC / GFG / YT / TUF / CN) linking to the problem on
 * that platform. Compact variant (sheet rows) shows at most 3 mono chips;
 * full variant (solution page) shows labelled buttons.
 */
export function PlatformLinks({
  links,
  variant = "compact",
}: {
  links: PlatformLink[] | undefined;
  variant?: "compact" | "full";
}) {
  if (!links?.length) return null;

  if (variant === "full") {
    return (
      <>
        {links.map((link) => {
          const meta = META[link.platform];
          return (
            <a
              key={`${link.platform}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 font-mono text-xs px-3 py-2 border rounded-lg transition-colors hover:border-line-strong"
              style={{
                borderColor: `color-mix(in srgb, ${meta.colorVar} 45%, transparent)`,
                color: "var(--fg)",
                background: `color-mix(in srgb, ${meta.colorVar} 10%, transparent)`,
              }}
              aria-label={`Open on ${link.label}`}
              title={`Open on ${link.label}`}
            >
              <span className="font-bold" style={{ color: meta.colorVar }}>{meta.short}</span>
              {link.label}
              <ExternalLink size={11} style={{ color: "var(--dim)" }} />
            </a>
          );
        })}
      </>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 flex-shrink-0" aria-label="Problem platforms">
      {links.slice(0, 3).map((link) => {
        const meta = META[link.platform];
        return (
          <a
            key={`${link.platform}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            title={`Open on ${link.label}`}
            aria-label={`Open on ${link.label}`}
            className="inline-flex items-center justify-center px-1.5 py-0.5 rounded border font-mono text-[9px] font-bold leading-none transition-all hover:brightness-125"
            style={{
              borderColor: `color-mix(in srgb, ${meta.colorVar} 50%, transparent)`,
              color: meta.colorVar,
              background: `color-mix(in srgb, ${meta.colorVar} 12%, transparent)`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {meta.short}
          </a>
        );
      })}
    </span>
  );
}
