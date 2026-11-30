import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { fetchQRResource, type QRResource } from "@/lib/qrCode";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import ExplainSimply from "@/components/ExplainSimply";
import ResourceLinks from "@/components/ResourceLinks";
import QRResourceBody from "@/components/QRResourceBody";
import { sanitizeQRContent } from "@shared/qrParse";

export default function ResourcePage() {
  const [, params] = useRoute("/resource/:slug");
  const [, navigate] = useLocation();
  const slug = params?.slug || "";
  const [resource, setResource] = useState<QRResource | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchQRResource(slug).then((r) => {
      setResource(r);
      setNotFound(!r);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center w-full">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (notFound || !resource) {
    return (
      <div className="min-h-screen p-6 text-center space-y-4 w-full max-w-lg mx-auto">
        <h1 className="text-xl font-bold">Resource Not Found</h1>
        <p className="text-sm text-muted-foreground">
          This link may be invalid or still publishing. Try scanning again in a moment.
        </p>
        <Button onClick={() => navigate("/")}>Explore CIVICAI</Button>
      </div>
    );
  }

  const body = sanitizeQRContent(resource.content);

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 space-y-4 w-full max-w-3xl mx-auto bg-background">
      <div className="civic-gradient-primary text-white rounded-2xl p-4">
        <p className="text-xs opacity-75 mb-1">CIVICAI · Scanned Resource</p>
        <h1 className="text-lg font-bold">{resource.title}</h1>
        <p className="text-sm opacity-90 mt-1">{resource.description}</p>
      </div>

      <div className="civic-card">
        <QRResourceBody content={body} />
      </div>

      {(resource.links?.length ?? 0) > 0 && (
        <div className="civic-card">
          <ResourceLinks links={resource.links} title="Official links & resources" />
        </div>
      )}

      <ExplainSimply topic={resource.title} defaultText={body} />

      <Button variant="outline" onClick={() => navigate("/")} className="w-full">
        Explore CIVICAI
      </Button>

      <CivicAcademyThinkDeeper
        topic={resource.title}
        slideContent={body}
        activityType="scanned resource"
        coachingFocus="Coach how a student could use this scanned civic resource for education or advocacy — not just summarize the card."
        toolContext={`Scanned resource: ${resource.title}. Links: ${(resource.links || []).map((l) => l.label).join(", ") || "none"}.`}
      />
    </div>
  );
}
