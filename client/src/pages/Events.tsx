import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFeaturedEvent, getOtherEvents, getEventStats, type CivicEvent } from "@/data/regionData";
import { useLocationContext } from "@/contexts/LocationContext";
import {
  EVENTS_LIVE_REFRESH_MS,
  fetchLiveEventsNearLocation,
  type FilteredCivicEvent,
} from "@/lib/eventsService";
import TabVoiceGuide from "@/components/TabVoiceGuide";
import { slugOrbId } from "@/lib/tabVoiceGuide";

type DisplayEvent = CivicEvent & { isLive?: boolean; liveId?: string };

function liveToDisplay(e: FilteredCivicEvent, index: number): DisplayEvent {
  return {
    id: 90000 + index,
    liveId: e.id,
    title: e.title,
    description: e.description,
    date: e.date,
    time: e.time,
    location: e.location,
    category: e.category,
    ageAppropriate: e.ageAppropriate,
    isVirtual: e.isVirtual,
    url: e.url,
    isLive: true,
  };
}

export default function Events() {
  const { locationLabel, requestLocationPrompt, location } = useLocationContext();
  const staticFeatured = getFeaturedEvent();
  const staticOther = getOtherEvents();
  const baseStats = getEventStats(new Date("2026-06-11"));

  const [liveEvents, setLiveEvents] = useState<FilteredCivicEvent[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveMessage, setLiveMessage] = useState<string | null>(null);
  const [liveOk, setLiveOk] = useState(false);

  const categories = ["All", "Community", "Education", "Celebration", "Volunteer"];

  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    if (!location) {
      setLiveEvents([]);
      setLiveMessage(null);
      setLiveOk(false);
      return;
    }
    let cancelled = false;

    const load = async (opts?: { soft?: boolean }) => {
      if (!opts?.soft) {
        setLiveLoading(true);
        setLiveMessage(null);
      }
      try {
        const result = await fetchLiveEventsNearLocation(location, locationLabel || location.zip);
        if (cancelled) return;
        setLiveEvents(result.events);
        setLiveOk(result.source === "live" && result.events.length > 0);
        setLiveMessage(result.message || null);
      } catch {
        if (!cancelled && !opts?.soft) {
          setLiveEvents([]);
          setLiveMessage("Could not load live events. Showing curated local events.");
        }
      } finally {
        if (!cancelled) setLiveLoading(false);
      }
    };

    void load();

    const interval = window.setInterval(() => {
      void load({ soft: true });
    }, EVENTS_LIVE_REFRESH_MS);

    const onFocus = () => {
      void load({ soft: true });
    };
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [location, locationLabel]);

  const liveDisplay = useMemo(() => liveEvents.map(liveToDisplay), [liveEvents]);

  const allEvents: DisplayEvent[] = useMemo(() => {
    if (liveDisplay.length) return liveDisplay;
    return staticOther;
  }, [liveDisplay, staticOther]);

  const featuredEvent: DisplayEvent = liveDisplay[0] || staticFeatured;

  const filteredEvents = useMemo(() => {
    const pool = allEvents;
    if (selectedCategory === "All") return pool;
    return pool.filter((event) => event.category === selectedCategory);
  }, [allEvents, selectedCategory]);

  const stats = useMemo(
    () => ({
      upcoming: (liveDisplay.length || baseStats.upcoming),
      thisWeek: baseStats.thisWeek,
      virtual: liveDisplay.filter((e) => e.isVirtual).length || baseStats.virtual,
    }),
    [liveDisplay, baseStats],
  );

  return (
    <div className="pb-20 min-h-screen bg-background">
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <Calendar size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Civic Events</h1>
            <p className="text-sm opacity-90">
              {locationLabel
                ? `Live meetings within 100 miles of ${locationLabel}`
                : "Official city council & commission meetings"}
            </p>
            {!location && (
              <button
                type="button"
                data-tab-orb="search"
                data-tab-label="Set address location button"
                onClick={requestLocationPrompt}
                className="mt-2 text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-full inline-flex items-center gap-1"
              >
                <MapPin size={12} /> Set address for live public meetings
              </button>
            )}
            {location && (
              <p
                data-tab-orb="search"
                data-tab-label={`Location near ${locationLabel}`}
                className="mt-2 text-xs opacity-80"
              >
                Showing results near {locationLabel}
              </p>
            )}
          </div>
        </div>
      </div>

      <TabVoiceGuide tab="events" />

      <div className="p-4 space-y-6">
        {location && liveLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="animate-spin" size={16} />
            Loading live Legistar meetings within 100 miles of your address…
          </div>
        )}

        {location && liveOk && (
          <Badge className="bg-green-600 text-white hover:bg-green-600">
            <Sparkles size={12} className="mr-1" /> Live · within 100 miles · auto-refresh
          </Badge>
        )}

        {liveMessage && !liveLoading && !liveDisplay.length && (
          <Card className="civic-card border-dashed">
            <CardContent className="p-3 text-sm text-muted-foreground">{liveMessage}</CardContent>
          </Card>
        )}

        {liveMessage && !liveLoading && liveDisplay.length > 0 && (
          <p className="text-xs text-muted-foreground">{liveMessage}</p>
        )}

        <motion.div
          data-tab-orb="info"
          data-tab-label="Event stats: upcoming, this week, virtual"
          className="grid grid-cols-3 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div
            data-tab-orb="stat-upcoming"
            data-tab-label="Upcoming meetings count"
            className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-3 text-center"
          >
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.upcoming}</div>
            <div className="text-xs text-blue-600 dark:text-blue-400">Upcoming</div>
          </div>
          <div
            data-tab-orb="stat-this-week"
            data-tab-label="This week meetings count"
            className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-3 text-center"
          >
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.thisWeek}</div>
            <div className="text-xs text-green-600 dark:text-green-400">This Week</div>
          </div>
          <div
            data-tab-orb="stat-virtual"
            data-tab-label="Virtual meetings count"
            className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-3 text-center"
          >
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.virtual}</div>
            <div className="text-xs text-purple-600 dark:text-purple-400">Virtual</div>
          </div>
        </motion.div>

        <motion.div
          data-tab-orb="tools"
          data-tab-label="Event category filter buttons"
          className="flex space-x-2 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {categories.map((category) => (
            <Button
              key={category}
              data-tab-orb={slugOrbId("cat", category)}
              data-tab-label={`${category} category button`}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              className="whitespace-nowrap civic-button"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </motion.div>

        <motion.div
          data-tab-orb="event-featured"
          data-tab-label={`Featured meeting: ${featuredEvent.title}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="civic-gradient-warm text-white border-0">
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <Badge className="bg-white/20 text-white border-white/30">
                  {featuredEvent.isLive ? "Live Featured" : "Featured Event"}
                </Badge>
                {featuredEvent.ageAppropriate && (
                  <Badge className="bg-white/20 text-white border-white/30">Kid-Friendly</Badge>
                )}
              </div>
              <CardTitle className="text-xl">{featuredEvent.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm opacity-90 mb-4">{featuredEvent.description}</p>
              <div className="mb-2 text-sm text-white/90 font-semibold">
                Next meeting:{" "}
                <b>{featuredEvent.date}</b> at {featuredEvent.time}
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm">
                  <Calendar size={16} className="mr-2" />
                  {featuredEvent.date}
                </div>
                <div className="flex items-center text-sm">
                  <Clock size={16} className="mr-2" />
                  {featuredEvent.time}
                </div>
                <div className="flex items-center text-sm">
                  <MapPin size={16} className="mr-2" />
                  {featuredEvent.location}
                </div>
              </div>
              {featuredEvent.url && (
                <a href={featuredEvent.url} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-white text-orange-600 hover:bg-white/90 w-full">
                    {featuredEvent.isLive ? "View Agenda" : "View Event"}{" "}
                    <ExternalLink size={16} className="ml-2" />
                  </Button>
                </a>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          data-tab-orb="list"
          data-tab-label="Public meetings list"
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-lg font-bold text-foreground">
            {liveDisplay.length ? "Public Meetings Near You" : "All Events"}
          </h3>
          {filteredEvents.length === 0 ? (
            <Card className="civic-card">
              <CardContent className="p-4 text-sm text-muted-foreground">
                No events in this category. Try another filter or set your address for live results.
              </CardContent>
            </Card>
          ) : (
            filteredEvents.map((event, index) => (
              <motion.div
                key={event.liveId || event.id}
                data-tab-orb={slugOrbId("event", `${event.liveId || event.id}-${event.title}`)}
                data-tab-label={`Meeting: ${event.title}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
              >
                <Card className="civic-card cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center flex-wrap gap-2 mb-2">
                          <Badge variant="secondary">{event.category}</Badge>
                          {event.isLive && (
                            <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                              Live
                            </Badge>
                          )}
                          {event.ageAppropriate && (
                            <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                              Kid-Friendly
                            </Badge>
                          )}
                          {event.isVirtual && (
                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                              Virtual
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-semibold text-foreground mb-2">{event.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{event.description}</p>
                      </div>
                    </div>

                    <div className="space-y-1 mb-4">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar size={14} className="mr-2" />
                        {event.date}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock size={14} className="mr-2" />
                        {event.time}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin size={14} className="mr-2" />
                        {event.location}
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      {event.url ? (
                        <a href={event.url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" className="civic-button civic-button-primary">
                            {event.isLive ? "View Agenda" : "View Event"}{" "}
                            <ExternalLink size={14} className="ml-1" />
                          </Button>
                        </a>
                      ) : (
                        <Button size="sm" className="civic-button civic-button-primary">
                          Join Event
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </motion.div>

        {!liveDisplay.length && !liveLoading && (
          <p className="text-xs text-muted-foreground text-center">
            Curated Sacramento-area sample events. Set your address for live council & commission meetings from{" "}
            <a
              href="https://webapi.legistar.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Legistar
            </a>
            .
          </p>
        )}

        <motion.div
          className="bg-success/10 border border-success/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center flex-shrink-0">
              <Calendar size={16} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-success mb-1">Participation Tip!</h4>
              <p className="text-sm text-foreground">
                Live meetings are pulled fresh from{" "}
                <a
                  href="https://webapi.legistar.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Legistar
                </a>{" "}
                for city halls within 100 miles of your address — council, committees, and commissions.
                Always verify time and location on the official agenda page.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
