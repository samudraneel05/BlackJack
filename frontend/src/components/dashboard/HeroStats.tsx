import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
}

export function AnimatedNumber({ value, duration = 2 }: AnimatedNumberProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(count, value, { duration });
    return controls.stop;
  }, [value, duration, count]);

  return (
    <motion.span className="tabular-nums">
      <motion.span>{rounded}</motion.span>
    </motion.span>
  );
}

interface HeroStatProps {
  value: number;
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export function HeroStat({ value, label, sublabel, icon, trend }: HeroStatProps) {
  return (
    <div className="relative flex flex-col">
      {/* Icon */}
      <div className="mb-4 opacity-70">{icon}</div>
      
      {/* Value with animation */}
      <div className="mb-2">
        <h3 className="text-5xl font-bold text-white tabular-nums [font-family:'Inter',sans-serif]">
          <AnimatedNumber value={value} />
        </h3>
        
        {/* Trend indicator */}
        {trend && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className={`inline-flex items-center gap-1 mt-2 text-sm font-medium ${
              trend.isPositive ? 'text-green-400' : 'text-red-400'
            }`}
          >
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{Math.abs(trend.value)}%</span>
          </motion.div>
        )}
      </div>
      
      {/* Labels */}
      <p className="text-white/70 text-sm font-medium mb-1 [font-family:'Inter',sans-serif]">{label}</p>
      {sublabel && (
        <p className="text-white/40 text-xs [font-family:'Inter',sans-serif]">{sublabel}</p>
      )}
    </div>
  );
}
