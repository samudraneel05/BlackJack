import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const BentoGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-3 gap-4",
        className,
      )}
    >
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  href,
  cta,
}: {
  name: string;
  className: string;
  background: ReactNode;
  Icon?: any;
  description?: string;
  href?: string;
  cta?: string;
}) => (
  <div
    key={name}
    className={cn(
      "group relative col-span-3 flex flex-col overflow-hidden rounded-xl",
      // Dark theme styles adapted to your design
      "bg-white/5 backdrop-blur border border-white/10",
      "transform-gpu transition-all duration-300",
      "hover:border-white/20 hover:bg-white/10",
      className,
    )}
  >
    {/* Background content - full card */}
    <div className="relative z-0 h-full w-full">{background}</div>
    
    {/* CTA that slides up on hover */}
    {href && cta && (
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex w-full translate-y-10 transform-gpu flex-row items-center p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100",
          "bg-gradient-to-t from-black/80 to-transparent pt-12"
        )}
      >
        <Link
          to={href}
          className="pointer-events-auto flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm font-medium transition-colors [font-family:'Inter',sans-serif] border border-white/20"
        >
          {cta}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    )}
    
    {/* Hover overlay */}
    <div className="pointer-events-none absolute inset-0 z-10 transform-gpu transition-all duration-300 group-hover:bg-black/10" />
  </div>
);

export { BentoCard, BentoGrid };
