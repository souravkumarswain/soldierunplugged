import { useState } from 'react';
import { Bell, ChevronDown, ChevronUp, Pin } from 'lucide-react';
import type { NoticeItem, NoticeTag } from '../lib/cms';

interface NoticeBoardSectionProps {
  notices: NoticeItem[];
  loading: boolean;
}

const TAG_META: Record<NoticeTag, { label: string; style: string }> = {
  urgent: {
    label: 'Urgent',
    style: 'bg-[#821D2A] text-[#F5F1EA] border border-[#E5B352]/40',
  },
  batch: {
    label: 'Batch Update',
    style: 'bg-[#2A1E15] text-[#E5B352] border border-[#E5B352]/40',
  },
  event: {
    label: 'Event',
    style: 'bg-[#1D221D] text-emerald-300 border border-emerald-400/30',
  },
  info: {
    label: 'Notice',
    style: 'bg-[#211916] text-[#C9BFB4] border border-white/15',
  },
};

function formatNoticeDate(ts?: { seconds: number; nanoseconds: number } | null): string {
  if (!ts?.seconds) return 'Just now';
  try {
    return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function NoticeBoardSection({ notices, loading }: NoticeBoardSectionProps) {
  const [expanded, setExpanded] = useState(false);

  const visibleNotices = expanded ? notices : notices.slice(0, 4);
  const hasOverflow = notices.length > 4;

  return (
    <section id="notices" className="py-10 sm:py-14 bg-[#100B0A] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#E5B352] font-medium inline-flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" />
              Latest News &amp; Announcements
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F5F1EA] mt-1.5">
              Notice Board
            </h2>
            <div className="section-rule mt-3" />
          </div>

          {notices.length > 0 && (
            <span className="font-mono-num text-xs uppercase tracking-wider text-[#9A8D81]">
              {notices.length} active {notices.length === 1 ? 'update' : 'updates'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="hairline-card rounded-lg p-5 animate-pulse h-24" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="hairline-card rounded-lg p-6 text-center">
            <p className="text-sm text-[#C9BFB4]">
              No new announcements right now. Check back here for upcoming batch updates and
              important information.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {visibleNotices.map((item) => {
                const tag = TAG_META[item.tag] || TAG_META.info;
                const isUrgent = item.tag === 'urgent';
                return (
                  <article
                    key={item.id}
                    className={`rounded-lg p-4 sm:p-5 border transition-colors ${
                      isUrgent
                        ? 'bg-[#201012] border-[#821D2A]'
                        : item.pinned
                          ? 'bg-[#1B1411] border-[#E5B352]/45'
                          : 'bg-[#181210] border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] rounded ${tag.style}`}
                        >
                          {tag.label}
                        </span>
                        {item.pinned && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#E5B352]">
                            <Pin className="w-3 h-3" />
                            Pinned
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-[11px] text-[#9A8D81]">
                        {formatNoticeDate(item.createdAt)}
                      </span>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#F5F1EA] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#D8CFC6] leading-relaxed whitespace-pre-line mt-1.5">
                      {item.message}
                    </p>
                  </article>
                );
              })}
            </div>

            {hasOverflow && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#181210] border border-white/15 text-[#C9BFB4] hover:border-[#E5B352] hover:text-[#E5B352] rounded transition-colors cursor-pointer"
                >
                  {expanded ? (
                    <>
                      Show Less <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      View All {notices.length} Notices <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
