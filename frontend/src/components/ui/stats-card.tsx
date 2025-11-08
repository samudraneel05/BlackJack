import { GlowingEffect } from "./glowing-effect";

interface StatsCardProps {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export function StatsCard({ value, label, description, icon }: StatsCardProps) {
  return (
    <div className="relative h-full rounded-xl p-[2px]">
      <GlowingEffect
        spread={40}
        glow={true}
        disabled={false}
        proximity={80}
        inactiveZone={0.01}
        borderWidth={2}
      />
      <div className="relative flex h-full flex-col gap-3 overflow-hidden rounded-xl border border-white/10 bg-black/40 backdrop-blur-xl p-6 shadow-2xl">
        {icon && (
          <div className="w-fit rounded-lg border border-cyan-500/20 bg-cyan-500/10 p-2">
            {icon}
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <div className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-400 [font-family:'Inter',sans-serif]">
            {value}
          </div>
          <div className="text-sm font-semibold text-white tracking-tight [font-family:'Inter',sans-serif]">
            {label}
          </div>
          {description && (
            <p className="text-xs text-white/40 leading-relaxed [font-family:'Inter',sans-serif]">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
