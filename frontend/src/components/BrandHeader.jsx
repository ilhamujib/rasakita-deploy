import { UtensilsCrossed } from 'lucide-react';

export function BrandHeader({ rightSlot = null }) {
  return (
    <header className="sticky top-0 z-20 bg-surface border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-base shadow-sm"
          aria-hidden="true"
        >
          <UtensilsCrossed className="w-4 h-4" />
        </div>
        <span className="text-lg font-bold tracking-tight text-ink-primary">
          RasaKita
        </span>
        <span className="no-print text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
          Demo
        </span>
      </div>
      {rightSlot}
    </header>
  );
}
