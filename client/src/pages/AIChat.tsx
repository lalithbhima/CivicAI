import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { stripAiFormatting } from "@shared/aiText";
import { runAiTool } from "@/lib/aiClient";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import {
  speakBrowserText,
  stopBrowserSpeak,
  unlockFreeTtsAudio,
} from "@/lib/browserSpeak";
import VerifiedSourceBadges from "@/components/VerifiedSourceBadges";
import { pickVerifiedSourcesForText } from "@/lib/verifiedSources";

const SAMPLE_QUESTIONS = [
  "What does the First Amendment protect?",
  "Why is voting important in a democracy?",
  "How are laws made in the United States?",
  "How can I be more involved in civics and be engaged?",
];

export default function AIChat() {
  const { firebaseUser } = useAuth();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const stopSpeechRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
      stopBrowserSpeak();
    };
  }, []);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const startSpeaking = useCallback((text: string) => {
    const spoken = text.replace(/\s+/g, " ").trim();
    if (!spoken || spoken === "__thinking__") return;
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

  const stopVoice = useCallback(() => {
    stopSpeechRef.current?.();
    stopSpeechRef.current = null;
    stopBrowserSpeak();
    setSpeaking(false);
    setVoiceLoading(false);
  }, []);

  const askQuestion = async (userQuestion: string) => {
    if (!userQuestion.trim() || loading) return;

    stopVoice();
    setMessages((msgs) => [...msgs, { role: "user", content: userQuestion.trim() }]);
    setLoading(true);
    setMessages((msgs) => [...msgs, { role: "assistant", content: "__thinking__" }]);

    const reply = await runAiTool("chat", userQuestion.trim());
    const content = stripAiFormatting(reply);

    setMessages((msgs) => [...msgs.slice(0, -1), { role: "assistant", content }]);
    setLoading(false);
    startSpeaking(content);

    logStudentWork(
      {
        category: "ai-chat",
        title: "AI Assistant conversation",
        work: `Q: ${userQuestion.trim()}\n\nA: ${content}`,
      },
      firebaseUser?.uid,
    );
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    await askQuestion(q);
  };

  const lastAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "assistant" && m.content !== "__thinking__");

  return (
    <div className="civicai-overlay p-0">
      <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur rounded-b-xl shadow">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => {
            stopVoice();
            navigate("/");
          }}
        >
          <ArrowLeft />
        </Button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Sparkles className="text-purple-400 animate-pulse" size={24} />
          <h1 className="text-lg font-bold text-purple-700">AI Assistant</h1>
        </div>
        {lastAssistant && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs shrink-0"
            onClick={() => {
              if (speaking || voiceLoading) stopVoice();
              else startSpeaking(lastAssistant.content);
            }}
            aria-label={speaking || voiceLoading ? "Stop speaking" : "Hear answer"}
          >
            {speaking || voiceLoading ? (
              <>
                <VolumeX size={14} className="mr-1" /> Stop
              </>
            ) : (
              <>
                <Volume2 size={14} className="mr-1" /> Hear
              </>
            )}
          </Button>
        )}
      </div>

      <div
        ref={chatWindowRef}
        className="flex-1 overflow-y-auto px-3 py-4 bg-white/60 rounded-xl m-4 mt-2 shadow-inner"
        style={{ minHeight: "350px", maxHeight: "calc(100vh - 170px)" }}
      >
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center mt-6 mb-8">
            <Sparkles className="text-purple-400 mb-2" size={40} />
            <span className="mb-1 text-center">Ask anything about government, civics, or your rights!</span>
            <span className="text-xs mb-4 text-purple-400/70 text-center">
              CIVICAI answers and can read them aloud
            </span>
            <div className="grid grid-cols-1 gap-3 w-full">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void askQuestion(q)}
                  className="text-left bg-purple-50 hover:bg-purple-100 rounded-xl p-3 shadow transition-all border border-purple-100 text-purple-700"
                >
                  <span className="font-semibold">{q}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className="my-2 flex w-full">
            {msg.role === "assistant" && (
              <div className="flex-1 flex justify-start">
                <div className="px-4 py-2 whitespace-pre-line max-w-[85%] rounded-2xl shadow bg-purple-100 text-purple-800 rounded-bl-none border border-purple-200 space-y-2">
                  {msg.content === "__thinking__" ? (
                    <div className="flex items-center gap-2">
                      <span className="animate-pulse">Thinking…</span>
                      <Sparkles className="animate-spin" size={18} />
                    </div>
                  ) : (
                    <>
                      <div>{msg.content}</div>
                      <VerifiedSourceBadges
                        compact
                        text={msg.content}
                        sources={pickVerifiedSourcesForText(msg.content, 4).map((s) => ({
                          url: s.url,
                          title: s.title,
                        }))}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
            {msg.role === "user" && (
              <div className="flex-1 flex justify-end">
                <div className="px-4 py-2 max-w-[85%] rounded-2xl shadow bg-blue-100 text-blue-800 rounded-br-none">
                  {msg.content}
                </div>
              </div>
            )}
          </div>
        ))}

        {messages.length > 0 && !loading && (
          <div className="flex flex-col items-center mt-6 mb-2">
            <span className="text-xs mb-2 text-purple-400/70 text-center">Try another question:</span>
            <div className="grid grid-cols-1 gap-2 w-full">
              {SAMPLE_QUESTIONS.slice(0, 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void askQuestion(q)}
                  className="text-left bg-purple-50 hover:bg-purple-100 rounded-xl p-2 text-sm shadow border border-purple-100 text-purple-700"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-10 bg-white/90 px-3 py-2 flex gap-2 rounded-t-xl shadow-lg">
        <input
          type="text"
          value={input}
          className="flex-1 px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300"
          placeholder="Ask a civics question…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void sendMessage();
          }}
          disabled={loading}
        />
        <Button
          onClick={() => void sendMessage()}
          disabled={loading || !input.trim()}
          className="bg-purple-500 hover:bg-purple-600 text-white"
        >
          <Send />
        </Button>
      </div>
    </div>
  );
}
