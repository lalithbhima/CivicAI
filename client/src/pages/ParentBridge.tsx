import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ClipboardCopy, Link2, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationContext } from "@/contexts/LocationContext";
import {
  createShareLink,
  loadParentViewPayload,
  revokeLink,
  type ParentShareLink,
  type ParentViewPayload,
} from "@/lib/parentBridgeStorage";
import ParentProgressReportView from "@/components/ParentProgressReportView";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

export default function ParentBridge() {
  const [, navigate] = useLocation();
  const { firebaseUser, profile } = useAuth();
  const { locationLabel } = useLocationContext();
  const uid = firebaseUser?.uid;
  const studentName = profile?.name || firebaseUser?.displayName || "Student";

  const [includeJournal, setIncludeJournal] = useState(true);
  const [includeCurriculum, setIncludeCurriculum] = useState(true);
  const [includeCredentials, setIncludeCredentials] = useState(true);
  const [includeActivity, setIncludeActivity] = useState(true);
  const [link, setLink] = useState<ParentShareLink | null>(null);
  const [preview, setPreview] = useState<ParentViewPayload | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const shareUrl = useMemo(() => {
    if (!link?.code) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/parent/${link.code}`;
  }, [link]);

  const handleCreate = async () => {
    setBusy(true);
    try {
      const created = createShareLink(uid, {
        studentName,
        gradeLevel: profile?.gradeLevel,
        email: firebaseUser?.email || undefined,
        locationLabel: locationLabel || undefined,
        includeJournal,
        includeCurriculum,
        includeCredentials,
        includeActivity,
      });
      setLink(created);
      const full = await loadParentViewPayload(created.code);
      setPreview(full);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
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
          <Users size={24} />
          <h1 className="text-xl font-bold">Parent Bridge</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Share your full progress report — same content as the Settings PDF, in-app
        </p>
      </div>

      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        <div className="civic-card space-y-3">
          <p className="text-sm font-semibold flex items-center gap-1.5">
            <Shield size={16} className="text-primary" /> What parents can see
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Creating a link freezes a snapshot of your stats, graded score graphs, journal,
            credentials, portfolio highlights, and dated activity archive — the same material as
            Download progress report in Settings.
          </p>
          <ToggleRow
            id="inc-curriculum"
            label="Curriculum & Civic Quest stats"
            checked={includeCurriculum}
            onChange={setIncludeCurriculum}
          />
          <ToggleRow
            id="inc-activity"
            label="Activity log, graphs & timestamps"
            checked={includeActivity}
            onChange={setIncludeActivity}
          />
          <ToggleRow
            id="inc-journal"
            label="Journal entries"
            checked={includeJournal}
            onChange={setIncludeJournal}
          />
          <ToggleRow
            id="inc-credentials"
            label="Credentials / badges"
            checked={includeCredentials}
            onChange={setIncludeCredentials}
          />
          <Button className="w-full" disabled={busy} onClick={() => void handleCreate()}>
            <Link2 size={16} className="mr-2" />
            {busy ? "Building share…" : "Create share link"}
          </Button>
        </div>

        {link && shareUrl && (
          <div className="civic-card space-y-3">
            <p className="text-sm font-semibold">Share URL</p>
            <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs break-all font-mono">
              {shareUrl}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => void handleCopy()}>
                <ClipboardCopy size={14} className="mr-1" />
                {copied ? "Copied" : "Copy link"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate(`/parent/${link.code}`)}
              >
                Open preview
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-red-600"
                onClick={() => {
                  revokeLink(link.code, uid);
                  setLink(null);
                  setPreview(null);
                }}
              >
                Revoke
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Created {new Date(link.createdAt).toLocaleString()}
              {link.expiresAt
                ? ` · expires ${new Date(link.expiresAt).toLocaleDateString()}`
                : ""}
            </p>
          </div>
        )}

        {preview?.valid && preview.report && (
          <div className="space-y-2">
            <p className="text-sm font-semibold">Preview of what parents see</p>
            <ParentProgressReportView report={preview.report} />
          </div>
        )}

        {!link && (
          <div className="civic-card text-center py-8">
            <p className="text-sm text-muted-foreground">
              Choose what to share, then create a link parents can open without signing in.
            </p>
          </div>
        )}

        <CivicAcademyThinkDeeper
          topic="sharing civic progress with family"
          slideContent="Parent Bridge — optional family share links for journal, curriculum, credentials, and activity."
          activityType="parent bridge"
          toolContext={`Share link: ${link ? "created" : "not yet"}. Includes journal: ${includeJournal}. Curriculum: ${includeCurriculum}. Credentials: ${includeCredentials}. Activity: ${includeActivity}.`}
        />
      </div>
    </div>
  );
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="text-sm">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
