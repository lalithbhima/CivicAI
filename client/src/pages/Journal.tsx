import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { getJournalEntries, saveJournalEntry, deleteJournalEntry } from "@/lib/journalStorage";
import { logStudentWork } from "@/lib/activityLog";
import { useAuth } from "@/contexts/AuthContext";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import { runAiTool } from "@/lib/aiClient";

const defaultPrompts = [
  "What civic issue matters most to you right now and why?",
  "How did today's lesson change your perspective?",
  "What would you tell a decision-maker about your community?",
  "Reflect on a time you advocated for something. What did you learn?",
  "What policy affects your daily life that most people overlook?",
  "How can you balance formal research with community voices?",
  "What is one SMART goal for your policy project this week?",
  "Describe a conflict you navigated. What strategies worked?",
];

export default function Journal() {
  const { firebaseUser } = useAuth();
  const [entries, setEntries] = useState(getJournalEntries);
  const [prompt, setPrompt] = useState(defaultPrompts[0]);
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [aiFeedback, setAiFeedback] = useState("");
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const handleSave = () => {
    if (!content.trim()) return;
    const entry = saveJournalEntry({ prompt, content, mood: mood || undefined });
    logStudentWork(
      {
        category: "journal",
        title: "Journal entry saved",
        work: [`Prompt: ${prompt}`, mood ? `Mood: ${mood}` : "", "", content].filter(Boolean).join("\n"),
      },
      firebaseUser?.uid
    );
    setEntries(getJournalEntries());
    setContent("");
    setMood("");
    setShowNew(false);
    return entry;
  };

  const handleDelete = (id: string) => {
    deleteJournalEntry(id);
    setEntries(getJournalEntries());
  };

  const handleAIFeedback = async () => {
    if (!content.trim()) return;
    setLoadingFeedback(true);
    const reply = await runAiTool(
      "journal",
      `A high school student wrote this journal reflection:\n\nPrompt: ${prompt}\n\nResponse: ${content}\n\nProvide encouraging, constructive feedback. Highlight civic thinking strengths, suggest one deeper question, and recommend one next action step.`
    );
    setAiFeedback(reply);
    setLoadingFeedback(false);
  };

  return (
    <div className="pb-20">
      <div className="civic-gradient-primary text-white p-4">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={24} />
          <h1 className="text-xl font-bold">Civic Journal</h1>
        </div>
        <p className="text-sm opacity-90">Reflect, write, and grow — open-ended space for your civic journey</p>
      </div>

      <div className="p-4 space-y-4">
        <Button onClick={() => setShowNew(!showNew)} className="w-full">
          <Plus size={16} className="mr-2" /> New Entry
        </Button>

        {showNew && (
          <motion.div className="civic-card space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div>
              <label className="text-sm font-medium">Prompt</label>
              <select
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full mt-1 text-sm border rounded-lg px-3 py-2"
              >
                {defaultPrompts.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <Textarea
              placeholder="Write your reflection..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px]"
            />
            <Input placeholder="Mood (optional)" value={mood} onChange={(e) => setMood(e.target.value)} />
            <div className="flex gap-2 flex-wrap">
              <Button onClick={handleSave} disabled={!content.trim()}>Save Entry</Button>
              <Button variant="outline" onClick={handleAIFeedback} disabled={loadingFeedback || !content.trim()}>
                <Sparkles size={14} className="mr-1" />
                {loadingFeedback ? "Getting feedback..." : "AI Feedback"}
              </Button>
            </div>
            {aiFeedback && (
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-sm whitespace-pre-line">
                {aiFeedback}
              </div>
            )}
          </motion.div>
        )}

        <h3 className="font-bold text-sm">Your Entries ({entries.length})</h3>
        {entries.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No entries yet. Start reflecting!</p>
        )}
        {entries.map((entry) => (
          <div key={entry.id} className="civic-card">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{new Date(entry.createdAt).toLocaleDateString()}</p>
                <p className="text-sm font-medium mt-1">{entry.prompt}</p>
                <p className="text-sm mt-2 whitespace-pre-line">{entry.content}</p>
                {entry.mood && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full mt-2 inline-block">{entry.mood}</span>}
              </div>
              <button onClick={() => handleDelete(entry.id)} className="p-1 text-red-400 hover:text-red-600">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}

        <CivicAcademyThinkDeeper
          topic={showNew && prompt ? prompt : "civic journal reflection"}
          slideContent={
            showNew
              ? `Journal prompt: ${prompt}`
              : "Civic Journal — open-ended reflections on civic learning and community."
          }
          activityType="journal reflection"
          studentWork={showNew && content.trim() ? content : entries[0]?.content}
          toolContext={`Saved entries: ${entries.length}.${entries[0] ? ` Latest prompt: ${entries[0].prompt}.` : ""}`}
        />
      </div>
    </div>
  );
}
