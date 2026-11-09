export function BrandLockup({ onDark = false, compact = false }: { onDark?: boolean; compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src="/icon.svg" alt="" width={compact ? 36 : 48} height={compact ? 36 : 48} />
      <div className="min-w-0">
        <div className={`font-bold tracking-[0.16em] ${compact ? "text-[15px]" : "text-xl"} ${onDark ? "text-white" : "text-ink"}`}>
          EletroRent
        </div>
        <div className={`text-[9px] font-semibold tracking-[0.14em] ${onDark ? "text-mist" : "text-forest"}`}>
          RENTAL MANAGEMENT PLATFORM
        </div>
      </div>
    </div>
  );
}
