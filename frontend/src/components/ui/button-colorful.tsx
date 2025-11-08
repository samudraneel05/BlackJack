import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface ButtonColorfulProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    label?: string;
}

export function ButtonColorful({
    className,
    label = "Connect & Detect",
    ...props
}: ButtonColorfulProps) {
    return (
        <Button
            className={cn(
                "relative h-12 px-8 overflow-hidden",
                "bg-white text-black border-0 rounded-lg",
                "transition-all duration-300",
                "hover:scale-[1.02] hover:bg-white/90",
                "group",
                "[font-family:'Inter',sans-serif] font-semibold text-base",
                className
            )}
            {...props}
        >
            {/* Content */}
            <div className="relative flex items-center justify-center gap-2 z-10">
                <span>{label}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
        </Button>
    );
}
