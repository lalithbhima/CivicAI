import { useEffect } from "react";
import AuthScreen from "@/components/AuthScreen";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import OnboardingScreen from "@/components/OnboardingScreen";

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, hasCompletedOnboarding } = useAuth();

  useEffect(() => {
    if (isAuthenticated && hasCompletedOnboarding) {
      navigate("/");
    }
  }, [isAuthenticated, hasCompletedOnboarding, navigate]);

  if (isAuthenticated && !hasCompletedOnboarding) {
    return <OnboardingScreen onComplete={() => navigate("/")} />;
  }

  if (isAuthenticated && hasCompletedOnboarding) {
    return null;
  }

  return <AuthScreen onAuthenticated={() => navigate("/")} />;
}
