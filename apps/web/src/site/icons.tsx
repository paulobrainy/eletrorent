import type { ReactNode } from "react";

type IconProps = { className?: string };

function Stroke({ className = "h-8 w-8", children }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export function LeafIcon({ className }: IconProps) {
  return (
    <Stroke className={className}>
      <path d="M12 36c6-16 14-22 28-24-1 14-8 24-24 26" />
      <path d="M18 32c5-4 10-11 14-16" />
    </Stroke>
  );
}

export function CnhIcon({ className }: IconProps) {
  return (
    <Stroke className={className}>
      <rect x="11" y="8" width="26" height="32" rx="3" />
      <path d="M16 16h10" />
      <path d="M16 22h16" />
      <path d="M16 28h16" />
      <path d="M16 34h8" />
    </Stroke>
  );
}

export function AutonomyIcon({ className }: IconProps) {
  return (
    <Stroke className={className}>
      <rect x="14" y="12" width="16" height="26" rx="3" />
      <path d="M19 12V8h6v4" />
      <path d="M18 22h8" />
      <path d="M22 18v8" />
    </Stroke>
  );
}

export function FamilyIcon({ className }: IconProps) {
  return (
    <Stroke className={className}>
      <circle cx="18" cy="16" r="4" />
      <circle cx="30" cy="16" r="4" />
      <path d="M10 34c1-6 4-9 8-9s7 3 8 9" />
      <path d="M22 34c1-6 4-9 8-9s7 3 8 9" />
    </Stroke>
  );
}

export function BikeOutline({ className }: IconProps) {
  return (
    <Stroke className={className ?? "h-5 w-5"}>
      <circle cx="14" cy="32" r="6" />
      <circle cx="34" cy="32" r="6" />
      <path d="M14 32h8l4-10h8" />
      <path d="M22 22l6 10" />
      <path d="M26 14h6l4 8" />
    </Stroke>
  );
}

export function TagIcon({ className }: IconProps) {
  return (
    <Stroke className={className ?? "h-5 w-5"}>
      <path d="M10 22 22 10h14v14L24 36 10 22z" />
      <circle cx="30" cy="18" r="2" />
    </Stroke>
  );
}

export function HeadsetIcon({ className }: IconProps) {
  return (
    <Stroke className={className ?? "h-5 w-5"}>
      <path d="M10 26v-2a14 14 0 0 1 28 0v2" />
      <rect x="8" y="24" width="6" height="10" rx="2" />
      <rect x="34" y="24" width="6" height="10" rx="2" />
      <path d="M34 34v2a6 6 0 0 1-6 6h-4" />
    </Stroke>
  );
}

export function CalendarArt({ className = "h-24 w-24" }: IconProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <rect x="14" y="18" width="52" height="58" rx="6" />
      <path d="M14 32h52" />
      <path d="M28 12v12M50 12v12" />
      <path d="M26 46h10M26 58h16" />
      <circle cx="68" cy="64" r="16" />
      <path d="M68 56v9l6 4" strokeLinecap="round" />
    </svg>
  );
}

export function AgentArt({ className = "h-24 w-24" }: IconProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <circle cx="48" cy="34" r="14" />
      <path d="M22 78c2-16 12-24 26-24s24 8 26 24" />
      <path d="M28 36v-2a20 20 0 0 1 40 0v2" />
      <rect x="18" y="32" width="10" height="14" rx="3" />
      <rect x="68" y="32" width="10" height="14" rx="3" />
    </svg>
  );
}

export function WeightIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <Stroke className={className}>
      <rect x="10" y="18" width="28" height="18" rx="3" />
      <path d="M18 18v-4h12v4" />
      <path d="M24 24v6" />
    </Stroke>
  );
}

export function SpeedIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <Stroke className={className}>
      <path d="M10 30a14 14 0 1 1 28 0" />
      <path d="M24 30l8-8" />
      <path d="M14 34h20" />
    </Stroke>
  );
}

export function BatterySpecIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <Stroke className={className}>
      <rect x="12" y="16" width="20" height="22" rx="3" />
      <path d="M18 16V12h8v4" />
      <path d="M18 26h8" />
    </Stroke>
  );
}

export function RowClock({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" strokeLinecap="round" />
    </svg>
  );
}

export function VisaMark() {
  return (
    <span className="inline-flex h-7 items-center rounded bg-white px-1.5 text-[15px] font-black italic tracking-tight text-[#1A1F71]" aria-hidden="true">
      VISA
    </span>
  );
}

export function MasterMark() {
  return (
    <span className="relative inline-block h-6 w-10" aria-hidden="true">
      <span className="absolute left-0 top-0 h-6 w-6 rounded-full bg-[#EB001B]" />
      <span className="absolute left-3.5 top-0 h-6 w-6 rounded-full bg-[#F79E1B]" />
    </span>
  );
}
