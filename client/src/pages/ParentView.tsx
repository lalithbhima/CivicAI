import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { ArrowLeft, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  loadParentViewPayload,
  type ParentViewPayload,
} from "@/lib/parentBridgeStorage";
import ParentProgressReportView from "@/components/ParentProgressReportView";

export default function ParentView() {
  const [, params] = useRoute("/parent/:code");
  const [, navigate] = useLocation();
  const code = params?.code || "";
  const [payload, setPayload] = useState<ParentViewPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!code) {
        setError("Missing share code.");
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await loadParentViewPayload(code);
        if (cancelled) return;
        if (!data || !data.valid) {
          setError(data?.message || "This share link is invalid or has expired.");
          setPayload(null);
        } else {
          setPayload(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("Could not load this parent view.");
          setPayload(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="pb-24 min-h-[100dvh] bg-background">
      <div className="civic-gradient-primary text-white p-4 sticky top-0 z-10">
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
          <h1 className="text-xl font-bold">Parent view</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Full progress report — stats, graphs, and activity archive
        </p>
      </div>

      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        {loading && (
          <div className="civic-card flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" size={16} /> Loading shared report…
          </div>
        )}

        {error && !loading && (
          <div className="civic-card text-center py-10 space-y-3">
            <p className="text-sm font-medium">{error}</p>
            <Button variant="outline" onClick={() => navigate("/")}>
              Back to CIVICAI
            </Button>
          </div>
        )}

        {payload && !error && !loading && (
          <>
            <p className="text-xs text-muted-foreground text-center">
              Share code <span className="font-mono">{code}</span>
              {payload.expiresAt
                ? ` · expires ${new Date(payload.expiresAt).toLocaleDateString()}`
                : ""}
            </p>

            {payload.report ? (
              <ParentProgressReportView report={payload.report} />
            ) : (
              <div className="civic-card text-center py-8 space-y-2">
                <p className="text-sm font-medium">This link is an older summary-only share.</p>
                <p className="text-xs text-muted-foreground">
                  Ask the student to create a new Parent Bridge link to share the full progress
                  report (graphs, timestamps, and activity archive).
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
