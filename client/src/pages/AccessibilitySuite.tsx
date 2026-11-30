import { useState } from "react";
import { useLocation } from "wouter";
import {
  Accessibility,
  ArrowLeft,
  Captions,
  Download,
  Eye,
  BookOpen,
  Type,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { applyAccessibilityToDocument } from "@/lib/accessibilityPrefs";
import {
  downloadCurriculumPdf,
  getCurriculumExportStats,
  type CurriculumExportMeta,
} from "@/lib/curriculumPdf";
import { loadJson, saveJson, scopedKey } from "@/lib/userScopedStorage";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";

const OFFLINE_PACK_KEY = "civic-offline-lesson-packs";

export default function AccessibilitySuite() {
  const [, navigate] = useLocation();
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;
  const { prefs, setPrefs } = useAccessibility();
  const [packStatus, setPackStatus] = useState("");
  const stats = getCurriculumExportStats();

  const toggle = (key: keyof typeof prefs, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs({ [key]: value });
    applyAccessibilityToDocument(next);
  };

  const downloadOfflinePacks = () => {
    try {
      const meta: CurriculumExportMeta = downloadCurriculumPdf();
      saveJson(scopedKey(OFFLINE_PACK_KEY, uid), meta);
      setPrefs({ offlinePacksEnabled: true });
      setPackStatus(
        `Downloaded ${meta.filename} — ${meta.moduleCount} modules, ${meta.lessonCount} lessons with all activities.`,
      );
    } catch {
      setPackStatus("Could not generate the curriculum PDF. Try again in a moment.");
    }
  };

  const cached = loadJson<CurriculumExportMeta | null>(scopedKey(OFFLINE_PACK_KEY, uid), null);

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
          <Accessibility size={24} />
          <h1 className="text-xl font-bold">Accessibility Suite</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Reading, contrast, captions, and offline curriculum PDF
        </p>
      </div>

      <div className="p-4 space-y-4">
        <PrefRow
          icon={Type}
          title="Dyslexia-friendly font"
          description="Use a more readable typeface across CIVICAI"
          checked={prefs.dyslexiaFont}
          onChange={(v) => toggle("dyslexiaFont", v)}
        />
        <PrefRow
          icon={BookOpen}
          title="Simplified reading"
          description="Larger spacing and shorter line lengths"
          checked={prefs.simplifiedReading}
          onChange={(v) => toggle("simplifiedReading", v)}
        />
        <PrefRow
          icon={Eye}
          title="High contrast"
          description="Stronger text and border contrast"
          checked={prefs.highContrast}
          onChange={(v) => toggle("highContrast", v)}
        />
        <PrefRow
          icon={Captions}
          title="Captions for voice"
          description="Show on-screen captions when voice / TTS plays"
          checked={prefs.captionsForVoice}
          onChange={(v) => toggle("captionsForVoice", v)}
        />

        <div className="civic-card space-y-2 border border-sky-200 bg-sky-50/60">
          <p className="text-sm font-semibold flex items-center gap-1.5">
            <Captions size={16} className="text-sky-700" /> Captions note
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            When “Captions for voice” is on, CIVICAI surfaces the spoken script as text so you can
            follow along without relying on audio alone. Pair it with device captions where available.
          </p>
        </div>

        <div className="civic-card space-y-3">
          <div className="flex items-start gap-2">
            <WifiOff size={18} className="text-primary mt-0.5" />
            <div>
              <p className="text-sm font-semibold">Offline curriculum PDF</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                Download the complete Civic Academy curriculum ({stats.moduleCount} modules,{" "}
                {stats.lessonCount} lessons) as a PDF — every quiz question, activity, reflection
                prompt, and lesson text, organized by module. Regenerate whenever the curriculum
                updates in the app.
              </p>
            </div>
          </div>
          <Button onClick={downloadOfflinePacks} className="w-full">
            <Download size={16} className="mr-2" /> Download full curriculum PDF
          </Button>
          {cached?.savedAt && (
            <p className="text-[11px] text-muted-foreground">
              Last downloaded {new Date(cached.savedAt).toLocaleString()}
              {cached.filename ? ` · ${cached.filename}` : ""}
              {cached.moduleCount ? ` · ${cached.moduleCount} modules` : ""}
            </p>
          )}
          {packStatus && <p className="text-xs text-emerald-700">{packStatus}</p>}
        </div>

        <CivicAcademyThinkDeeper
          topic="accessibility in civic learning"
          slideContent="Accessibility Suite — dyslexia-friendly font, contrast, captions, and offline curriculum PDF."
          activityType="accessibility"
          toolContext={`Dyslexia font: ${prefs.dyslexiaFont ? "on" : "off"}. High contrast: ${prefs.highContrast ? "on" : "off"}. Captions: ${prefs.captionsForVoice ? "on" : "off"}. Offline PDF: ${cached?.savedAt ? "downloaded" : "not yet"}.`}
        />
      </div>
    </div>
  );
}

function PrefRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: typeof Type;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = title.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="civic-card flex items-center justify-between gap-3">
      <div className="flex items-start gap-2 min-w-0">
        <Icon size={18} className="text-primary mt-0.5 shrink-0" />
        <div>
          <Label htmlFor={id} className="text-sm">
            {title}
          </Label>
          <p className="text-[11px] text-muted-foreground leading-snug">{description}</p>
        </div>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
