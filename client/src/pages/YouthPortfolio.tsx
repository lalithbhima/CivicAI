import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Briefcase, Download, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import {
  addPortfolioItem,
  buildAutoPortfolio,
  getPortfolioItems,
  removePortfolioItem,
  togglePin,
  type PortfolioItem,
} from "@/lib/portfolioStorage";
import { downloadYouthPortfolioPdf } from "@/lib/portfolioPdf";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

const KIND_LABELS: Record<string, string> = {
  journal: "Journal",
  curriculum: "Curriculum",
  qr: "QR & outreach",
  "public-comment": "Public comment",
  custom: "Custom",
  credential: "Credentials",
  playbook: "Playbooks",
};

const KIND_ORDER = [
  "journal",
  "curriculum",
  "public-comment",
  "credential",
  "playbook",
  "qr",
  "custom",
];

export default function YouthPortfolio() {
  const [, navigate] = useLocation();
  const { firebaseUser, profile } = useAuth();
  const uid = firebaseUser?.uid;
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [exporting, setExporting] = useState(false);

  const refresh = () => {
    buildAutoPortfolio(uid);
    setItems(getPortfolioItems(uid));
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const grouped = useMemo(() => {
    const map = new Map<string, PortfolioItem[]>();
    const sorted = [...items].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    });
    for (const item of sorted) {
      const list = map.get(item.kind) || [];
      list.push(item);
      map.set(item.kind, list);
    }
    return KIND_ORDER.filter((k) => map.has(k)).map((k) => ({
      kind: k,
      label: KIND_LABELS[k] || k,
      items: map.get(k)!,
    }));
  }, [items]);

  const handleAdd = () => {
    if (!title.trim()) return;
    addPortfolioItem(
      {
        kind: "custom",
        title: title.trim(),
        summary: summary.trim() || "Custom portfolio section",
        body: body.trim() || undefined,
        tags: ["custom"],
      },
      uid,
    );
    setTitle("");
    setSummary("");
    setBody("");
    setShowAdd(false);
    refresh();
  };

  const handleExport = () => {
    setExporting(true);
    try {
      downloadYouthPortfolioPdf({
        studentName: profile?.name || firebaseUser?.displayName || "Student",
        grade: profile?.gradeLevel || "",
        items,
        userId: uid,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20 -ml-1"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={20} />
          </Button>
          <Briefcase size={24} />
          <h1 className="text-xl font-bold">Youth Portfolio</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Pin, unpin, and add sections — same content as Settings → Download progress report
          {profile?.name ? ` · ${profile.name}` : ""}
        </p>
      </div>

      <div className="p-4 space-y-4">
        <div className="civic-card space-y-1.5">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Everything you pin or add here is saved to your portfolio and included in the Settings
            progress report PDF (pinned items appear first).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setShowAdd(!showAdd)} className="flex-1 min-w-[140px]">
            <Plus size={16} className="mr-2" /> Add section
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={exporting || items.length === 0}
          >
            <Download size={16} className="mr-2" />
            {exporting ? "Exporting…" : "Export PDF"}
          </Button>
          <Button variant="ghost" size="sm" onClick={refresh}>
            Refresh
          </Button>
        </div>

        {showAdd && (
          <div className="civic-card space-y-3">
            <p className="text-sm font-semibold">Custom section</p>
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input
              placeholder="Short summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
            <Textarea
              placeholder="Details (optional)"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[90px]"
            />
            <div className="flex gap-2">
              <Button onClick={handleAdd} disabled={!title.trim()}>
                Save section
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="civic-card text-center py-10 space-y-2">
            <p className="text-sm font-medium">Your portfolio is empty</p>
            <p className="text-xs text-muted-foreground">
              Complete lessons, write journal entries, or add a custom section to get started.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.kind} className="space-y-2">
              <h3 className="font-bold text-sm flex items-center gap-2">
                {group.label}
                <span className="text-xs font-normal text-muted-foreground">({group.items.length})</span>
              </h3>
              {group.items.map((item) => (
                <div key={item.id} className="civic-card space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-medium text-sm">{item.title}</p>
                        {item.pinned && (
                          <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                            Pinned
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.summary}</p>
                      {item.body && (
                        <p className="text-sm mt-2 whitespace-pre-line line-clamp-4">{item.body}</p>
                      )}
                      {item.tags?.length ? (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        type="button"
                        className="p-1.5 text-muted-foreground hover:text-primary"
                        title={item.pinned ? "Unpin" : "Pin"}
                        onClick={() => {
                          togglePin(item.id, uid);
                          refresh();
                        }}
                      >
                        {item.pinned ? <PinOff size={14} /> : <Pin size={14} />}
                      </button>
                      {(item.kind === "custom" || !item.sourceId) && (
                        <button
                          type="button"
                          className="p-1.5 text-red-400 hover:text-red-600"
                          title="Remove"
                          onClick={() => {
                            removePortfolioItem(item.id, uid);
                            refresh();
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}

        <CivicAcademyThinkDeeper
          topic="my civic portfolio"
          slideContent="Youth Portfolio — auto-build and export a PDF of journal entries, curriculum work, credentials, and civic projects."
          activityType="portfolio"
          toolContext={`Portfolio items: ${items.length}. Sections: ${grouped.map((g) => g.label).join(", ") || "none"}.`}
        />
      </div>
    </div>
  );
}
