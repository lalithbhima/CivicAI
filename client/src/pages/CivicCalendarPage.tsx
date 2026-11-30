import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  Calendar,
  List,
  Mail,
  Plus,
  Sparkles,
  Trash2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useToast } from "@/hooks/use-toast";
import {
  addEvent,
  categoryToEventType,
  emailParticipantsForEvent,
  getEvents,
  getEventsNeedingReminder,
  normalizeEventTime,
  removeEvent,
  toIsoDateString,
  updateEvent,
  type CivicCalendarEvent,
} from "@/lib/civicCalendarStorage";
import { participantEmailsFromEvent } from "@shared/participantEmails";
import { flushDueCalendarReminders } from "@/lib/calendarReminderWorker";
import {
  fetchLiveEventsNearLocation,
  type FilteredCivicEvent,
} from "@/lib/eventsService";
import { getFeaturedEvent, getOtherEvents, type CivicEvent } from "@/data/regionData";
import CivicAcademyThinkDeeper from "@/components/CivicAcademyThinkDeeper";
import { isCalendarAppsScriptConfigured } from "@/lib/calendarEmailSend";

const EVENT_TYPES = [
  "election",
  "registration",
  "meeting",
  "volunteer",
  "hearing",
  "deadline",
  "other",
] as const;

function monthMatrix(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function todayIso() {
  const n = new Date();
  return isoDate(n.getFullYear(), n.getMonth(), n.getDate());
}

type RecEvent = {
  key: string;
  title: string;
  dateLabel: string;
  dateIso: string;
  time?: string;
  location?: string;
  notes?: string;
  type: (typeof EVENT_TYPES)[number];
  url?: string;
};

function fromLive(e: FilteredCivicEvent): RecEvent | null {
  const dateIso = toIsoDateString(e.date, e.dateIso);
  if (!dateIso) return null;
  return {
    key: e.id,
    title: e.title,
    dateLabel: e.date,
    dateIso,
    time: normalizeEventTime(e.time),
    location: e.location,
    notes: e.description,
    type: categoryToEventType(e.category),
    url: e.url,
  };
}

function fromStatic(e: CivicEvent): RecEvent | null {
  const dateIso = toIsoDateString(e.date);
  if (!dateIso) return null;
  return {
    key: `static-${e.id}`,
    title: e.title,
    dateLabel: e.date,
    dateIso,
    time: normalizeEventTime(e.time),
    location: e.location,
    notes: e.description,
    type: categoryToEventType(e.category),
    url: e.url,
  };
}

export default function CivicCalendarPage() {
  const [, navigate] = useLocation();
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;
  const { location, locationLabel } = useLocationContext();
  const { toast } = useToast();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [view, setView] = useState<"month" | "list">("month");
  const [events, setEvents] = useState<CivicCalendarEvent[]>([]);
  const [reminders, setReminders] = useState<CivicCalendarEvent[]>([]);
  const [recommended, setRecommended] = useState<RecEvent[]>([]);
  const [recLoading, setRecLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("");
  const [type, setType] = useState<(typeof EVENT_TYPES)[number]>("meeting");
  const [locationText, setLocationText] = useState("");
  const [notes, setNotes] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [defaultParticipants, setDefaultParticipants] = useState("");
  const [emailEdits, setEmailEdits] = useState<Record<string, string>>({});
  const [sendingInvite, setSendingInvite] = useState<string | null>(null);

  const organizerName = firebaseUser?.displayName || firebaseUser?.email || undefined;

  const refresh = () => {
    setEvents(getEvents(uid));
    setReminders(getEventsNeedingReminder(uid));
  };

  useEffect(() => {
    refresh();
    void flushDueCalendarReminders(uid).then(() => refresh());
    const id = window.setInterval(() => {
      void flushDueCalendarReminders(uid).then(() => refresh());
    }, 30_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setRecLoading(true);
      try {
        let pool: RecEvent[] = [];
        if (location) {
          const result = await fetchLiveEventsNearLocation(
            location,
            locationLabel || location.zip,
          );
          pool = result.events.map(fromLive).filter((x): x is RecEvent => Boolean(x));
        }
        if (!pool.length) {
          const curated = [getFeaturedEvent(), ...getOtherEvents()]
            .map(fromStatic)
            .filter((x): x is RecEvent => Boolean(x));
          pool = curated;
        }
        const today = todayIso();
        const already = new Set(
          getEvents(uid)
            .map((e) => e.sourceEventId || e.title.toLowerCase())
            .filter(Boolean),
        );
        const ranked = [...pool].sort((a, b) => {
          const aToday = a.dateIso === today ? 0 : 1;
          const bToday = b.dateIso === today ? 0 : 1;
          if (aToday !== bToday) return aToday - bToday;
          return a.dateIso.localeCompare(b.dateIso);
        });
        const picked = ranked
          .filter((r) => !already.has(r.key) && !already.has(r.title.toLowerCase()))
          .filter((r) => r.dateIso >= today)
          .slice(0, 5);
        if (!cancelled) setRecommended(picked);
      } finally {
        if (!cancelled) setRecLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [location, locationLabel, uid, events.length]);

  const cells = useMemo(() => monthMatrix(year, month), [year, month]);
  const monthLabel = new Date(year, month, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CivicCalendarEvent[]>();
    for (const ev of events) {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [events]);

  const listEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""),
      ),
    [events],
  );

  const handleAdd = () => {
    if (!title.trim() || !date) return;
    const participants = (emailDraft || defaultParticipants).trim();
    addEvent(
      {
        title: title.trim(),
        date,
        time: time || undefined,
        type,
        location: locationText.trim() || undefined,
        notes: notes.trim() || undefined,
        remindEmail: participants || undefined,
        remindPush: false,
      },
      uid,
      { sendInvites: Boolean(participants), organizerName },
    );
    if (participants) setDefaultParticipants(participants);
    setTitle("");
    setTime("");
    setLocationText("");
    setNotes("");
    setEmailDraft("");
    setShowAdd(false);
    refresh();
    toast({
      title: participants ? "Event saved · invites sent" : "Event saved",
      description: participants
        ? `Invitation sent. A reminder will go out at the event time.`
        : "Add an email to send a CIVICAI reminder at the event time.",
    });
  };

  const addRecommended = (rec: RecEvent) => {
    const participants = defaultParticipants.trim();
    addEvent(
      {
        title: rec.title,
        date: rec.dateIso,
        time: rec.time,
        type: rec.type,
        location: rec.location,
        notes: [rec.notes, rec.url ? `More info: ${rec.url}` : ""].filter(Boolean).join("\n\n"),
        remindEmail: participants || undefined,
        sourceEventId: rec.key,
        remindPush: false,
      },
      uid,
      { sendInvites: Boolean(participants), organizerName },
    );
    refresh();
    setView("list");
    toast({
      title: "Added to your calendar",
      description: participants
        ? `Invitation sent. Reminder scheduled for the event time.`
        : "Add an email in List view to get a reminder at the event time.",
    });
  };

  const saveParticipantEmails = (ev: CivicCalendarEvent, raw: string) => {
    updateEvent(ev.id, { remindEmail: raw.trim() || undefined }, uid);
    if (raw.trim()) setDefaultParticipants(raw.trim());
    refresh();
  };

  const handleSendInvite = async (ev: CivicCalendarEvent) => {
    setSendingInvite(ev.id);
    try {
      const ok = await emailParticipantsForEvent(uid, ev.id, organizerName);
      toast({
        title: ok ? "Invites sent" : "Could not send invites",
        description: ok
          ? "Invitation sent from CIVICAI Civic Calendar."
          : "Could not send. Confirm the email address and try again.",
        variant: ok ? "default" : "destructive",
      });
    } finally {
      setSendingInvite(null);
    }
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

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
          <Calendar size={24} />
          <h1 className="text-xl font-bold">Civic Calendar</h1>
        </div>
        <p className="text-sm opacity-90 pl-10">
          Add your email and time — CIVICAI reminds you when it starts
        </p>
      </div>

      <div className="p-4 space-y-4">
        {!isCalendarAppsScriptConfigured() && (
          <div className="civic-card border border-amber-200 bg-amber-50/80 text-amber-950 text-xs">
            Calendar email is still connecting. Try again in a moment.
          </div>
        )}
        <div className="civic-card space-y-3 border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-sky-50 dark:to-slate-900">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Sparkles size={16} className="text-primary" />
                Recommended events
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                From the Events page · up to 5 · tap to add to your calendar
              </p>
            </div>
            {recLoading && (
              <span className="text-[10px] text-muted-foreground">Updating…</span>
            )}
          </div>
          {recommended.length === 0 && !recLoading ? (
            <p className="text-xs text-muted-foreground py-2">
              No upcoming public meetings to recommend right now. Check the Events page or add your
              own.
            </p>
          ) : (
            <div className="space-y-2">
              {recommended.map((rec) => (
                <button
                  key={rec.key}
                  type="button"
                  onClick={() => addRecommended(rec)}
                  className="w-full text-left rounded-xl border bg-background/80 hover:border-primary/50 hover:bg-primary/5 transition-colors p-3 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-snug">{rec.title}</p>
                    <span className="text-[10px] shrink-0 rounded-full bg-primary/10 text-primary px-2 py-0.5">
                      Add
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {rec.dateLabel}
                    {rec.time ? ` · ${rec.time}` : ""}
                    {rec.location ? ` · ${rec.location}` : ""}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {reminders.length > 0 && (
          <div className="civic-card border border-amber-300 bg-amber-50 space-y-2">
            <p className="text-sm font-semibold flex items-center gap-1.5 text-amber-900">
              <Mail size={16} /> Email reminders queued ({reminders.length})
            </p>
            {reminders.map((r) => (
              <div key={r.id} className="text-sm">
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-amber-800/80">
                  {r.date}
                  {r.time ? ` · ${r.time}` : ""} → {participantEmailsFromEvent(r).join(", ")}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant={view === "month" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setView("month")}
          >
            <Calendar size={14} className="mr-1" /> Month
          </Button>
          <Button
            variant={view === "list" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setView("list")}
          >
            <List size={14} className="mr-1" /> List
          </Button>
        </div>

        <Button className="w-full" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={16} className="mr-2" /> Add custom event
        </Button>

        {showAdd && (
          <div className="civic-card space-y-3">
            <Input placeholder="Event title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as (typeof EVENT_TYPES)[number])}
              className="w-full text-sm border rounded-lg px-3 py-2 bg-background"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <Input
              placeholder="Location (optional)"
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
            />
            <Textarea
              placeholder="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[70px]"
            />
            <Input
              type="text"
              placeholder="Your email for the reminder"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              CIVICAI emails you now, then again at the date and time above.
            </p>
            <div className="flex gap-2">
              <Button onClick={handleAdd} disabled={!title.trim() || !date}>
                Save event
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {view === "month" ? (
          <div className="civic-card space-y-3">
            <div className="flex items-center justify-between">
              <Button size="sm" variant="ghost" onClick={() => shiftMonth(-1)}>
                ‹
              </Button>
              <p className="text-sm font-semibold">{monthLabel}</p>
              <Button size="sm" variant="ghost" onClick={() => shiftMonth(1)}>
                ›
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (d == null) return <div key={`e-${i}`} className="h-12" />;
                const key = isoDate(year, month, d);
                const dayEvents = eventsByDate.get(key) || [];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDate(key);
                      setView("list");
                    }}
                    className={`h-12 rounded-lg border text-left p-1 overflow-hidden ${
                      dayEvents.length
                        ? "border-primary/40 bg-primary/5"
                        : "border-transparent bg-muted/30"
                    }`}
                  >
                    <span className="text-[11px] font-medium">{d}</span>
                    {dayEvents.slice(0, 2).map((ev) => (
                      <span
                        key={ev.id}
                        className="block text-[8px] truncate text-primary leading-tight"
                      >
                        {ev.title}
                      </span>
                    ))}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="civic-card space-y-2">
              <p className="text-xs font-medium flex items-center gap-1.5">
                <Mail size={14} className="text-primary" />
                Reminder email
              </p>
              <Input
                type="text"
                placeholder="you@school.edu"
                value={defaultParticipants}
                onChange={(e) => setDefaultParticipants(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">
                Used when you add recommended events. You get an invite now and a reminder at the
                meeting time.
              </p>
            </div>

            {listEvents.length === 0 ? (
              <div className="civic-card text-center py-10">
                <p className="text-sm text-muted-foreground">
                  No events yet — add a custom event or tap a recommendation above.
                </p>
              </div>
            ) : (
              listEvents.map((ev) => (
                <div key={ev.id} className="civic-card space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {ev.date}
                        {ev.time ? ` · ${ev.time}` : ""}
                      </p>
                      <p className="font-medium text-sm">{ev.title}</p>
                      <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full capitalize">
                        {ev.type}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="p-1 text-red-400 hover:text-red-600"
                      onClick={() => {
                        removeEvent(ev.id, uid);
                        refresh();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {ev.location && <p className="text-xs text-muted-foreground">{ev.location}</p>}
                  {ev.notes && <p className="text-xs whitespace-pre-wrap">{ev.notes}</p>}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Input
                      type="text"
                      placeholder="your email for reminders"
                      className="h-8 min-w-[12rem] flex-1 text-xs"
                      value={emailEdits[ev.id] ?? ev.remindEmail ?? ""}
                      onChange={(e) =>
                        setEmailEdits((prev) => ({ ...prev, [ev.id]: e.target.value }))
                      }
                      onBlur={(e) => {
                        const val = e.target.value;
                        if (val !== (ev.remindEmail || "")) saveParticipantEmails(ev, val);
                        setEmailEdits((prev) => {
                          const next = { ...prev };
                          delete next[ev.id];
                          return next;
                        });
                      }}
                    />
                    {participantEmailsFromEvent(ev).length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                        disabled={sendingInvite === ev.id}
                        onClick={() => handleSendInvite(ev)}
                      >
                        <Mail size={12} className="mr-1" />
                        {sendingInvite === ev.id ? "Sending…" : "Send invite now"}
                      </Button>
                    )}
                    {ev.emailReminderStatus === "sent" ? (
                      <span className="text-[10px] text-emerald-700 flex items-center gap-0.5">
                        <Check size={12} /> Reminder sent
                      </span>
                    ) : participantEmailsFromEvent(ev).length ? (
                      <span className="text-[10px] text-primary">
                        Auto reminder at meeting time
                      </span>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Add email for reminder</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <CivicAcademyThinkDeeper
          topic="civic calendar and civic participation"
          slideContent={`Civic Calendar — elections, meetings, volunteer shifts, and reminders${locationLabel ? ` near ${locationLabel}` : ""}.`}
          activityType="civic calendar"
          toolContext={`View: ${view}. Your events: ${events.length}. Recommended: ${recommended.length}. Reminders due: ${reminders.length}.`}
        />
      </div>
    </div>
  );
}
