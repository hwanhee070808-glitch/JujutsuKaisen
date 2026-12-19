import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { AlertCircle, PenLine, RotateCcw } from 'lucide-react';
import { GuestbookCard } from './components/GuestbookCard';
import { GuestbookForm } from './components/GuestbookForm';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import {
  GUESTBOOK_COLLECTION,
  MAX_ENTRIES_LIMIT,
  type GuestbookEntry,
} from './types/guestbook';

const BANNER_IMAGE_SRC = '/src/assets/images/jujutsu_courtyard_banner_1797643655029.jpg';

export default function App() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [bannerFailed, setBannerFailed] = useState(false);

  const authorInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    const entriesQuery = query(
      collection(db, GUESTBOOK_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(MAX_ENTRIES_LIMIT),
    );

    const unsubscribe = onSnapshot(
      entriesQuery,
      (snapshot) => {
        const nextEntries: GuestbookEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawTimestamp = data.createdAt as Timestamp | null | undefined;
          const createdAt =
            rawTimestamp && typeof rawTimestamp.toDate === 'function'
              ? rawTimestamp.toDate()
              : new Date();

          return {
            id: docSnap.id,
            name: typeof data.name === 'string' ? data.name : '',
            message: typeof data.message === 'string' ? data.message : '',
            createdAt,
          };
        });

        setEntries(nextEntries);
        setIsLoading(false);
        setLoadError(null);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, GUESTBOOK_COLLECTION);
        } catch {
          // Structured error logged via handleFirestoreError; surface calm UI error state
        }
        setIsLoading(false);
        setLoadError('방명록 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
      },
    );

    return unsubscribe;
  }, [retryCount]);

  const handleCreateEntry = useCallback(async (name: string, message: string) => {
    try {
      await addDoc(collection(db, GUESTBOOK_COLLECTION), {
        name,
        message,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, GUESTBOOK_COLLECTION);
    }
  }, []);

  const focusAuthorInput = () => {
    authorInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      authorInputRef.current?.focus();
    }, 250);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F4] text-[#141518]">
      {/* Minimal 3-zone header */}
      <header className="border-b border-[#E4E3DE] bg-[#F6F6F4]/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#"
            className="font-display text-lg font-bold tracking-tight text-[#141518] whitespace-nowrap shrink-0"
          >
            주술회전 방명록
          </a>

          <nav
            aria-label="주요 메뉴"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#5A5954]"
          >
            <a
              href="#write"
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              작성하기
            </a>
            <a
              href="#entries"
              className="hover:text-[#141518] transition-colors whitespace-nowrap shrink-0"
            >
              목록
            </a>
          </nav>

          <button
            type="button"
            onClick={focusAuthorInput}
            className="px-4 py-2 rounded-lg bg-[#141518] text-white text-xs sm:text-sm font-medium hover:bg-[#2B2D33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            글 남기기
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 sm:space-y-10">
        {/* Atmospheric header banner */}
        <section
          aria-labelledby="page-title"
          className="relative overflow-hidden rounded-2xl min-h-[200px] sm:min-h-[236px] flex items-end bg-[#141518]"
        >
          {!bannerFailed ? (
            <img
              src={BANNER_IMAGE_SRC}
              alt="해질녘 고요한 일본 사찰 정원과 석등 풍경"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#18181B] via-[#23171A] to-[#0F1013]"
            />
          )}

          {/* Measured scrim for crisp WCAG AA+ contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
          />

          <div className="relative z-10 w-full p-6 sm:p-8 md:p-10">
            <h1
              id="page-title"
              className="font-display text-[clamp(1.85rem,3.6vw,2.6rem)] font-bold tracking-tight text-white leading-tight [text-wrap:balance]"
            >
              한 줄 방명록
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-white/85 leading-relaxed max-w-xl">
              주술회전을 좋아하는 마음을 짧은 한 줄로 남겨 보세요. 로그인 없이 누구나 작성하고
              최신순으로 함께 읽을 수 있습니다.
            </p>
          </div>
        </section>

        {/* Guestbook writing form */}
        <section id="write" aria-label="방명록 작성">
          <GuestbookForm
            authorInputRef={authorInputRef}
            onSubmit={handleCreateEntry}
          />
        </section>

        {/* Guestbook card list */}
        <section id="entries" aria-labelledby="entries-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#E4E3DE] pb-3">
            <h2
              id="entries-heading"
              className="font-display text-xl font-bold text-[#141518]"
            >
              방명록 목록
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6A65] font-timestamp">
              {isLoading ? '불러오는 중' : `${entries.length}개`}
              <span aria-hidden="true" className="mx-1.5 text-[#C4C2BA]">
                ·
              </span>
              <span className="font-sans">최신순</span>
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E4E3DE] rounded-xl p-6 space-y-5 animate-pulse"
                >
                  <div className="space-y-2">
                    <div className="h-4 bg-[#EAE9E4] rounded w-5/6" />
                    <div className="h-4 bg-[#EAE9E4] rounded w-2/3" />
                  </div>
                  <div className="pt-3.5 border-t border-[#F0EFEA] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#EAE9E4]" />
                      <div className="h-3.5 bg-[#EAE9E4] rounded w-20" />
                    </div>
                    <div className="h-3 bg-[#EAE9E4] rounded w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-white border border-[#E4E3DE] rounded-xl p-8 text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#9F1239]/10 text-[#9F1239] mb-3">
                <AlertCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-[#141518] mb-1">{loadError}</p>
              <p className="text-xs text-[#6B6A65] mb-5">
                네트워크 상태를 확인한 뒤 다시 시도해 주세요.
              </p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg bg-[#141518] text-white text-sm font-medium hover:bg-[#2B2D33] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                다시 시도
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="bg-white border border-[#E4E3DE] rounded-xl p-10 text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#F0EFEA] text-[#5A5954] mb-3">
                <PenLine className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-[15px] font-semibold text-[#141518] mb-1">
                아직 남겨진 방명록이 없습니다
              </h3>
              <p className="text-sm text-[#6B6A65] mb-5">
                첫 번째 한 줄 메시지를 남겨 공간을 채워 보세요.
              </p>
              <button
                type="button"
                onClick={focusAuthorInput}
                className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-lg border border-[#D6D5CF] bg-[#FAFAF8] text-sm font-medium text-[#141518] hover:bg-[#F0EFEA] transition-colors cursor-pointer"
              >
                첫 글 작성하기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entries.map((entry) => (
                <GuestbookCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-8 border-t border-[#E4E3DE] bg-[#F6F6F4]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B6A65]">
          <span className="font-medium text-[#454440]">주술회전 방명록</span>
          <span>로그인 없이 누구나 참여하는 한 줄 방명록</span>
        </div>
      </footer>
    </div>
  );
}
