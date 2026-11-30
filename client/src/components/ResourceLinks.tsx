import { ExternalLink } from "lucide-react";
import type { QRResourceLink } from "@/lib/qrCode";
import { labelForKnownUrl } from "@shared/qrCuratedLinks";

interface ResourceLinksProps {
  links: QRResourceLink[];
  title?: string;
}

function displayLabel(link: QRResourceLink): string {
  const known = labelForKnownUrl(link.url);
  if (known) return known;
  let host = "";
  try {
    host = new URL(link.url).hostname.replace(/^www\./, "");
  } catch {
    host = link.url;
  }
  const label = (link.label || "").trim();
  if (!label || label === host || /^https?:\/\//i.test(label)) {
    return host;
  }
  return label;
}

export default function ResourceLinks({ links, title = "Learn more" }: ResourceLinksProps) {
  if (!links.length) return null;

  // Dedupe by normalized URL so the pink list never shows the same page twice
  const seen = new Set<string>();
  const unique = links.filter((link) => {
    const key = link.url.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="space-y-2">
        {unique.map((link) => {
          let host = "";
          try {
            host = new URL(link.url).hostname.replace(/^www\./, "");
          } catch {
            host = link.url;
          }
          const label = displayLabel(link);
          return (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 w-full text-left text-sm bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-xl px-3 py-2.5 transition-colors"
            >
              <ExternalLink size={16} className="text-primary shrink-0 mt-0.5" />
              <span className="min-w-0">
                <span className="font-medium text-primary block leading-snug">{label}</span>
                {label.toLowerCase() !== host.toLowerCase() && (
                  <span className="text-xs text-muted-foreground truncate block">{host}</span>
                )}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
