export function PrecisionMeter({ level = 4, total = 5 }: { level?: number; total?: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Precision ${level} of ${total}`}>
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={`h-1.5 w-3.5 rounded-xs transition-colors ${
            idx < level ? "bg-emerald-400" : "bg-slate-800"
          }`}
        />
      ))}
    </div>
  );
}
