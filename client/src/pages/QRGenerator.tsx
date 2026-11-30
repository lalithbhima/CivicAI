import { useState, useEffect } from "react";
import { QrCode, Download, Sparkles, Loader2, Copy, RefreshCw, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getPublicShareUrl, ensureResourcePublished } from "@/lib/qrCloud";
import {
  generateQRResource,
  fetchAllQRResources,
  hydrateQRResource,
  buildQrServerImageUrl,
  downloadQRCode,
  type QRResource,
} from "@/lib/qrCode";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import ResourceLinks from "@/components/ResourceLinks";
import QRResourceBody from "@/components/QRResourceBody";
import SwipeableQRCard from "@/components/SwipeableQRCard";
import { sanitizeQRContent } from "@shared/qrParse";
import { deleteQRFromHistory } from "@/lib/qrHistory";
import { logActivity } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";

export default function QRGenerator() {
  const { firebaseUser } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resources, setResources] = useState<QRResource[]>([]);
  const [active, setActive] = useState<QRResource | null>(null);
  const [scanUrl, setScanUrl] = useState("");
  const [qrImageUrl, setQrImageUrl] = useState("");
  const [imageError, setImageError] = useState(false);

  const loadResources = async () => {
    const list = await fetchAllQRResources();
    setResources(list);
    for (const r of list) void ensureResourcePublished(r);
    if (list.length > 0 && !active) await selectResource(list[0]);
  };

  useEffect(() => {
    loadResources();
  }, []);

  const selectResource = async (resource: QRResource) => {
    const full = await hydrateQRResource(resource);
    await ensureResourcePublished(full);
    setActive(full);
    const url = getPublicShareUrl(full.slug);
    setScanUrl(url);
    setQrImageUrl(buildQrServerImageUrl(url, { size: 280 }));
    setImageError(false);
  };

  const handleDelete = (slug: string) => {
    const list = deleteQRFromHistory(slug);
    setResources(list);
    if (active?.slug === slug) {
      if (list.length > 0) {
        void selectResource(list[0]);
      } else {
        setActive(null);
        setScanUrl("");
        setQrImageUrl("");
      }
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const topic = prompt.trim();
      const result = await generateQRResource(topic);
      logActivity(
        {
          category: "qr",
          title: `QR resource created: ${result.resource.title}`,
          detail: [
            `Prompt: ${topic}`,
            `Slug: ${result.resource.slug}`,
            `URL: ${getPublicShareUrl(result.resource.slug)}`,
            "",
            result.resource.description || result.resource.content || "",
          ].join("\n"),
        },
        firebaseUser?.uid
      );
      setPrompt("");
      const list = await fetchAllQRResources();
      setResources(list);
      await selectResource(result.resource);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save this QR resource. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const examplePrompts = [
    "What is LCAP and how can students influence it?",
    "How do I find youth funding for a community project?",
    "Explain local vs state vs federal government simply",
    "How to write a public comment for city council",
  ];

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <QrCode size={24} />
          <h1 className="text-xl font-bold">QR Code Generator</h1>
        </div>
        <p className="text-sm opacity-90">
          Type a civic topic — AI writes a youth-friendly brief with sectioned info and topic-matched official links.
        </p>
      </div>

      <div className="p-4 space-y-4">
        <div className="civic-card space-y-3">
          <label className="text-sm font-medium">What should this QR code teach?</label>
          <Textarea
            placeholder="e.g. What is LCAP? How do I apply for youth civic funding? Explain school board elections..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[100px]"
            disabled={loading}
          />
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((ex) => (
              <button
                key={ex}
                onClick={() => setPrompt(ex)}
                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full hover:bg-primary/20"
              >
                {ex.length > 45 ? ex.slice(0, 45) + "…" : ex}
              </button>
            ))}
          </div>
          <Button onClick={handleGenerate} disabled={loading || !prompt.trim()} className="w-full">
            {loading ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" /> AI is writing… (can take up to 60 sec)
              </>
            ) : (
              <>
                <Sparkles size={16} className="mr-2" /> Generate Content & QR Code
              </>
            )}
          </Button>
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-2">{error}</p>}
        </div>

        {active && (
          <div className="civic-card space-y-4">
            <div>
              <h3 className="font-bold">{active.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{active.description}</p>
            </div>

            <div className="flex flex-col items-center bg-white rounded-2xl p-4 border">
              {!imageError ? (
                <img
                  src={qrImageUrl}
                  alt="QR Code"
                  className="w-52 h-52"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-sm text-muted-foreground text-center p-4">
                  QR image failed to load. Use Copy Link below — scanners can still open the page.
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Anyone can scan — opens AI overview + links on the web
              </p>
              <a
                href={scanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary flex items-center gap-1 mt-2 break-all text-center hover:underline"
              >
                <ExternalLink size={12} /> {scanUrl.replace(/^https?:\/\//, "")}
              </a>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" onClick={() => downloadQRCode(scanUrl, `${active.slug}.png`, { size: 512 })}>
                <Download size={14} className="mr-1" /> Download QR
              </Button>
              <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(scanUrl)}>
                <Copy size={14} className="mr-1" /> Copy Link
              </Button>
              <Button size="sm" variant="outline" onClick={() => void selectResource(active)}>
                <RefreshCw size={14} className="mr-1" /> Refresh QR
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-blue-900 max-h-72 overflow-y-auto">
              <p className="text-xs font-medium text-blue-700 mb-2">Preview — what scanners will see:</p>
              <QRResourceBody content={sanitizeQRContent(active.content)} />
            </div>

            <ResourceLinks links={active.links || []} title="Official links on the scanned page" />
          </div>
        )}

        {resources.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-bold text-sm">Your QR Codes ({resources.length})</h3>
            <p className="text-xs text-muted-foreground">Swipe left on any card to delete · tap to open</p>
            {resources.map((r) => (
              <SwipeableQRCard
                key={r.slug}
                resource={r}
                active={active?.slug === r.slug}
                onSelect={(res) => void selectResource(res)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <CivicAcademyThinkDeeper
          topic={active?.title || "QR civic outreach"}
          slideContent={
            active
              ? sanitizeQRContent(active.content)
              : "QR Codes — create shareable civic resources with official links for school or community outreach."
          }
          activityType="QR civic resource"
          coachingFocus="Help the student turn a civic QR resource into real outreach — audience, message, and one verified next step."
          toolContext={
            active
              ? `Resource: ${active.title}. Links: ${(active.links || []).map((l) => l.label).join(", ") || "none"}. Saved codes: ${resources.length}.`
              : `Saved QR codes: ${resources.length}.`
          }
        />
      </div>
    </div>
  );
}
