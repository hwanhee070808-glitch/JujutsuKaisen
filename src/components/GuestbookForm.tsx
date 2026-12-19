import { useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react';
import { AlertCircle, Check, Loader2, Send } from 'lucide-react';
import {
  AUTHOR_MAX_LENGTH,
  AUTHOR_MIN_LENGTH,
  MESSAGE_MAX_LENGTH,
  MESSAGE_MIN_LENGTH,
} from '../types/guestbook';

interface GuestbookFormProps {
  authorInputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (author: string, message: string) => Promise<void>;
}

export function GuestbookForm({ authorInputRef, onSubmit }: GuestbookFormProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitEntry = async () => {
    if (isSubmitting) return;

    const trimmedAuthor = author.trim();
    const trimmedMessage = message.trim();

    if (trimmedAuthor.length < AUTHOR_MIN_LENGTH && trimmedMessage.length < MESSAGE_MIN_LENGTH) {
      setSuccessNotice(false);
      setErrorMessage('작성자 이름과 한 줄 메시지를 모두 입력해 주세요.');
      authorInputRef.current?.focus();
      return;
    }

    if (trimmedAuthor.length < AUTHOR_MIN_LENGTH) {
      setSuccessNotice(false);
      setErrorMessage('작성자 이름을 입력해 주세요.');
      authorInputRef.current?.focus();
      return;
    }

    if (trimmedMessage.length < MESSAGE_MIN_LENGTH) {
      setSuccessNotice(false);
      setErrorMessage('한 줄 메시지를 입력해 주세요.');
      return;
    }

    if (trimmedAuthor.length > AUTHOR_MAX_LENGTH) {
      setSuccessNotice(false);
      setErrorMessage(`작성자 이름은 ${AUTHOR_MAX_LENGTH}자 이하로 입력해 주세요.`);
      return;
    }

    if (trimmedMessage.length > MESSAGE_MAX_LENGTH) {
      setSuccessNotice(false);
      setErrorMessage(`한 줄 메시지는 ${MESSAGE_MAX_LENGTH}자 이하로 입력해 주세요.`);
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await onSubmit(trimmedAuthor, trimmedMessage);
      setAuthor('');
      setMessage('');
      setSuccessNotice(true);
      window.setTimeout(() => setSuccessNotice(false), 2800);
    } catch {
      setSuccessNotice(false);
      setErrorMessage('등록 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitEntry();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submitEntry();
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="bg-white border border-[#E4E3DE] rounded-xl p-5 sm:p-7"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5">
        <div className="md:col-span-4">
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="guestbook-author"
              className="text-sm font-medium text-[#1F2024]"
            >
              작성자 이름
            </label>
            <span className="font-timestamp text-xs text-[#73726C]">
              {author.length}/{AUTHOR_MAX_LENGTH}
            </span>
          </div>
          <input
            ref={authorInputRef}
            id="guestbook-author"
            type="text"
            value={author}
            maxLength={AUTHOR_MAX_LENGTH}
            placeholder="예: 고죠 사토루"
            autoComplete="nickname"
            disabled={isSubmitting}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errorMessage) setErrorMessage(null);
              if (successNotice) setSuccessNotice(false);
            }}
            onKeyDown={handleKeyDown}
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg border border-[#D6D5CF] bg-[#FAFAF8] text-[15px] text-[#141518] placeholder:text-[#9A9891] transition-colors focus:outline-none focus:bg-white focus:border-[#9F1239] focus-visible:ring-2 focus-visible:ring-[#9F1239]/20 disabled:opacity-60"
          />
        </div>

        <div className="md:col-span-8">
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="guestbook-message"
              className="text-sm font-medium text-[#1F2024]"
            >
              한 줄 메시지
            </label>
            <span className="font-timestamp text-xs text-[#73726C]">
              {message.length}/{MESSAGE_MAX_LENGTH}
            </span>
          </div>
          <input
            id="guestbook-message"
            type="text"
            value={message}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder="오늘의 한마디를 남겨 주세요."
            disabled={isSubmitting}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errorMessage) setErrorMessage(null);
              if (successNotice) setSuccessNotice(false);
            }}
            onKeyDown={handleKeyDown}
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-lg border border-[#D6D5CF] bg-[#FAFAF8] text-[15px] text-[#141518] placeholder:text-[#9A9891] transition-colors focus:outline-none focus:bg-white focus:border-[#9F1239] focus-visible:ring-2 focus-visible:ring-[#9F1239]/20 disabled:opacity-60"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-h-[24px] flex items-center">
          {errorMessage ? (
            <p
              role="alert"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9F1239]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </p>
          ) : successNotice ? (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534]"
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>방명록에 등록되었습니다.</span>
            </p>
          ) : (
            <p className="text-xs text-[#73726C]">
              로그인 없이 바로 등록되며 목록 상단에 최신순으로 표시됩니다.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#9F1239] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:bg-[#881337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>등록 중...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>등록하기</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
