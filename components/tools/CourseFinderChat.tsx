"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchDiscoveryCourses, type DiscoveryCourse } from "@/lib/courseDiscovery";
import {
  COURSE_FINDER_STARTERS,
  mergeCourseCatalog,
  replyToCourseQuery,
  type CourseFinderMatch,
} from "@/lib/courseFinderChat";

type ChatMessage = {
  id: string;
  role: "bot" | "user";
  text: string;
  matches?: CourseFinderMatch[];
  suggestions?: string[];
};

const ROBOT_SRC = "/assets/admissionera/admissionera_ai_robot.webp";

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function MatchCard({ match }: { match: CourseFinderMatch }) {
  return (
    <Link
      href={match.href}
      className="block rounded-2xl border border-[#E9DDF8] bg-white p-3.5 shadow-[0_6px_16px_rgba(68,15,118,0.06)] transition hover:-translate-y-0.5 hover:border-[#D4C4F0]"
    >
      <p className="text-[14px] font-bold leading-snug text-[#1B1238]">{match.title}</p>
      <p className="mt-1 text-[12px] text-[#777493]">
        {[match.level, match.studyMode, match.location].filter(Boolean).join(" · ")}
        {match.feeLabel ? ` · ${match.feeLabel}` : ""}
      </p>
      {match.why ? <p className="mt-1.5 text-[11.5px] font-medium text-[#440F76]">{match.why}</p> : null}
    </Link>
  );
}

export function CourseFinderChat({
  initialPrompt = "",
}: {
  initialPrompt?: string;
}) {
  const [catalog, setCatalog] = useState<DiscoveryCourse[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Hi, I’m AdmissionEra AI. Tell me your stream, marks, city or budget and I’ll suggest courses that fit.",
      suggestions: COURSE_FINDER_STARTERS,
    },
  ]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    let cancelled = false;
    fetchDiscoveryCourses()
      .then((rows) => {
        if (!cancelled) setCatalog(mergeCourseCatalog(rows));
      })
      .catch(() => {
        if (!cancelled) setCatalog(mergeCourseCatalog([]));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pool = useMemo(() => (catalog.length ? catalog : mergeCourseCatalog([])), [catalog]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  const ask = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || pending) return;
      setDraft("");
      setPending(true);
      setMessages((current) => [...current, { id: uid(), role: "user", text }]);

      window.setTimeout(() => {
        const reply = replyToCourseQuery(text, pool);
        setMessages((current) => [
          ...current,
          {
            id: uid(),
            role: "bot",
            text: reply.text,
            matches: reply.matches,
            suggestions: reply.suggestions,
          },
        ]);
        setPending(false);
      }, 450);
    },
    [pending, pool]
  );

  useEffect(() => {
    if (!initialPrompt || started.current || !pool.length) return;
    started.current = true;
    ask(initialPrompt);
  }, [ask, initialPrompt, pool.length]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(draft);
  };

  return (
    <section className="mt-8 overflow-hidden rounded-[24px] border border-[#E9DDF8] bg-white shadow-[0_16px_40px_rgba(68,15,118,0.08)]">
      <div className="flex items-center gap-3 border-b border-[#EFE8FA] bg-[linear-gradient(100deg,#F7F2FF_0%,#FFF5FB_100%)] px-4 py-3.5 sm:px-5">
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_6px_14px_rgba(68,15,118,0.12)]">
          <Image src={ROBOT_SRC} alt="" width={36} height={36} className="object-contain" />
        </span>
        <div className="min-w-0">
          <p className="text-[15px] font-bold text-[#1B1238]">AdmissionEra AI</p>
          <p className="text-[12px] text-[#777493]">Course finder · personalized suggestions from live programs</p>
        </div>
      </div>

      <div ref={scroller} className="h-[min(62vh,560px)] space-y-4 overflow-y-auto bg-[#FCFAFF] px-4 py-5 sm:px-5">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[min(100%,440px)] ${
                message.role === "user"
                  ? "rounded-2xl rounded-br-md bg-[linear-gradient(90deg,#440F76_0%,#EC168C_100%)] px-4 py-3 text-white"
                  : "space-y-3"
              }`}
            >
              {message.role === "user" ? (
                <p className="text-[13.5px] leading-relaxed">{message.text}</p>
              ) : (
                <>
                  <p className="rounded-2xl rounded-bl-md border border-[#E9DDF8] bg-white px-4 py-3 text-[13.5px] leading-relaxed text-[#1B1238] shadow-[0_6px_16px_rgba(68,15,118,0.05)]">
                    {message.text}
                  </p>
                  {message.matches?.length ? (
                    <div className="grid gap-2.5">
                      {message.matches.map((match) => (
                        <MatchCard key={match.id} match={match} />
                      ))}
                    </div>
                  ) : null}
                  {message.suggestions?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {message.suggestions.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => ask(item)}
                          className="rounded-full border border-[#E9DDF8] bg-white px-3 py-1.5 text-[12px] font-medium text-[#440F76] transition hover:border-[#440F76] hover:bg-[#F7F2FF]"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        ))}
        {pending ? (
          <p className="text-[12.5px] font-medium text-[#777493]">AdmissionEra AI is looking through courses…</p>
        ) : null}
      </div>

      <form onSubmit={submit} className="flex items-end gap-2 border-t border-[#EFE8FA] bg-white p-3 sm:p-4">
        <label className="sr-only" htmlFor="course-finder-message">
          Ask about a course
        </label>
        <textarea
          id="course-finder-message"
          rows={2}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              ask(draft);
            }
          }}
          placeholder="e.g. Online MBA under ₹2 lakh for working professionals"
          className="min-h-[44px] flex-1 resize-none rounded-2xl border border-[#E9DDF8] bg-[#FCFAFF] px-3.5 py-2.5 text-[13.5px] text-[#1B1238] outline-none placeholder:text-[#9A90AD] focus:border-[#440F76] focus:ring-2 focus:ring-[#440F76]/12"
        />
        <button
          type="submit"
          disabled={pending || !draft.trim()}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(90deg,#440F76_0%,#EC168C_100%)] px-4 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(68,15,118,0.22)] transition hover:brightness-105 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
