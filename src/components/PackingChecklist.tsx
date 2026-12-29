import { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { PACKING_ITEMS, type PackingItem } from '../data/brochure';

const STORAGE_KEY = 'soldier_unplugged_packing_v1';

type PackFilter = 'all' | PackingItem['category'];

const PACK_FILTERS: { id: PackFilter; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'apparel', label: 'Apparel' },
  { id: 'study', label: 'Books & Diary' },
  { id: 'gear', label: 'Camp Gear' },
  { id: 'grooming', label: 'Grooming' },
];

export function PackingChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed: unknown = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(PACKING_ITEMS.map((item) => item.id));
      return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState<PackFilter>('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetAll = () => {
    setCheckedIds([]);
  };

  const copyChecklist = async () => {
    const lines = PACKING_ITEMS.map(
      (item) => `${checkedIds.includes(item.id) ? '[x]' : '[ ]'} ${item.text}`
    );
    const content = `Soldier Unplugged — Packing Checklist (${checkedIds.length}/${PACKING_ITEMS.length} packed)\n\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const visibleItems =
    filter === 'all' ? PACKING_ITEMS : PACKING_ITEMS.filter((i) => i.category === filter);
  const progressPct = Math.round((checkedIds.length / PACKING_ITEMS.length) * 100);

  return (
    <section id="checklist" className="py-12 sm:py-16 bg-[#120D0B] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium">
              10. Pack Like You Mean It
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
              Administrative Guidelines
            </h2>
            <div className="section-rule mt-3 mb-3" />
            <p className="text-[15px] sm:text-base text-[#D8CFC6] max-w-2xl">
              To ensure a smooth, disciplined, and comfortable training experience, kindly bring
              the following essentials. Tap items to track your bag right on this device.
            </p>
          </div>

          <div className="shrink-0 w-full md:w-64">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider mb-2">
              <span className="text-[#C9BFB4]">Packing Progress</span>
              <span className="font-mono-num font-semibold text-[#E5B352]">
                {checkedIds.length} / {PACKING_ITEMS.length} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#E5B352] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Filter & utility row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#181210] border border-white/10 rounded-lg">
            {PACK_FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#E5B352] text-[#100B0A]'
                      : 'text-[#C9BFB4] hover:text-[#F5F1EA]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyChecklist}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F1EA] bg-[#181210] border border-white/15 rounded hover:border-[#E5B352] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#E5B352]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy List'}
            </button>
            {checkedIds.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#C9BFB4] bg-[#181210] border border-white/15 rounded hover:text-[#F5F1EA] hover:border-white/30 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Interactive Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5 mt-4">
          {visibleItems.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleItem(item.id)}
                className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#1F1814] border-[#E5B352]/50'
                    : 'bg-[#181210] border-white/10 hover:border-[#E5B352]/35'
                }`}
                aria-pressed={checked}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded shrink-0 flex items-center justify-center border transition-colors ${
                    checked
                      ? 'bg-[#E5B352] border-[#E5B352] text-[#100B0A]'
                      : 'border-[#E5B352]/60 bg-transparent'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
                <span
                  className={`text-sm sm:text-[15px] leading-relaxed ${
                    checked ? 'line-through text-[#9A8D81]' : 'text-[#F5F1EA]'
                  }`}
                >
                  {item.text}
                </span>
              </button>
            );
          })}
        </div>

        {/* One Week Before & Arrival/Dispersal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-7">
          <div className="hairline-card rounded-lg p-4 sm:p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold">
              One Week Before
            </h3>
            <p className="text-sm text-[#D8CFC6] leading-relaxed mt-2">
              A Google Meet will be conducted with enrolled students for travel coordination and
              further instructions, as well as addressing parents’ or students’ queries.
            </p>
          </div>
          <div className="hairline-card rounded-lg p-4 sm:p-5">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#E5B352] font-semibold">
              Arrival &amp; Dispersal
            </h3>
            <p className="text-sm text-[#D8CFC6] leading-relaxed mt-2">
              Arrival Date is the 1st day of the course. Dispersal will be done by 9:00 am on last
              day of that course, therefore kindly make travel arrangements accordingly.
            </p>
          </div>
        </div>

        {/* Final Instruction Crimson Banner */}
        <div className="mt-6 rounded-lg bg-[#821D2A] px-5 sm:px-8 py-5 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#F5F1EA]/85 font-semibold">
            Final Instruction
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wider text-[#F5F1EA] mt-2">
            Come Prepared. Come Disciplined. Come Committed.
          </p>
          <p className="text-sm italic text-[#F5F1EA]/90 mt-2">
            Remember, those who fail in preparation struggle in training.
          </p>
        </div>
      </div>
    </section>
  );
}
