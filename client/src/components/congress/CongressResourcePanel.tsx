import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { congressList } from "@shared/congressApi";
import {
  ALL_CONGRESS_RESOURCES,
  CONGRESS_RESOURCE_GROUPS,
  buildResourcePath,
  itemCongressGovUrl,
  itemSubtitle,
  itemTitle,
  type CongressResourceConfig,
} from "@shared/congressResources";
import { DATA_GOV_API_KEY } from "@/config/dataGov";
import CongressDetailPanel from "@/components/congress/CongressDetailPanel";

const PAGE_SIZE = 15;

interface CongressResourcePanelProps {
  congress: number;
  defaultResourceId?: string;
}

export default function CongressResourcePanel({ congress, defaultResourceId }: CongressResourcePanelProps) {
  const [groupId, setGroupId] = useState(CONGRESS_RESOURCE_GROUPS[0].id);
  const [resourceId, setResourceId] = useState(defaultResourceId || "bills");
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const group = CONGRESS_RESOURCE_GROUPS.find((g) => g.id === groupId) || CONGRESS_RESOURCE_GROUPS[0];
  const resource =
    ALL_CONGRESS_RESOURCES.find((r) => r.id === resourceId) || group.resources[0];

  const loadPage = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const path = buildResourcePath(resource, congress);
      const { items: list } = await congressList(
        path,
        resource.listKey,
        { limit: PAGE_SIZE, offset: page * PAGE_SIZE },
        DATA_GOV_API_KEY
      );
      setItems(list);
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : "Could not load data from Congress.gov.");
    } finally {
      setLoading(false);
    }
  }, [resource, congress, page]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  useEffect(() => {
    setPage(0);
  }, [resourceId, groupId]);

  const onGroupChange = (gid: string) => {
    setGroupId(gid);
    const g = CONGRESS_RESOURCE_GROUPS.find((x) => x.id === gid);
    if (g?.resources[0]) setResourceId(g.resources[0].id);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Browse live nationwide data from Congress.gov — bills, laws, votes, committees, nominations, treaties, hearings, and more.
      </p>

      <Select value={groupId} onValueChange={onGroupChange}>
        <SelectTrigger>
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          {CONGRESS_RESOURCE_GROUPS.map((g) => (
            <SelectItem key={g.id} value={g.id}>
              {g.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex flex-wrap gap-2">
        {group.resources.map((r: CongressResourceConfig) => (
          <Button
            key={r.id}
            size="sm"
            variant={resourceId === r.id ? "default" : "outline"}
            onClick={() => setResourceId(r.id)}
          >
            {r.label}
          </Button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">{resource.description}</p>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-8 justify-center">
          <Loader2 className="animate-spin" size={18} />
          Loading from Congress.gov…
        </div>
      )}

      {error && !loading && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-900">{error}</div>
      )}

      {!loading && items.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft size={16} />
            </Button>
            <span className="text-xs text-muted-foreground">Page {page + 1}</span>
            <Button
              size="sm"
              variant="outline"
              disabled={items.length < PAGE_SIZE}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={16} />
            </Button>
          </div>

          <div className="space-y-2">
            {items.map((item, i) => {
              const title = itemTitle(item);
              const sub = itemSubtitle(item);
              const url = itemCongressGovUrl(item);
              return (
                <Card
                  key={`${resource.id}-${page}-${i}`}
                  className="civic-card cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelected(item)}
                >
                  <CardContent className="p-3">
                    <p className="font-medium text-sm line-clamp-2">{title}</p>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{sub}</p>
                    {url && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-2 h-7 px-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(url, "_blank");
                        }}
                      >
                        <ExternalLink size={12} className="mr-1" />
                        Congress.gov
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {selected && (
        <CongressDetailPanel
          item={selected}
          resourceConfigId={resource.id}
          congress={congress}
          resourceLabel={resource.label}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
