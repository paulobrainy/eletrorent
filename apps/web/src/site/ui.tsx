import type { ReactNode } from "react";

export function WhatsappGlyph({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.15c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.64-.61-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.26.64-.38.86-.38h.62c.2 0 .46-.04.72.55.27.64.92 2.22 1 2.36.1.14.16.32.1.5-.07.2-.14.32-.27.49-.13.16-.28.36-.4.48-.13.13-.27.27-.12.52.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.16 1.34.26.13.42.11.57-.07.16-.19.67-.78.85-1.05.18-.26.36-.22.6-.13.24.08 1.54.72 1.8.86.27.13.44.2.5.31.07.11.07.66-.17 1.34z" />
    </svg>
  );
}

export function WhatsappButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 rounded-full bg-[#B1F267] px-5 py-3 text-sm font-extrabold text-[#101D27] shadow-[0_10px_30px_rgba(177,242,103,0.25)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B1F267] sm:text-base"
    >
      <WhatsappGlyph />
      <span>{children}</span>
      <span aria-hidden="true">›</span>
    </a>
  );
}

export function PixMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <path fill="#32BCAD" d="M16 4.5 19.2 7.7 16 10.9 12.8 7.7 16 4.5z" />
      <path fill="#32BCAD" d="M7.7 12.8 10.9 16 7.7 19.2 4.5 16 7.7 12.8z" />
      <path fill="#32BCAD" d="M24.3 12.8 27.5 16 24.3 19.2 21.1 16 24.3 12.8z" />
      <path fill="#32BCAD" d="M16 21.1 19.2 24.3 16 27.5 12.8 24.3 16 21.1z" />
    </svg>
  );
}

export function CardMark() {
  return (
    <svg viewBox="0 0 32 24" className="h-6 w-8" aria-hidden="true">
      <rect x="1" y="1" width="30" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M1 7h30" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 16h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
