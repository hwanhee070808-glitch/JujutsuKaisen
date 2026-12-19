import type { GuestbookEntry } from '../types/guestbook';
import { formatTimestamp } from '../utils/formatDate';

interface GuestbookCardProps {
  entry: GuestbookEntry;
}

export function GuestbookCard({ entry }: GuestbookCardProps) {
  const initial = Array.from(entry.name.trim())[0] ?? '방';

  return (
    <article className="animate-card-enter bg-white border border-[#E4E3DE] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors duration-150 hover:border-[#CCCBC3]">
      <p className="text-[15px] leading-[1.65] text-[#262523] break-words whitespace-pre-wrap">
        {entry.message}
      </p>

      <div className="pt-3.5 border-t border-[#F0EFEA] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-md bg-[#1B1C20] text-[#F6F6F4] font-display text-xs font-semibold flex items-center justify-center shrink-0"
          >
            {initial}
          </span>
          <span className="text-sm font-semibold text-[#141518] truncate">
            {entry.name}
          </span>
        </div>

        <time
          dateTime={entry.createdAt.toISOString()}
          className="font-timestamp text-xs text-[#6B6A65] whitespace-nowrap shrink-0"
        >
          {formatTimestamp(entry.createdAt)}
        </time>
      </div>
    </article>
  );
}
