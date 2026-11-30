import { useState } from "react";
import { MapPin, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLocationContext } from "@/contexts/LocationContext";
import LocationAddressInput from "@/components/LocationAddressInput";

export default function LocationSetupDialog() {
  const {
    showLocationPrompt,
    dismissLocationPrompt,
    setLocationFromSuggestion,
    setLocationByAddress,
    isLoading,
    location,
  } = useLocationContext();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(false);
  const [error, setError] = useState("");

  return (
    <Dialog open={showLocationPrompt} onOpenChange={(open) => !open && dismissLocationPrompt()}>
      <DialogContent className="max-w-sm mx-auto rounded-2xl overflow-visible">
        <DialogHeader>
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <MapPin className="text-primary" size={24} />
          </div>
          <DialogTitle className="text-center">Where are you located?</DialogTitle>
          <DialogDescription className="text-center">
            Type your city or street address and choose a match.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <LocationAddressInput
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPicked(false);
              setError("");
            }}
            onSelectSuggestion={(s) => {
              void (async () => {
                setQuery(s.query);
                setError("");
                const ok = await setLocationFromSuggestion(s);
                setPicked(ok);
                if (!ok) setError("Couldn’t save that place.");
              })();
            }}
            placeholder="City or street address"
            inputClassName="text-sm h-12"
          />
          {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            onClick={() => {
              void (async () => {
                if (picked || location) {
                  dismissLocationPrompt();
                  return;
                }
                const q = query.trim();
                if (q.length < 3) return;
                setError("");
                const ok = await setLocationByAddress(q);
                if (!ok) {
                  setError("Couldn’t save that place.");
                  return;
                }
                dismissLocationPrompt();
              })();
            }}
            disabled={isLoading || (query.trim().length < 3 && !picked && !location)}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" /> Saving…
              </>
            ) : (
              "Continue"
            )}
          </Button>
          <Button variant="ghost" onClick={dismissLocationPrompt} className="w-full text-muted-foreground">
            Maybe later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
