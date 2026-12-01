import { useId, type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export const BetwiseMark = ({ size = 36, ...props }: IconProps) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 52" fill="none" role="img" aria-label="Betwise" {...props}>
      <defs>
        <linearGradient id={"bw-" + id} x1="7" y1="4" x2="41" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D8FF78" />
          <stop offset="1" stopColor="#66C85A" />
        </linearGradient>
      </defs>
      <path d="M24 2.5 44 9.2v16.2c0 10.8-7.3 18.7-20 24.1C11.3 44.1 4 36.2 4 25.4V9.2L24 2.5Z" fill={"url(#bw-" + id + ")"} />
      <path d="M24 8.3 38.5 13v12.1c0 7.8-5 13.9-14.5 18.3C14.5 39 9.5 32.9 9.5 25.1V13L24 8.3Z" fill="#0B1711" />
      <path d="M16 16.5h16M16 23h16M16 29.5h10" stroke="#D8FF78" strokeWidth="2.6" strokeLinecap="round" />
      <path d="m27 28 5.5 5.5L38 28" stroke="#F4F7E9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="37" r="3.2" fill="#D8FF78" />
    </svg>
  );
};

export const ClubCrestFallback = ({ initials, size = 56, ...props }: IconProps & { initials: string }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 72" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={"club-" + id} x1="7" y1="5" x2="56" y2="67" gradientUnits="userSpaceOnUse">
          <stop stopColor="#203D30" />
          <stop offset="1" stopColor="#0D1913" />
        </linearGradient>
      </defs>
      <path d="M32 2 59 11v23c0 16-10.6 27.5-27 36C15.6 61.5 5 50 5 34V11L32 2Z" fill={"url(#club-" + id + ")"} stroke="#D6FF78" strokeOpacity=".78" strokeWidth="2" />
      <path d="M32 9 52 15.5v18c0 12.4-7.7 21.5-20 28.3C19.7 55 12 45.9 12 33.5v-18L32 9Z" stroke="#D6FF78" strokeOpacity=".25" strokeWidth="1.1" />
      <path d="M17 18h30M17 23h30" stroke="#D6FF78" strokeOpacity=".17" strokeWidth="2" />
      <text x="32" y="43" textAnchor="middle" fill="#F3F7E8" fontSize={initials.length > 2 ? "15" : "19"} fontWeight="800" letterSpacing="-1">{initials.slice(0, 3).toUpperCase()}</text>
      <path d="M28 52h8" stroke="#D6FF78" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export const PitchGlyph = ({ size = 20, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 3v18M3 12h3.5a5.5 5.5 0 0 0 0-11M21 12h-3.5a5.5 5.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.25" />
    <circle cx="12" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const TransferGlyph = ({ size = 20, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path d="M4 7h14m0 0-3.5-3.5M18 7l-3.5 3.5M20 17H6m0 0 3.5-3.5M6 17l3.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NewsGlyph = ({ size = 20, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H6.5A2.5 2.5 0 0 1 4 17V5.5a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 8h7M8 11.5h7M8 15h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M19 19.5h1a1 1 0 0 0 1-1V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CalendarGlyph = ({ size = 20, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
    <rect x="3" y="5" width="18" height="16" rx="2.4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7.5 3v4M16.5 3v4M3 9.5h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="m8.5 14 2 2 5-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
