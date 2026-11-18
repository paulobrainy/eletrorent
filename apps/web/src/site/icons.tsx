import { useId, type ReactNode } from "react";

type IconProps = { className?: string; strokeWidth?: number };

function Line({ className = "h-6 w-6", strokeWidth = 1.8, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function ScooterIcon({ variant, ...props }: IconProps & { variant?: "card" }) {
  if (variant === "card") {
    const { className = "h-6 w-6", strokeWidth = 1.75 } = props;
    return (
      <svg
        viewBox="0 0 25 20"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="4.4" cy="15.5" r="2.9" />
        <circle cx="19.6" cy="15.5" r="2.9" />
        <path d="M8.8 1.5h4.2" />
        <path d="M10.2 1.5v13" />
        <path d="M10.2 7.4H4.2v4.8h6" />
        <path d="M7.3 14.5h9.5" />
        <path d="M15.8 6.8h3.1" />
        <path d="M17.3 6.8l2 5.9" />
      </svg>
    );
  }

  return (
    <Line {...props}>
      <circle cx="5.4" cy="17.6" r="3" />
      <circle cx="18.6" cy="17.6" r="3" />
      <path d="M3.2 9.6h6.6" />
      <path d="M4.6 9.6V6.4" />
      <path d="M7.4 9.6l1 5h5.4l2.6-8.4" />
      <path d="M16.4 6.2l2.2 11.4" />
      <path d="M14.2 4.4h3.6" />
      <path d="M16.4 6.2 16 4.4" />
    </Line>
  );
}

export function NoCnhIcon(props: IconProps) {
  return (
    <Line {...props}>
      <rect x="2.6" y="5.2" width="18.8" height="13.6" rx="2" />
      <circle cx="8" cy="10.6" r="1.9" />
      <path d="M5.2 15.6c.6-1.5 1.6-2.2 2.8-2.2s2.2.7 2.8 2.2" />
      <path d="M13.6 10h4.6M13.6 13.2h3.4" />
      <path d="M3.4 3.4 20.6 20.6" />
    </Line>
  );
}

export function BatteryBoltIcon(props: IconProps) {
  return (
    <Line {...props}>
      <rect x="7.4" y="5" width="9.2" height="16" rx="2" />
      <path d="M10.2 2.8h3.6" />
      <path d="M12.8 8.6 10.6 13h3l-2.2 4.4" />
      <path d="M4.6 10c-1 1.9-1 4.1 0 6" />
      <path d="M19.4 10c1 1.9 1 4.1 0 6" />
    </Line>
  );
}

export function CalendarClockArt({ className = "h-20 w-20" }: { className?: string }) {
  const uid = useId();
  const maskId = `site-cal-cut-${uid}`;
  const ringId = `site-clock-ring-${uid}`;

  return (
    <svg viewBox="0 0 81 81" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="81" height="81" fill="#FFFFFF" />
          <path d="M18.5 0v12.8M42.5 0v12.8" stroke="#000000" strokeWidth="8.6" strokeLinecap="round" />
        </mask>
        <linearGradient id={ringId} x1="38" y1="54" x2="79" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0.46" stopColor="#FFFFFF" />
          <stop offset="0.54" stopColor="#B4F35F" />
        </linearGradient>
      </defs>
      <g mask={`url(#${maskId})`}>
        <path d="M2 22.5V13a6 6 0 0 1 6-6h41a6 6 0 0 1 6 6v9.5" stroke="#B4F35F" strokeWidth="3.6" />
        <rect x="6.5" y="13" width="44" height="4.8" rx="1.6" fill="#B4F35F" />
      </g>
      <path d="M18.5 1.8v10.8M42.5 1.8v10.8" stroke="#B4F35F" strokeWidth="3.6" />
      <path d="M2 22.5h53" stroke="#FFFFFF" strokeWidth="3.6" />
      <path d="M2 22.5V62a6 6 0 0 0 6 6h34M55 22.5V39" stroke="#FFFFFF" strokeWidth="3.6" />
      <path d="M19.5 30.5v31M37.5 30.5V58M6.5 44h9.5M23 44h17" stroke="#FFFFFF" strokeWidth="2.5" />
      <path
        d="M7.5 36.5V32h5M24 36.5V32h5.5M41.5 36.5V32H45M7.5 57.5V53H13M24 57.5V53h5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />
      <circle cx="58.5" cy="58.5" r="20.4" fill="#071319" stroke={`url(#${ringId})`} strokeWidth="3.8" />
      <path d="M58.5 46.8v11.7H70" stroke="#B4F35F" strokeWidth="3.6" />
    </svg>
  );
}

export function AgentArt({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg viewBox="0 0 67 89" className={className} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11.5 25v-1.5a22 22 0 0 1 44 0V25" />
      <rect x="8.5" y="24.5" width="9" height="15" rx="4.5" />
      <rect x="49.5" y="24.5" width="9" height="15" rx="4.5" />
      <path d="M17.5 28c0-11.5 7-19.5 16-19.5s16 8 16 19.5v5c0 10.5-7 18-16 18s-16-7.5-16-18z" />
      <path d="M18 21c8 0 15-2.5 21.5-9.5" />
      <path d="M30.2 43q3.3-1.8 6.6 0" />
      <path d="M54 39.5c0 6-2.5 8.5-7.5 8.5H41.5" />
      <path d="M25.5 49.5v8M41.5 49.5v8" />
      <path d="M24.8 57.5 33.5 64.5l8.7-7" />
      <path d="M25.5 57.5C11 59.5 2 69.5 2 84.5v2h63v-2c0-15-9-25-23.5-27" />
    </svg>
  );
}

export function PackageClockIcon({ variant, className = "h-4 w-4" }: { variant: "hour" | "hourLime" | "day" | "days"; className?: string }) {
  if (variant === "hour" || variant === "hourLime") {
    return (
      <svg viewBox="0 0 24 24" className={`${className} ${variant === "hour" ? "text-white" : "text-[#AEF24F]"}`} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5.2l3.4 2.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10.4" fill="#AEF24F" />
      <circle cx="12" cy="12" r="7.6" stroke="#2F5A12" strokeWidth="1.4" strokeDasharray={variant === "days" ? "2.4 1.8" : undefined} />
      <path d="M12 7.6v4.8l3.2 2" stroke="#10220A" strokeWidth="2.1" />
    </svg>
  );
}

export function VisaMark({ className = "" }: { className?: string }) {
  return (
    <span className={`site-visa ${className}`} role="img" aria-label="Visa">
      VISA
    </span>
  );
}

export function MasterMark({ className = "h-6 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={className} role="img" aria-label="Mastercard">
      <circle cx="12" cy="12" r="11" fill="#EB001B" />
      <circle cx="28" cy="12" r="11" fill="#F79E1B" />
      <path d="M20 4.46a11 11 0 0 1 0 15.08 11 11 0 0 1 0-15.08z" fill="#FF5F00" />
    </svg>
  );
}

export function BrushStroke({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 16" className={className} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="site-brush" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#AEF24F" stopOpacity="0.55" />
          <stop offset="0.2" stopColor="#AEF24F" />
          <stop offset="0.8" stopColor="#B8F566" />
          <stop offset="1" stopColor="#B8F566" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path d="M0 15C30 7.4 72 2.6 120 2.1c40-.4 75 1.6 100 6-28-1.6-60-1.7-100-.2C78 9.4 40 11.4 0 15z" fill="url(#site-brush)" />
      <path d="M26 15.6c26-3.8 56-6 92-6.4-34 1.6-62 3.8-92 6.4z" fill="url(#site-brush)" opacity="0.85" />
    </svg>
  );
}

export function DashStroke({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 5" className={className} preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 2.4C1 1.2 2 .6 3.6.6h43.2c-3 1.2-6.4 2.6-10.6 3.6L3.4 4.3C2 4.3 1 3.6 1 2.4z" fill="#AEF24F" />
    </svg>
  );
}
