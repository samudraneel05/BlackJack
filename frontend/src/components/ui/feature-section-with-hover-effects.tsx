import { cn } from "@/lib/utils";
import { Shield, Activity, BarChart3, TrendingUp, Zap, Lock } from "lucide-react";

export function FeaturesSectionWithHoverEffects() {
  const features = [
    {
      title: "Real-time Bot Detection",
      description:
        "Advanced on-chain analysis powered by machine learning algorithms to identify suspicious trading patterns instantly.",
      icon: <Shield className="w-8 h-8" />,
    },
    {
      title: "24/7 Live Monitoring",
      description:
        "Continuous blockchain surveillance with instant notifications for suspicious bot activity.",
      icon: <Activity className="w-8 h-8" />,
    },
    {
      title: "Comprehensive Analytics",
      description:
        "Deep insights into bot behavior, trading patterns, and risk metrics with interactive dashboards.",
      icon: <BarChart3 className="w-8 h-8" />,
    },
    {
      title: "Pyth Network Integration",
      description: "Real-time price feeds from Pyth Network for accurate market data and bot detection.",
      icon: <TrendingUp className="w-8 h-8" />,
    },
    {
      title: "Instant Alerts",
      description: "Get notified immediately when bot activity is detected on the blockchain.",
      icon: <Zap className="w-8 h-8" />,
    },
    {
      title: "Blockchain Verified",
      description:
        "All detections are verified on-chain ensuring transparency and security.",
      icon: <Lock className="w-8 h-8" />,
    },
  ];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 relative z-10 py-10 max-w-7xl mx-auto">
      {features.map((feature, index) => (
        <Feature key={feature.title} {...feature} index={index} />
      ))}
    </div>
  );
}

const Feature = ({
  title,
  description,
  icon,
  index,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
}) => {
  return (
    <div
      className={cn(
        "flex flex-col lg:border-r py-10 relative group/feature border-white/10",
        (index === 0 || index === 3) && "lg:border-l border-white/10",
        index < 3 && "lg:border-b border-white/10"
      )}
    >
      {index < 3 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-300 absolute inset-0 h-full w-full bg-gradient-to-t from-cyan-500/10 to-transparent pointer-events-none" />
      )}
      {index >= 3 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-300 absolute inset-0 h-full w-full bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none" />
      )}
      <div className="mb-4 relative z-10 px-10 text-cyan-400 group-hover/feature:text-cyan-300 transition-colors">
        {icon}
      </div>
      <div className="text-lg font-bold mb-2 relative z-10 px-10">
        <div className="absolute left-0 inset-y-0 h-6 group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-white/20 group-hover/feature:bg-cyan-500 transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-2 transition duration-200 inline-block text-white">
          {title}
        </span>
      </div>
      <p className="text-sm text-white/60 max-w-xs relative z-10 px-10 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
