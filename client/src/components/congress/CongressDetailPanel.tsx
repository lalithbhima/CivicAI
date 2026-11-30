import { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { congressGetDetail, congressList } from "@shared/congressApi";
import {
  buildSubResourcePath,
  resourceTypeForConfigId,
  type CongressSubResource,
} from "@shared/congressEndpoints";
import { itemCongressGovUrl, itemSubtitle, itemTitle } from "@shared/congressResources";
import { DATA_GOV_API_KEY } from "@/config/dataGov";

interface CongressDetailPanelProps {
  item: Record<string, unknown>;
  resourceConfigId: string;
  congress: number;
  resourceLabel: string;
  onClose: () => void;
}

function extractSubItems(data: Record<string, unknown>, listKey?: string): Record<string, unknown>[] {
  if (!listKey) return [];
  const raw = data[listKey];
  if (Array.isArray(raw)) return raw as Record<string, unknown>[];
  if (raw && typeof raw === "object") {
    const bills = (raw as { bills?: unknown[] }).bills;
    if (Array.isArray(bills)) return bills as Record<string, unknown>[];
    const items = (raw as { item?: unknown[] }).item;
    if (Array.isArray(items)) return items as Record<string, unknown>[];
  }
  return [];
}

function SubResourceTab({
  basePath,
  sub,
}: {
  basePath: string;
  sub: CongressSubResource;
}) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    congressList(buildSubResourcePath(basePath, sub.suffix), sub.listKey || "items", { limit: 20 }, DATA_GOV_API_KEY)
      .then(({ items: list }) => {
        if (cancelled) return;
        setItems(list.length ? list : extractSubItems({ [sub.listKey || ""]: list }, sub.listKey));
      })
      .catch(async () => {
        if (cancelled) return;
        try {
          const detail = await congressGetDetail(buildSubResourcePath(basePath, sub.suffix), DATA_GOV_API_KEY);
          if (detail) {
            const extracted = extractSubItems(detail, sub.listKey);
            setItems(extracted.length ? extracted : [detail]);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not load");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [basePath, sub]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-6 justify-center text-sm text-muted-foreground">
        <Loader2 className="animate-spin" size={16} />
        Loading {sub.label}…
      </div>
    );
  }

  if (error) return <p className="text-sm text-amber-800 py-4">{error}</p>;
  if (!items.length) return <p className="text-sm text-muted-foreground py-4">No {sub.label.toLowerCase()} listed.</p>;

  return (
    <div className="space-y-2 max-h-56 overflow-y-auto">
      {items.map((row, i) => (
        <div key={i} className="text-xs bg-muted/40 rounded-lg p-2">
          <p className="font-medium">{itemTitle(row)}</p>
          <p className="text-muted-foreground mt-0.5">{itemSubtitle(row)}</p>
        </div>
      ))}
    </div>
  );
}

export default function CongressDetailPanel({
  item,
  resourceConfigId,
  congress,
  resourceLabel,
  onClose,
}: CongressDetailPanelProps) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const resourceType = resourceTypeForConfigId(resourceConfigId);
  const basePath = resourceType?.detailPath(item, congress) ?? null;

  useEffect(() => {
    if (!basePath) {
      setDetail(item);
      return;
    }
    setLoading(true);
    congressGetDetail(basePath, DATA_GOV_API_KEY)
      .then((d) => setDetail(d || item))
      .catch(() => setDetail(item))
      .finally(() => setLoading(false));
  }, [basePath, item]);

  const display = detail || item;
  const subs = resourceType?.subResources || [];

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/40 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-background rounded-t-2xl sm:rounded-2xl max-w-sm w-full max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-background border-b p-4 flex items-start justify-between gap-2 z-10">
          <div>
            <h3 className="font-bold text-base leading-tight">{itemTitle(display)}</h3>
            <Badge variant="outline" className="mt-2">
              {resourceLabel}
            </Badge>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="animate-spin" size={16} />
              Loading full detail…
            </div>
          )}

          <p className="text-sm text-muted-foreground">{itemSubtitle(display)}</p>

          {subs.length > 0 && basePath ? (
            <Tabs defaultValue={subs[0].id}>
              <TabsList className="flex flex-wrap h-auto gap-1">
                {subs.map((sub) => (
                  <TabsTrigger key={sub.id} value={sub.id} className="text-xs px-2 py-1">
                    {sub.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {subs.map((sub) => (
                <TabsContent key={sub.id} value={sub.id} className="mt-3">
                  <SubResourceTab basePath={basePath} sub={sub} />
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <pre className="text-xs bg-muted/50 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap break-words max-h-40">
              {JSON.stringify(display, null, 2)}
            </pre>
          )}

          {itemCongressGovUrl(display) && (
            <Button className="w-full" onClick={() => window.open(itemCongressGovUrl(display)!, "_blank")}>
              <ExternalLink size={14} className="mr-2" />
              Open on Congress.gov
            </Button>
          )}

          {basePath && (
            <p className="text-[10px] text-muted-foreground text-center">API: {basePath}</p>
          )}
        </div>
      </div>
    </div>
  );
}
