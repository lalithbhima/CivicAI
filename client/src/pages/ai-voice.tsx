import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Sparkles, Volume2, VolumeX, Mic, MicOff } from "lucide-react";
import { useLocation } from "wouter";
import { stripAiFormatting } from "@shared/aiText";
import {
  isSpeechRecognitionSupported,
  listenForSpeech,
} from "@/lib/speech";
import {
  browserSpeechSupported,
  speakBrowserText,
  stopBrowserSpeak,
  unlockFreeTtsAudio,
} from "@/lib/browserSpeak";
import { runAiTool } from "@/lib/aiClient";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";

export default function AIVoice() {
  const { firebaseUser } = useAuth();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [listenError, setListenError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopBrowserSpeak();
      stopListenRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (resultRef.current) {
      resultRef.current.scrollTop = resultRef.current.scrollHeight;
    }
  }, [result]);

  const startSpeaking = useCallback((text: string) => {
    const spoken = text.replace(/\s+/g, " ").trim();
    if (!spoken) return;
    void unlockFreeTtsAudio();
    stopSpeechRef.current?.();
    setSpeaking(false);
    setVoiceLoading(true);
    stopSpeechRef.current = speakBrowserText(spoken, {
      onLoading: (loading) => {
        setVoiceLoading(loading);
        if (loading) setSpeaking(false);
      },
      onStart: () => {
        setVoiceLoading(false);
        setSpeaking(true);
      },
      onEnd: () => {
        setSpeaking(false);
        setVoiceLoading(false);
      },
      onError: () => {
        setSpeaking(false);
        setVoiceLoading(false);
      },
    });
  }, []);

  const handleStop = useCallback(() => {
    stopSpeechRef.current?.();
    stopSpeechRef.current = null;
    stopBrowserSpeak();
    setSpeaking(false);
    setVoiceLoading(false);
  }, []);

  const handleListen = () => {
    if (listening) {
      stopListenRef.current?.();
      setListening(false);
      return;
    }

    setListenError("");
    void unlockFreeTtsAudio();
    setListening(true);
    stopListenRef.current = listenForSpeech(
      (text, isFinal) => {
        setInput(text);
        if (isFinal) {
          setListening(false);
          stopListenRef.current?.();
          if (text.trim()) void handleSubmit(text);
        }
      },
      (err) => {
        setListenError(err);
        setListening(false);
      },
    );
  };

  const handleSubmit = async (overrideText?: string) => {
    const question = (overrideText ?? input).trim();
    if (!question || loading) return;

    void unlockFreeTtsAudio();
    handleStop();
    stopListenRef.current?.();
    setListening(false);
    setLoading(true);
    setResult("");

    const reply = await runAiTool("voice", question);
    const cleaned = stripAiFormatting(reply);
    setResult(cleaned);
    setLoading(false);
    startSpeaking(cleaned);

    logStudentWork(
      {
        category: "ai-tool",
        title: "Voice Assistant — spoken Q&A",
        activityType: "voice",
        work: `Question:\n${question}\n\nAnswer:\n${cleaned}`,
      },
      firebaseUser?.uid,
    );
  };

  const ttsSupported = browserSpeechSupported();
  const sttSupported = isSpeechRecognitionSupported();

  return (
    <div className="civicai-overlay p-0">
      <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur rounded-b-xl shadow">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => {
            handleStop();
            stopListenRef.current?.();
            navigate("/");
          }}
        >
          <ArrowLeft />
        </Button>
        <div className="flex items-center gap-2">
          <Mic className={`text-purple-400 ${speaking || listening ? "animate-pulse" : ""}`} size={24} />
          <h1 className="text-lg font-bold text-purple-700">Voice Assistant</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <p className="text-sm text-muted-foreground text-center">
          Ask with your voice or type — CIVICAI answers and reads it aloud.
        </p>

        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What does the Sacramento Mayor do?"
          className="min-h-[120px] rounded-xl focus:ring-purple-300"
          disabled={loading}
        />

        <div className="flex gap-2">
          {sttSupported && (
            <Button
              type="button"
              variant={listening ? "destructive" : "outline"}
              className="flex-1"
              onClick={handleListen}
              disabled={loading}
            >
              {listening ? (
                <>
                  <MicOff size={18} className="mr-2" /> Stop Mic
                </>
              ) : (
                <>
                  <Mic size={18} className="mr-2" /> Speak Question
                </>
              )}
            </Button>
          )}
          <Button
            onClick={() => void handleSubmit()}
            disabled={loading || !input.trim()}
            className="flex-1 bg-purple-500 hover:bg-purple-600 text-white"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="animate-spin" size={18} /> Thinking…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send size={18} /> Ask
              </span>
            )}
          </Button>
        </div>

        {listenError && <p className="text-xs text-center text-red-600">{listenError}</p>}

        {result && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-purple-600 flex items-center gap-1">
                {voiceLoading ? (
                  <>
                    <Volume2 size={14} className="animate-pulse" />
                    Loading voice…
                  </>
                ) : speaking ? (
                  <>
                    <Volume2 size={14} className="animate-pulse" />
                    Speaking…
                  </>
                ) : (
                  "Answer"
                )}
              </span>
              {ttsSupported && (
                <div className="flex gap-2">
                  {speaking || voiceLoading ? (
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={handleStop}>
                      <VolumeX size={14} className="mr-1" />
                      Stop
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => startSpeaking(result)}
                    >
                      <Volume2 size={14} className="mr-1" />
                      Hear
                    </Button>
                  )}
                </div>
              )}
            </div>
            <div
              ref={resultRef}
              className={`bg-purple-50 border rounded-xl p-4 text-sm text-purple-900 whitespace-pre-line shadow-inner max-h-[50vh] overflow-y-auto transition-colors ${
                speaking ? "border-purple-400 ring-2 ring-purple-200" : "border-purple-200"
              }`}
            >
              {result}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
