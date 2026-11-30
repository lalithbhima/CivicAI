export interface JournalEntry {
  id: string;
  prompt: string;
  content: string;
  moduleId?: string;
  lessonId?: string;
  mood?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "civic-journal-entries";

export function getJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveJournalEntry(entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt"> & { id?: string }): JournalEntry {
  const entries = getJournalEntries();
  const now = new Date().toISOString();
  if (entry.id) {
    const idx = entries.findIndex((e) => e.id === entry.id);
    if (idx >= 0) {
      entries[idx] = { ...entries[idx], ...entry, updatedAt: now };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return entries[idx];
    }
  }
  const newEntry: JournalEntry = {
    id: crypto.randomUUID(),
    prompt: entry.prompt,
    content: entry.content,
    moduleId: entry.moduleId,
    lessonId: entry.lessonId,
    mood: entry.mood,
    createdAt: now,
    updatedAt: now,
  };
  entries.unshift(newEntry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  return newEntry;
}

export function deleteJournalEntry(id: string): void {
  const entries = getJournalEntries().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}
