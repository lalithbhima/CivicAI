import { motion } from "framer-motion";
import { User, Moon, Sun, Shield, Bell, Info, ChevronRight, LogOut, MapPin, Star, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUser } from "@/contexts/UserContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { useLocationContext } from "@/contexts/LocationContext";

import ActivityLogPanel from "@/components/ActivityLogPanel";
import LocationAddressInput from "@/components/LocationAddressInput";
import { gradeOptions, gradeLabel } from "@/lib/userProfile";
import type { ReactNode } from "react";
import { clearMegaLevelProgress, loadMegaLevelProgress, MEGA_MAX_STARS } from "@/lib/megaLevelProgress";
import {
  clearCurriculumProgress,
  getCompletedLessonCount,
  getCurriculumProgressPercent,
  totalCurriculumLessons,
} from "@/lib/curriculumProgress";
import { getUnlockedBadges } from "@/lib/gameBadges";
import { clearActivityLog } from "@/lib/activityLog";
import { PROGRESS_EVENT } from "@/lib/progressEvents";
import { useToast } from "@/hooks/use-toast";

function SettingRow({
  icon,
  label,
  description,
  children,
  stacked = false,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  children: ReactNode;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <div className="p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors space-y-3">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <div className="text-primary">{icon}</div>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground">{label}</h4>
            <p className="text-sm text-muted-foreground break-words">{description}</p>
          </div>
        </div>
        <div className="pl-[52px]">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
          <div className="text-primary">{icon}</div>
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-foreground">{label}</h4>
          <p className="text-sm text-muted-foreground break-words">{description}</p>
        </div>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { user, updateUser } = useUser();
  const { firebaseUser, profile, isAuthenticated, logout, updateProfileFields } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [, navigate] = useLocation();
  const [notifications, setNotifications] = useState(true);
  const [parentalControls, setParentalControls] = useState(user?.parentalControls || false);
  const { location, locationLabel, setLocationFromSuggestion, setLocationByAddress } = useLocationContext();
  const [editAddress, setEditAddress] = useState(
    location?.addressQuery || (location ? `${location.city}, ${location.state}` : ""),
  );
  const [savingLocation, setSavingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [editName, setEditName] = useState(profile?.name || "");
  const [, setTick] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (profile?.name) setEditName(profile.name);
  }, [profile?.name]);

  useEffect(() => {
    if (location?.addressQuery) setEditAddress(location.addressQuery);
    else if (location) setEditAddress(`${location.city}, ${location.state}`);
  }, [location?.addressQuery, location?.city, location?.state]);

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_EVENT, refresh);
  }, []);

  const mega = loadMegaLevelProgress();
  const curriculumPct = getCurriculumProgressPercent();
  const lessonsDone = getCompletedLessonCount();
  const lessonsTotal = totalCurriculumLessons();
  const badgeCount = getUnlockedBadges(mega).length;

  const displayName = profile?.name || user?.name || "Student";
  const displayGrade = profile?.gradeLevel ? gradeLabel(profile.gradeLevel) : user?.gradeLevel || "Not set";

  const handleResetProgress = () => {
    const ok = window.confirm(
      "Reset all Civic Quest stars, badges, and curriculum lesson progress? This cannot be undone.",
    );
    if (!ok) return;
    clearMegaLevelProgress();
    clearCurriculumProgress();
    clearActivityLog(firebaseUser?.uid);
    try {
      localStorage.removeItem("civic-level-progress");
      localStorage.removeItem("civicai-mega-quiz-progress");
    } catch {
      // ignore
    }
    setTick((t) => t + 1);
    toast({
      title: "Progress reset",
      description: "Stars, badges, and curriculum progress were cleared.",
    });
  };

  const handleGradeLevelChange = async (newGrade: string) => {
    await updateProfileFields({ gradeLevel: newGrade });
    if (user) await updateUser({ gradeLevel: newGrade });
  };

  const handleNameSave = async () => {
    if (editName.trim()) {
      await updateProfileFields({ name: editName.trim() });
      if (user) await updateUser({ name: editName.trim() });
    }
  };

  const handleParentalControlsToggle = async (enabled: boolean) => {
    setParentalControls(enabled);
    if (user) {
      await updateUser({ parentalControls: enabled });
    }
  };

  const settingSections = [
    {
      title: "Account & Sign In",
      items: [
        {
          icon: <User size={20} />,
          label: isAuthenticated ? "Signed in" : "Sign In / Sign Up",
          description: isAuthenticated
            ? firebaseUser?.email || "Firebase account connected"
            : "Sign in to save progress",
          component: isAuthenticated ? (
            <Button size="sm" variant="outline" onClick={() => logout()}>Sign Out</Button>
          ) : (
            <Button size="sm" onClick={() => navigate("/auth")}>Sign In</Button>
          )
        }
      ]
    },
    {
      title: "Your Region",
      items: [
        {
          icon: <MapPin size={20} />,
          label: "Location (city or address)",
          description: locationLabel
            ? `${locationLabel} — used for events, funding, and voting`
            : "Not set — enter a U.S. city or street address",
          stacked: true,
          component: (
            <div className="space-y-2">
              <div className="flex gap-1 items-start">
                <LocationAddressInput
                  value={editAddress}
                  onChange={(v) => {
                    setEditAddress(v);
                    setLocationError("");
                  }}
                  onSelectSuggestion={(s) => {
                    void (async () => {
                      setEditAddress(s.query);
                      setSavingLocation(true);
                      setLocationError("");
                      const ok = await setLocationFromSuggestion(s);
                      setSavingLocation(false);
                      if (!ok) {
                        setLocationError("Couldn’t save that place.");
                      } else {
                        toast({ title: "Location updated", description: s.query });
                      }
                    })();
                  }}
                  className="flex-1 min-w-0"
                  inputClassName="h-8 text-sm"
                  placeholder="City or street address"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 h-8"
                  disabled={editAddress.trim().length < 3 || savingLocation}
                  onClick={() => {
                    void (async () => {
                      setSavingLocation(true);
                      setLocationError("");
                      const ok = await setLocationByAddress(editAddress);
                      setSavingLocation(false);
                      if (!ok) {
                        setLocationError("Couldn’t save that place.");
                      } else {
                        toast({ title: "Location updated", description: editAddress.trim() });
                      }
                    })();
                  }}
                >
                  {savingLocation ? "…" : "Save"}
                </Button>
              </div>
              {locationError && <p className="text-xs text-red-600">{locationError}</p>}
            </div>
          ),
        },
      ],
    },
    {
      title: "Your Profile",
      items: [
        {
          icon: <User size={20} />,
          label: "Name",
          description: displayName,
          stacked: true,
          component: (
            <div className="flex gap-1">
              <Input
                value={editName || profile?.name || ""}
                onChange={(e) => setEditName(e.target.value)}
                className="w-28 h-8 text-sm"
                placeholder="Name"
              />
              <Button size="sm" variant="outline" onClick={handleNameSave}>Save</Button>
            </div>
          )
        },
        {
          icon: <User size={20} />,
          label: "Grade",
          description: displayGrade,
          stacked: true,
          component: (
            <Select value={profile?.gradeLevel || "11"} onValueChange={handleGradeLevelChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gradeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        }
      ]
    },
    {
      title: "Appearance",
      items: [
        {
          icon: theme === "dark" ? <Moon size={20} /> : <Sun size={20} />,
          label: "Dark Mode",
          description: "Switch between light and dark themes",
          component: (
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggleTheme}
            />
          )
        }
      ]
    },
    {
      title: "Privacy & Safety",
      items: [
        {
          icon: <Shield size={20} />,
          label: "Parental Controls",
          description: "Extra safety features for younger users",
          component: (
            <Switch
              checked={parentalControls}
              onCheckedChange={handleParentalControlsToggle}
            />
          )
        },
        {
          icon: <Bell size={20} />,
          label: "Notifications",
          description: "Achievement and progress updates",
          component: (
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          )
        }
      ]
    },
    {
      title: "About",
      items: [
        {
          icon: <Info size={20} />,
          label: "App Version",
          description: "CIVICAI v1.0.0",
          component: <ChevronRight size={16} className="text-muted-foreground" />
        }
      ]
    }
  ];

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="civic-gradient-primary text-white p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm opacity-90">Customize your CIVICAI experience</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* User Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Card className="civic-card">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                  <User size={24} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-foreground truncate">{displayName}</h3>
                  <p className="text-sm text-muted-foreground">{displayGrade}</p>
                  {firebaseUser?.email && (
                    <p className="text-xs text-muted-foreground mt-1 break-all line-clamp-2">{firebaseUser.email}</p>
                  )}
                  <div className="flex items-center mt-2 gap-3 flex-wrap">
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-medium inline-flex items-center gap-1">
                      <Star size={12} className="fill-current" />
                      {mega.totalStars}/{MEGA_MAX_STARS} quest stars
                    </span>
                    <span className="text-xs text-success font-medium inline-flex items-center gap-1">
                      <BookOpen size={12} />
                      {curriculumPct}% curriculum ({lessonsDone}/{lessonsTotal})
                    </span>
                    <span className="text-xs text-muted-foreground">{badgeCount} badges</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Settings Sections */}
        {settingSections.filter((s) => s.items.length > 0).map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 * (sectionIndex + 1) }}
          >
            <Card className="civic-card">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {section.items.length === 0 ? null : section.items.map((item) => (
                  <SettingRow
                    key={item.label}
                    icon={item.icon}
                    label={item.label}
                    description={item.description}
                    stacked={"stacked" in item && Boolean(item.stacked)}
                  >
                    {item.component}
                  </SettingRow>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55 }}
        >
          <ActivityLogPanel />
        </motion.div>

        {/* Help & Support */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h3 className="text-lg font-bold text-foreground">Help & Support</h3>
          
          <Card className="civic-card">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                      <Info size={16} className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-medium text-foreground">How to Play</span>
                  </div>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                      <Shield size={16} className="text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-medium text-foreground">Privacy Policy</span>
                  </div>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                      <Bell size={16} className="text-purple-600 dark:text-purple-400" />
                    </div>
                    <span className="font-medium text-foreground">Contact Support</span>
                  </div>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Reset Progress */}
        <motion.div
          className="bg-warning/10 border border-warning/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-warning rounded-full flex items-center justify-center flex-shrink-0">
              <LogOut size={16} className="text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-warning mb-1">Reset Progress</h4>
              <p className="text-sm text-foreground mb-3">
                This will clear all your game progress, achievements, and points. This action cannot be undone.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="border-warning text-warning hover:bg-warning hover:text-white"
                onClick={handleResetProgress}
              >
                Reset All Progress
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Educational Tip */}
        <motion.div
          className="bg-primary/10 border border-primary/20 rounded-2xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
              <User size={16} className="text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-primary mb-1">Learning Tip!</h4>
              <p className="text-sm text-foreground">
                Civic Academy is designed for high school students. Use "Explain It Simply" on any page
                to adjust how complex ideas are broken down. Create QR codes to share resources with your program!
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
