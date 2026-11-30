import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { flushDueCalendarReminders } from "@/lib/calendarReminderWorker";

/** Background worker: send due CIVICAI calendar reminder emails. */
export default function RemindersBootstrap() {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;

  useEffect(() => {
    const run = async () => {
      try {
        await flushDueCalendarReminders(uid);
      } catch {
        /* ignore */
      }
    };

    void run();
    const id = window.setInterval(() => {
      void flushDueCalendarReminders(uid);
    }, 45_000);
    return () => window.clearInterval(id);
  }, [uid]);

  return null;
}
