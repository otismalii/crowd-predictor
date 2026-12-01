import { useState } from "react";
import { cn } from "@/lib/utils";
import { useDataSaver } from "@/hooks/useDataSaver";
import { ClubCrestFallback } from "@/components/brand/FootballGlyphs";

type Size = "xs" | "sm" | "md" | "lg";
type Props = { name: string; logoUrl?: string | null; className?: string; size?: Size };

const SIZES: Record<Size, string> = {
  xs: "h-4 w-4 text-[7px]",
  sm: "h-6 w-6 text-[9px]",
  md: "h-8 w-8 text-[10px]",
  lg: "h-14 w-14 text-sm",
};

/** Team badge. Shields are never clipped; initials fallback when no logo, load fails, or Data Saver is on. */
const TeamCrest = ({ name, logoUrl, className, size = "sm" }: Props) => {
  const [failed, setFailed] = useState(false);
  const [dataSaver] = useDataSaver();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const showImg = logoUrl && !failed && !dataSaver;
  const src = logoUrl ? (size === "lg" ? logoUrl : `${logoUrl}/tiny`) : undefined;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-bold",
        SIZES[size],
        "rounded-[.9rem] border border-white/10 bg-[#0e1912] p-1",
        className,
      )}
      aria-hidden
    >
      {showImg ? (
        <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,.45)]"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src.endsWith("/tiny")) img.src = logoUrl!; else setFailed(true);
          }} />
      ) : <ClubCrestFallback initials={initials} size={56} className="h-full w-full" />}
    </span>
  );
};

export default TeamCrest;
