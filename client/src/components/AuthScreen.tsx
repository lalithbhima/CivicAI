import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { isProfileComplete, loadProfile } from "@/lib/userProfile";
import { auth } from "@/config/firebase";
import { LogIn, UserPlus, Mail, ArrowLeft, ArrowRight } from "lucide-react";
import proLogo from "@/assets/prologo.png";

interface AuthScreenProps {
  onAuthenticated: (next: "onboarding" | "main") => void;
  onBack?: () => void;
}

export default function AuthScreen({ onAuthenticated, onBack }: AuthScreenProps) {
  const {
    signIn,
    signUp,
    signInWithGoogle,
    logout,
    isAuthenticated,
    hasCompletedOnboarding,
    profile,
    firebaseUser,
  } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);

  const resolveNextPhase = (): "onboarding" | "main" => {
    const uid = auth.currentUser?.uid;
    if (!uid) return "onboarding";
    return isProfileComplete(loadProfile(uid)) ? "main" : "onboarding";
  };

  const showReturningSession = isAuthenticated && hasCompletedOnboarding && !showLoginForm;

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      onAuthenticated(resolveNextPhase());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      if (msg.includes("auth/invalid-credential")) {
        setError("Invalid email or password. Please try again.");
      } else if (msg.includes("auth/email-already-in-use")) {
        setError("This email is already registered. Try signing in instead.");
      } else if (msg.includes("auth/weak-password")) {
        setError("Password should be at least 6 characters.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await signInWithGoogle();
      onAuthenticated(resolveNextPhase());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed";
      if (!msg.includes("popup-closed")) {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setLoading(true);
    try {
      await logout();
      setShowLoginForm(true);
      setEmail("");
      setPassword("");
      setError("");
    } finally {
      setLoading(false);
    }
  };

  if (showReturningSession) {
    const displayName = profile?.name || firebaseUser?.displayName || "there";
    return (
      <div className="civicai-auth-shell">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full" />
          <div className="absolute bottom-32 right-8 w-16 h-16 bg-white rounded-full" />
        </div>

        <motion.div
          className="civicai-auth-panel relative z-10 flex-1 flex flex-col justify-center items-center text-center space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {onBack && (
            <button onClick={onBack} className="flex items-center text-sm opacity-80 hover:opacity-100 self-start">
              <ArrowLeft size={16} className="mr-1" /> Back
            </button>
          )}

          <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center border-4 border-white/30">
            <img src={proLogo} alt="Pro Youth and Families" className="w-20 h-20 object-contain" draggable={false} />
          </div>

          <div>
            <p className="text-sm opacity-80 mb-1">Welcome back</p>
            <h1 className="text-3xl font-bold">{displayName}!</h1>
            <p className="text-sm opacity-80 mt-2">{firebaseUser?.email}</p>
          </div>

          <Button
            onClick={() => onAuthenticated("main")}
            className="w-full h-12 rounded-xl font-semibold bg-white text-primary hover:bg-white/90 text-lg"
          >
            Continue to CIVICAI <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          <button
            type="button"
            onClick={() => void handleSwitchAccount()}
            disabled={loading}
            className="text-sm opacity-75 hover:opacity-100 underline"
          >
            Use a different account
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="civicai-auth-shell">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full" />
        <div className="absolute bottom-32 right-8 w-16 h-16 bg-white rounded-full" />
      </div>

      <motion.div
        className="civicai-auth-panel relative z-10 flex-1 flex flex-col justify-center space-y-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {onBack && (
          <button onClick={onBack} className="flex items-center text-sm opacity-80 hover:opacity-100 self-start">
            <ArrowLeft size={16} className="mr-1" /> Back
          </button>
        )}

        <div className="text-center mb-2">
          <p className="text-sm opacity-80 mb-1">Pro Youth and Families</p>
          <h1 className="text-3xl font-bold">{mode === "signup" ? "Create Account" : "Sign In"}</h1>
          <p className="text-sm opacity-80 mt-2">
            {mode === "signup"
              ? "Sign up once — we'll ask a couple quick questions, then you're in!"
              : "Enter your email and password to continue"}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant={mode === "login" ? "default" : "outline"}
            className={`flex-1 ${mode !== "login" ? "bg-white/10 border-white/30 text-white hover:bg-white/20" : "bg-white text-primary"}`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            <LogIn size={14} className="mr-1" /> Sign In
          </Button>
          <Button
            variant={mode === "signup" ? "default" : "outline"}
            className={`flex-1 ${mode !== "signup" ? "bg-white/10 border-white/30 text-white hover:bg-white/20" : "bg-white text-primary"}`}
            onClick={() => {
              setMode("signup");
              setError("");
            }}
          >
            <UserPlus size={14} className="mr-1" /> Sign Up
          </Button>
        </div>

        <div className="space-y-3">
          <Input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl h-11 bg-white/90 text-gray-900 border-0"
            autoComplete="email"
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl h-11 bg-white/90 text-gray-900 border-0"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
        </div>

        {error && (
          <p className="text-sm text-red-100 bg-red-500/30 border border-red-300/40 rounded-xl p-3">{error}</p>
        )}

        <Button
          onClick={handleSubmit}
          disabled={loading || !email || !password}
          className="w-full h-11 rounded-xl font-semibold bg-white text-primary hover:bg-white/90"
        >
          <Mail size={16} className="mr-2" />
          {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/30" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-3 opacity-70">or</span>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full h-11 rounded-xl font-medium bg-white text-gray-800 border-0 hover:bg-white/90"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continue with Google
        </Button>
      </motion.div>
    </div>
  );
}
