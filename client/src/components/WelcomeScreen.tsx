import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2 } from "lucide-react";
import proLogo from "@/assets/prologo.png";

interface WelcomeScreenProps {
  onComplete: () => void;
}

export default function WelcomeScreen({ onComplete }: WelcomeScreenProps) {
  const handleClick = () => {
    onComplete();
  };

  return (
    <div className="civicai-auth-shell">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full"></div>
        <div className="absolute top-40 right-16 w-12 h-12 bg-white rounded-full"></div>
        <div className="absolute bottom-32 left-8 w-16 h-16 bg-white rounded-full"></div>
        <div className="absolute bottom-20 right-20 w-8 h-8 bg-white rounded-full"></div>
      </div>
      <div className="civicai-auth-panel relative z-10 flex flex-col items-center">

      {/* Animated logo - Pro Youth and Families */}
      <motion.div 
        className="mb-8"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <div className="w-32 h-32 bg-white/20 rounded-3xl flex items-center justify-center shadow-2xl border-4 border-white/30 animate-bounce-gentle">
          <img
            src={proLogo}
            alt="Pro Youth and Families Logo"
            className="w-28 h-28 object-contain"
            style={{ background: "transparent" }}
            draggable={false}
          />
        </div>
      </motion.div>
      
      <motion.h1 
        className="text-4xl font-bold mb-2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        Welcome!
      </motion.h1>

      <motion.p
        className="text-lg font-semibold mb-1 text-center opacity-95"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.7 }}
      >
        Pro Youth and Families
      </motion.p>
      
      <motion.p 
        className="text-xl mb-2 text-center opacity-90"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
      >
        CIVICAI
      </motion.p>
      
      <motion.p 
        className="text-sm mb-12 text-center opacity-75 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.0 }}
      >
        Learn government & civics through interactive lessons, games, and tools built for young citizens.
      </motion.p>
      
      {/* Centered Get Started Button */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
        className="relative z-10 flex flex-col items-center justify-center w-full"
      >
        <Button 
          onClick={handleClick}
          className="bg-white text-primary px-8 py-4 rounded-2xl font-semibold text-lg shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer relative z-20 pointer-events-auto mx-auto"
          size="lg"
          type="button"
        >
          Get Started <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </motion.div>

      {/* Additional decorative elements */}
      <motion.div 
        className="absolute top-1/4 right-4 text-white/30"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <Building2 size={24} />
      </motion.div>
      
      <motion.div 
        className="absolute bottom-1/4 left-4 text-white/30"
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      >
        <Building2 size={20} />
      </motion.div>
      </div>
    </div>
  );
}
