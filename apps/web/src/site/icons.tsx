import type { ReactNode } from "react";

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

export function ScooterIcon(props: IconProps) {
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
  return (
    <svg viewBox="10 6 80 83" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id="site-clock-ring" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.35" stopColor="#FFFFFF" />
          <stop offset="0.75" stopColor="#B4F35F" />
        </linearGradient>
      </defs>
      <path d="M14 30v-5a7 7 0 0 1 7-7h46a7 7 0 0 1 7 7v5z" fill="#B4F35F" fillOpacity="0.28" stroke="#B4F35F" strokeWidth="4.4" />
      <path d="M30 10v13M58 10v13" stroke="#B4F35F" strokeWidth="4.4" />
      <path d="M14 30v39a7 7 0 0 0 7 7h22M74 30v12" stroke="#FFFFFF" strokeWidth="4.4" />
      <path d="M31 37v4.5M31 48.5v6M31 61.5v7.5M44 37v4.5M44 48.5v6M44 61.5v7.5M21 45h6.5M34.5 45h6M47.5 45h6.5M21 58h6.5M34.5 58h6" stroke="#FFFFFF" strokeWidth="3.4" />
      <circle cx="66" cy="66" r="19" fill="#0A141B" stroke="url(#site-clock-ring)" strokeWidth="4.4" />
      <path d="M66 56v11h9" stroke="#B4F35F" strokeWidth="4.4" />
    </svg>
  );
}

export function AgentArt({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg viewBox="17 19 62 73" className={className} fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M33 40c0-10 6.7-17 15-17s15 7 15 17-6.7 18-15 18-15-8-15-18z" />
      <path d="M33.6 35.4C37 31 42 29.5 48.6 30.6c4.6.8 9.6-.4 13.4-3.6" />
      <path d="M26 44v-6a22 22 0 0 1 44 0v6" />
      <rect x="21" y="38" width="9" height="15" rx="4.5" />
      <rect x="66" y="38" width="9" height="15" rx="4.5" />
      <path d="M70.5 53c0 7-5 10-12 10h-4" />
      <path d="M44 63.5h6" />
      <path d="M20 88v-6c0-9.4 7.6-17 17-17h22c9.4 0 17 7.6 17 17v6z" />
      <path d="M41 65l7 7 7-7" />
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
