import { motion } from "framer-motion";

type OrbSize = "sm" | "md" | "lg";

const SIZES: Record<OrbSize, string> = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-20 w-20",
};

interface Props {
  size?: OrbSize;
  speaking?: boolean;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  label?: string;
  layoutId?: string;
}

/**
 * CIVICAI guide orb — glossy sphere with civic teal/indigo energy (not a medical-purple clone).
 */
export default function CivicOrb({
  size = "sm",
  speaking = false,
  active = false,
  onClick,
  className = "",
  label = "Tap CIVICAI guide",
  layoutId = "civicai-guide-orb",
}: Props) {
  return (
    <motion.button
      type="button"
      layoutId={layoutId}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`relative shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 ${className}`}
      whileTap={{ scale: 0.94 }}
      whileHover={{ scale: 1.06 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
    >
      {/* Soft aura */}
      <motion.span
        className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,hsla(188,95%,43%,0.35),transparent_70%)]"
        animate={{
          opacity: speaking ? [0.45, 0.9, 0.45] : active ? [0.35, 0.55, 0.35] : [0.25, 0.4, 0.25],
          scale: speaking ? [1, 1.18, 1] : [1, 1.08, 1],
        }}
        transition={{ duration: speaking ? 0.9 : 2.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Civic seal ring */}
      <motion.span
        className="pointer-events-none absolute -inset-1 rounded-full border border-secondary/40"
        animate={{ rotate: 360 }}
        transition={{ duration: speaking ? 6 : 14, repeat: Infinity, ease: "linear" }}
        style={{
          borderTopColor: "hsla(262,83%,58%,0.55)",
          borderBottomColor: "hsla(188,95%,43%,0.65)",
        }}
      />

      <span
        className={`relative block ${SIZES[size]} rounded-full overflow-hidden shadow-[0_8px_24px_hsla(262,83%,40%,0.35),inset_0_-6px_14px_hsla(220,60%,20%,0.35)]`}
        style={{
          background: `
            radial-gradient(circle at 32% 28%, hsla(0,0%,100%,0.95) 0%, hsla(0,0%,100%,0.15) 18%, transparent 42%),
            radial-gradient(circle at 70% 75%, hsla(188,95%,43%,0.85) 0%, transparent 45%),
            radial-gradient(circle at 50% 50%, hsl(252,78%,62%) 0%, hsl(262,83%,48%) 48%, hsl(230,55%,36%) 100%)
          `,
        }}
      >
        {/* Inner shimmer */}
        <motion.span
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(125deg, transparent 30%, hsla(0,0%,100%,0.22) 48%, transparent 62%)",
          }}
          animate={{ x: ["-40%", "40%", "-40%"] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Speaking waveform */}
        {speaking && (
          <span className="absolute inset-0 flex items-center justify-center gap-0.5">
            {[0.4, 0.75, 1, 0.65, 0.45].map((h, i) => (
              <motion.span
                key={i}
                className="w-0.5 rounded-full bg-white/90"
                animate={{ scaleY: [0.35, h, 0.4, 0.9, 0.35] }}
                transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.08 }}
                style={{ height: "42%" }}
              />
            ))}
          </span>
        )}
      </span>
    </motion.button>
  );
}
