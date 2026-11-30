import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { gradeOptions } from "@/lib/userProfile";
import { ArrowRight, User, GraduationCap, MapPin, Loader2 } from "lucide-react";
import LocationAddressInput from "@/components/LocationAddressInput";

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { profile, completeOnboarding, firebaseUser } = useAuth();
  const { setLocationFromSuggestion, setLocationByAddress, isLoading: locationLoading } = useLocationContext();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name || firebaseUser?.displayName || "");
  const [grade, setGrade] = useState(profile?.gradeLevel || "");
  const [address, setAddress] = useState("");
  const [locationPicked, setLocationPicked] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    if (step === 0) {
      if (!name.trim()) return;
      setStep(1);
      return;
    }
    if (step === 1) {
      if (!grade) return;
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!locationPicked) {
        const q = address.trim();
        if (q.length < 3) return;
        setLoading(true);
        setLocationError("");
        try {
          const ok = await setLocationByAddress(q);
          if (!ok) {
            setLocationError("Couldn’t save that place.");
            return;
          }
        } finally {
          setLoading(false);
        }
      }
    }

    setLoading(true);
    setLocationError("");
    try {
      await completeOnboarding(name.trim(), grade);
      onComplete();
    } finally {
      setLoading(false);
    }
  };

  const questions = [
    {
      icon: <User size={32} className="text-white" />,
      title: "What's your name?",
      subtitle: "We'll use this to personalize your experience",
    },
    {
      icon: <GraduationCap size={32} className="text-white" />,
      title: "What grade are you in?",
      subtitle: "This helps us tailor content for you",
    },
    {
      icon: <MapPin size={32} className="text-white" />,
      title: "Where are you located?",
      subtitle: "Type your city or street address and choose a match",
    },
  ];

  const current = questions[step];
  const busy = loading || locationLoading;

  return (
    <div className="civicai-auth-shell">
      <motion.div
        className="civicai-auth-panel space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center">
          <p className="text-sm opacity-75 mb-1">Pro Youth and Families · First-time setup</p>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            {current.icon}
          </div>
          <p className="text-sm opacity-75 mb-1">Question {step + 1} of 3</p>
          <h2 className="text-2xl font-bold">{current.title}</h2>
          <p className="text-sm opacity-80 mt-2">{current.subtitle}</p>
        </div>

        <div className="flex justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === step ? "w-8 bg-white" : i < step ? "w-2 bg-white/80" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key="name"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Input
                placeholder="Enter your first name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white/90 text-gray-900 border-0 rounded-xl h-12 text-center text-lg"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(1)}
              />
            </motion.div>
          ) : step === 1 ? (
            <motion.div
              key="grade"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-2"
            >
              {gradeOptions.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGrade(g.value)}
                  className={`w-full py-3 px-4 rounded-xl text-left font-medium transition-all ${
                    grade === g.value
                      ? "bg-white text-primary shadow-lg scale-[1.02]"
                      : "bg-white/20 hover:bg-white/30"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-2"
            >
              <LocationAddressInput
                value={address}
                onChange={(v) => {
                  setAddress(v);
                  setLocationPicked(false);
                  setLocationError("");
                }}
                onSelectSuggestion={(s) => {
                  void (async () => {
                    setLocationError("");
                    setAddress(s.query);
                    const ok = await setLocationFromSuggestion(s);
                    setLocationPicked(ok);
                    if (!ok) setLocationError("Couldn’t save that place.");
                  })();
                }}
                onSubmit={() => {
                  void handleNext();
                }}
                autoFocus
                variant="onboarding"
                placeholder="City or street address"
                inputClassName="bg-white/90 text-gray-900 border-0 rounded-xl h-12 text-center text-sm"
              />
              {locationError && (
                <p className="text-sm text-center text-red-200 bg-red-900/30 rounded-lg px-2 py-1">
                  {locationError}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-2">
          {step > 0 && (
            <Button
              variant="outline"
              className="flex-1 bg-white/10 border-white/30 text-white hover:bg-white/20"
              onClick={() => {
                setLocationError("");
                setStep((s) => s - 1);
              }}
              disabled={busy}
            >
              Back
            </Button>
          )}
          <Button
            onClick={() => void handleNext()}
            disabled={
              busy ||
              (step === 0
                ? !name.trim()
                : step === 1
                  ? !grade
                  : address.trim().length < 3)
            }
            className="flex-1 bg-white text-primary hover:bg-white/90 font-semibold"
          >
            {busy ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {step === 2 ? "Saving…" : "Saving…"}
              </>
            ) : (
              <>
                {step === 2 ? "Let's Go!" : "Next"} <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
