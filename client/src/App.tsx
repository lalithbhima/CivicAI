import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AccessibilityProvider } from "./contexts/AccessibilityContext";
import { LocationProvider } from "./contexts/LocationContext";
import LocationSetupDialog from "./components/LocationSetupDialog";
import RemindersBootstrap from "./components/RemindersBootstrap";
import { UserProvider } from "./contexts/UserContext";
import WelcomeScreen from "./components/WelcomeScreen";
import AuthScreen from "./components/AuthScreen";
import OnboardingScreen from "./components/OnboardingScreen";
import Home from "./pages/Home";
import News from "./pages/News";
import Events from "./pages/Events";
import FindOfficials from "./pages/FindOfficials";
import VoterTools from "./pages/VoterTools";
import CivicMegaQuiz from "./pages/CivicMegaQuiz";
import Settings from "./pages/Settings";
import Navigation from "./components/Navigation";
import GlobalCivicAgent from "./components/GlobalCivicAgent";
import NotFound from "@/pages/not-found";
import AIChat from "./pages/AIChat";
import AISummarizer from "./pages/ai-summarizer";
import AIQuiz from "./pages/ai-quiz";
import AIScenario from "./pages/ai-scenario";
import AIVoice from "./pages/ai-voice";
import AIPolicy from "./pages/ai-policy";
import AISimplify from "./pages/ai-simplify";
import AIJudging from "./pages/ai-judging";
import AISuperAgent from "./pages/ai-super-agent";
import Curriculum from "./pages/Curriculum";
import CurriculumModule from "./pages/CurriculumModule";
import Journal from "./pages/Journal";
import QRGenerator from "./pages/QRGenerator";
import FundingFinder from "./pages/FundingFinder";
import YouthConnections from "./pages/YouthConnections";
import Glossary from "./pages/Glossary";
import YouthPortfolio from "./pages/YouthPortfolio";
import PeerCircles from "./pages/PeerCircles";
import ActionPlaybooks from "./pages/ActionPlaybooks";
import AccessibilitySuite from "./pages/AccessibilitySuite";
import CivicCalendarPage from "./pages/CivicCalendarPage";
import SkillsCredentials from "./pages/SkillsCredentials";
import ParentBridge from "./pages/ParentBridge";
import ParentView from "./pages/ParentView";
import ImpactMap from "./pages/ImpactMap";
import VerifiedSourcesHub from "./pages/VerifiedSourcesHub";
import AuthPage from "./pages/Auth";
import ResourcePage from "./pages/ResourcePage";
import { useClickSounds } from "./hooks/useClickSounds";

type AppPhase = "loading" | "welcome" | "auth" | "onboarding" | "main";

function AppRouter() {
  const { isAuthenticated, isLoading, hasCompletedOnboarding } = useAuth();
  const [location] = useLocation();
  const [phase, setPhase] = useState<AppPhase>("loading");

  // Public QR scan pages — no login required
  if (location.startsWith("/resource/")) {
    return (
      <div className="civicai-shell">
        <div className="civicai-shell-main">
          <ResourcePage />
        </div>
      </div>
    );
  }

  // Parent / guardian share links — no login required
  if (location.startsWith("/parent/")) {
    return (
      <div className="civicai-shell">
        <div className="civicai-shell-main">
          <ParentView />
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!isLoading && phase === "loading") {
      setPhase("welcome");
    }
  }, [isLoading, phase]);

  const handleWelcomeComplete = () => {
    if (isAuthenticated && !hasCompletedOnboarding) {
      setPhase("onboarding");
    } else {
      setPhase("auth");
    }
  };

  const handleAuthComplete = (next: "onboarding" | "main") => {
    setPhase(next);
  };

  const handleOnboardingComplete = () => {
    setPhase("main");
  };

  if (phase === "loading") {
    return (
      <div className="civicai-shell flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading CIVICAI...</p>
        </div>
      </div>
    );
  }

  if (phase === "welcome") {
    return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  if (phase === "auth") {
    return (
      <AuthScreen
        onAuthenticated={handleAuthComplete}
        onBack={() => setPhase("welcome")}
      />
    );
  }

  if (phase === "onboarding") {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="civicai-shell overflow-x-hidden">
      {/* Phone status chrome — mobile only */}
      <div className="md:hidden bg-gray-900 dark:bg-gray-800 text-white text-xs px-4 py-1 flex justify-between items-center">
        <span>{new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
        <div className="flex items-center space-x-1">
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-2 h-1 bg-white rounded-full"></div>
        </div>
      </div>

      <div className="civicai-shell-main relative pb-20 md:pb-24">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/news" component={News} />
          <Route path="/events" component={Events} />
          <Route path="/officials" component={FindOfficials} />
          <Route path="/voter-tools" component={VoterTools} />
          <Route path="/games" component={CivicMegaQuiz} />
          <Route path="/mega-quiz" component={CivicMegaQuiz} />
          <Route path="/settings" component={Settings} />
          <Route path="/curriculum" component={Curriculum} />
          <Route path="/curriculum/:moduleId" component={CurriculumModule} />
          <Route path="/journal" component={Journal} />
          <Route path="/qr" component={QRGenerator} />
          <Route path="/funding" component={FundingFinder} />
          <Route path="/connections" component={YouthConnections} />
          <Route path="/glossary" component={Glossary} />
          <Route path="/portfolio" component={YouthPortfolio} />
          <Route path="/circles" component={PeerCircles} />
          <Route path="/playbooks" component={ActionPlaybooks} />
          <Route path="/accessibility" component={AccessibilitySuite} />
          <Route path="/civic-calendar" component={CivicCalendarPage} />
          <Route path="/credentials" component={SkillsCredentials} />
          <Route path="/parent-bridge" component={ParentBridge} />
          <Route path="/impact-map" component={ImpactMap} />
          <Route path="/verified-sources" component={VerifiedSourcesHub} />
          <Route path="/auth" component={AuthPage} />
          <Route path="/resource/:slug" component={ResourcePage} />
          <Route path="/ai" component={AIChat} />
          <Route path="/ai-chat" component={AIChat} />
          <Route path="/ai-summarizer" component={AISummarizer} />
          <Route path="/ai-quiz" component={AIQuiz} />
          <Route path="/ai-scenario" component={AIScenario} />
          <Route path="/ai-voice" component={AIVoice} />
          <Route path="/ai-policy" component={AIPolicy} />
          <Route path="/ai-simplify" component={AISimplify} />
          <Route path="/ai-judging" component={AIJudging} />
          <Route path="/ai-super-agent" component={AISuperAgent} />
          <Route component={NotFound} />
        </Switch>
      </div>

      <Navigation />
      <LocationSetupDialog />
      <RemindersBootstrap />
      <GlobalCivicAgent />
    </div>
  );
}

function App() {
  useClickSounds();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <AccessibilityProvider>
            <LocationProvider>
              <UserProvider>
                <TooltipProvider>
                  <Toaster />
                  <AppRouter />
                </TooltipProvider>
              </UserProvider>
            </LocationProvider>
          </AccessibilityProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
