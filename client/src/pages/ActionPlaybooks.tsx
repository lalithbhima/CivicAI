import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { civicPlaybooks, type CivicPlaybook } from "@/data/playbooksData";
import { loadJson, saveJson, scopedKey } from "@/lib/userScopedStorage";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

type ChecklistState = Record<string, boolean>;

function checklistKey(uid: string | null | undefined, playbookId: string) {
  return scopedKey(`civic-playbook-checks-${playbookId}`, uid);
}

function loadChecks(uid: string | null | undefined, playbookId: string): ChecklistState {
  return loadJson<ChecklistState>(checklistKey(uid, playbookId), {});
}

function saveChecks(uid: string | null | undefined, playbookId: string, state: ChecklistState) {
  saveJson(checklistKey(uid, playbookId), state);
}

export default function ActionPlaybooks() {
  const [, navigate] = useLocation();
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checks, setChecks] = useState<ChecklistState>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [openTpl, setOpenTpl] = useState<Record<string, boolean>>({});

  const selected: CivicPlaybook | null = useMemo(
    () => civicPlaybooks.find((p) => p.id === selectedId) || null,
    [selectedId],
  );

  useEffect(() => {
    if (!selectedId) return;
    setChecks(loadChecks(uid, selectedId));
    setOpenTpl({});
  }, [selectedId, uid]);

  const toggleCheck = (key: string) => {
    if (!selectedId) return;
    const next = { ...checks, [key]: !checks[key] };
    setChecks(next);
    saveChecks(uid, selectedId, next);
  };

  const copyTemplate = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const progressFor = (playbook: CivicPlaybook) => {
    const state = playbook.id === selectedId ? checks : loadChecks(uid, playbook.id);
    let total = 0;
    let done = 0;
    playbook.steps.forEach((step, si) => {
      step.checklist.forEach((_, ci) => {
        total += 1;
        if (state[`${si}-${ci}`]) done += 1;
      });
    });
    return { total, done };
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <Button
            size="icon"
            variant="ghost"
            className="text-white hover:bg-white/20 -ml-1"
            onClick={() => (selected ? setSelectedId(null) : navigate("/"))}
          >
            <ArrowLeft size={20} />
          </Button>
          <ListChecks size={24} />
          <h1 className="text-xl font-bold">Action Playbooks</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Step-by-step kits · in-depth fill-in templates for every checklist item
        </p>
      </div>

      <div className="p-4 space-y-4">
        {!selected ? (
          civicPlaybooks.length === 0 ? (
            <div className="civic-card text-center py-10">
              <p className="text-sm text-muted-foreground">No playbooks available.</p>
            </div>
          ) : (
            civicPlaybooks.map((pb) => {
              const { done, total } = progressFor(pb);
              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => setSelectedId(pb.id)}
                  className="civic-card w-full text-left space-y-2 hover:ring-2 hover:ring-primary/30 transition"
                >
                  <div className="flex items-start gap-2">
                    <BookOpen size={18} className="text-primary mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{pb.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{pb.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{pb.steps.length} steps · templates on every item</span>
                    <span className="inline-flex items-center gap-1">
                      <CheckSquare size={12} />
                      {done}/{total} checklist
                    </span>
                  </div>
                </button>
              );
            })
          )
        ) : (
          <div className="space-y-4">
            <div className="civic-card space-y-2">
              <p className="font-bold text-sm">{selected.title}</p>
              <p className="text-xs text-muted-foreground">{selected.summary}</p>
              <p className="text-[11px] text-primary">
                Open any checklist item for an in-depth fill-in template you can copy.
              </p>
            </div>

            {selected.steps.map((step, si) => (
              <div key={step.title} className="civic-card space-y-3">
                <div>
                  <p className="text-xs text-primary font-semibold">Step {si + 1}</p>
                  <p className="font-medium text-sm">{step.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{step.detail}</p>
                </div>

                <div className="space-y-3">
                  {step.checklist.map((item, ci) => {
                    const key = `${si}-${ci}`;
                    const tplKey = `${si}-${ci}-tpl`;
                    const isOpen = Boolean(openTpl[tplKey]);
                    return (
                      <div key={key} className="rounded-lg border bg-background/60 overflow-hidden">
                        <div className="flex items-start gap-2 p-2.5">
                          <Checkbox
                            checked={Boolean(checks[key])}
                            onCheckedChange={() => toggleCheck(key)}
                            className="mt-1"
                          />
                          <button
                            type="button"
                            className="flex-1 text-left min-w-0"
                            onClick={() =>
                              setOpenTpl((prev) => ({ ...prev, [tplKey]: !prev[tplKey] }))
                            }
                          >
                            <span
                              className={`text-sm flex items-start gap-1 ${
                                checks[key] ? "line-through text-muted-foreground" : ""
                              }`}
                            >
                              {isOpen ? (
                                <ChevronDown size={14} className="mt-0.5 shrink-0 text-primary" />
                              ) : (
                                <ChevronRight size={14} className="mt-0.5 shrink-0 text-primary" />
                              )}
                              {item.label}
                            </span>
                            <span className="text-[10px] text-muted-foreground ml-5">
                              {isOpen ? "Hide template" : "Show in-depth template"}
                            </span>
                          </button>
                        </div>

                        {isOpen && (
                          <div className="border-t bg-muted/30 p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold">Template</p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void copyTemplate(item.template, tplKey)}
                              >
                                <ClipboardCopy size={12} className="mr-1" />
                                {copied === tplKey ? "Copied" : "Copy"}
                              </Button>
                            </div>
                            <pre className="text-xs whitespace-pre-wrap font-sans text-muted-foreground leading-relaxed">
                              {item.template}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {step.template ? (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">Step summary line</p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void copyTemplate(step.template!, `${si}-summary`)}
                      >
                        <ClipboardCopy size={12} className="mr-1" />
                        {copied === `${si}-summary` ? "Copied" : "Copy"}
                      </Button>
                    </div>
                    <pre className="text-xs whitespace-pre-wrap font-sans text-muted-foreground">
                      {step.template}
                    </pre>
                  </div>
                ) : null}
              </div>
            ))}

            {selected.localContactTips.length > 0 && (
              <div className="civic-card space-y-2">
                <p className="text-sm font-semibold">Local contact tips</p>
                <ul className="list-disc pl-4 space-y-1">
                  {selected.localContactTips.map((tip) => (
                    <li key={tip} className="text-xs text-muted-foreground leading-relaxed">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <CivicAcademyThinkDeeper
          topic={selected?.title || "civic action playbooks"}
          slideContent={
            selected
              ? `${selected.title}: ${selected.summary}`
              : "Action Playbooks — step-by-step civic action kits with checklists and copy-ready templates."
          }
          activityType="playbook"
          toolContext={
            selected
              ? `Playbook: ${selected.title}. Progress: ${progressFor(selected).done}/${progressFor(selected).total} checklist items.`
              : `${civicPlaybooks.length} playbooks available.`
          }
        />
      </div>
    </div>
  );
}
