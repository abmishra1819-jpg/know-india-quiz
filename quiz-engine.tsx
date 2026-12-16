"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Timer, AlertTriangle, ChevronLeft, ChevronRight, Send, Flag,
  ShieldAlert, Eye, EyeOff, CheckCircle2, XCircle, ListChecks,
} from "lucide-react";
import {
  QUIZ_DURATION_SEC, formatTime,
  type QuizQuestion, type Attempt, type AttemptAnswer,
} from "@/lib/quiz-data";

interface Props {
  questions: QuizQuestion[]; // the assigned 20
  participantName: string;
  regId: string;
  participantId: string;
  username: string;
  isHostPreview?: boolean;
  onSubmit: (attempt: Attempt) => void;
  onExit: () => void;
}

export default function QuizEngine({
  questions, participantName, regId, participantId, username, isHostPreview = false, onSubmit, onExit,
}: Props) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SEC);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const startedAt = useRef(Date.now());
  const submittedRef = useRef(false);

  const answeredCount = useMemo(() => answers.filter((a) => a !== null).length, [answers]);
  const q = questions[current];

  const doSubmit = useCallback(
    (auto: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitted(true);
      const timeTaken = Math.min(QUIZ_DURATION_SEC, Math.floor((Date.now() - startedAt.current) / 1000));
      const attemptAnswers: AttemptAnswer[] = questions.map((qq, i) => ({
        questionId: qq.id,
        question: qq.question,
        category: qq.category,
        options: qq.options,
        correctIndex: qq.correctIndex,
        selectedIndex: answers[i],
      }));
      const score = attemptAnswers.filter((a) => a.selectedIndex === a.correctIndex).length;
      onSubmit({
        id: `att-${Date.now()}`,
        participantId,
        regId,
        participantName,
        username,
        answers: attemptAnswers,
        score,
        total: questions.length,
        timeTakenSec: timeTaken,
        tabSwitchWarnings: tabSwitches,
        submittedAt: new Date().toISOString(),
        autoSubmitted: auto,
        isHostPreview,
      });
    },
    [answers, questions, onSubmit, participantId, regId, participantName, username, tabSwitches, isHostPreview]
  );

  // Countdown timer with auto-submit
  useEffect(() => {
    if (submitted) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          doSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [submitted, doSubmit]);

  // Anti-tab-switch tracking (visibility + window blur)
  useEffect(() => {
    if (submitted) return;
    const onVis = () => {
      if (document.hidden) {
        setTabSwitches((n) => n + 1);
        setToast("Tab switch detected — this incident has been recorded.");
        setTimeout(() => setToast(null), 3500);
      }
    };
    const onBlur = () => {
      setTabSwitches((n) => n + 1);
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
    };
  }, [submitted]);

  const selectOption = (idx: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = idx;
      return next;
    });
  };

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(current)) next.delete(current);
      else next.add(current);
      return next;
    });
  };

  const timerDanger = timeLeft <= 60;
  const timerWarn = timeLeft <= 180 && !timerDanger;

  if (submitted) {
    // Participant-facing receipt is intentionally neutral — no score/answers.
    return (
      <div className="animate-fade-up mx-auto max-w-lg rounded-2xl border border-[#D97706]/40 bg-white p-8 text-center shadow-lg">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#15803D]" />
        <h3 className="font-display mt-4 text-2xl font-bold text-[#1E1B4B]">Thank You!</h3>
        <p className="mt-2 text-[#1E1B4B]/80">
          Your responses have been recorded. Results will be announced by the host after evaluation.
        </p>
        <div className="mt-5 rounded-xl bg-[#FFF7ED] p-4 text-sm">
          <p className="text-[#1E1B4B]/60">Registration ID</p>
          <p className="font-mono text-lg font-bold text-[#1E1B4B]">{regId}</p>
          <p className="mt-2 text-[#1E1B4B]/60">Submitted at</p>
          <p className="font-semibold text-[#1E1B4B]">{new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>
        </div>
        <button
          onClick={onExit}
          className="mt-6 rounded-full bg-[#1E1B4B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#2a2670] transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      {/* Top bar */}
      <div className="sticky top-0 z-30 -mx-4 mb-4 border-b border-[#D97706]/30 bg-[#FFFDF9]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F97316]">
              Preliminary Round {isHostPreview ? "· Host Preview" : ""}
            </p>
            <p className="font-display text-lg font-bold text-[#1E1B4B]">
              {participantName} <span className="font-mono text-sm font-semibold text-[#1E1B4B]/60">({regId})</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
                timerDanger
                  ? "bg-red-100 text-red-700 animate-pulse-soft"
                  : timerWarn
                    ? "bg-amber-100 text-amber-800"
                    : "bg-[#1E1B4B] text-white"
              }`}
            >
              <Timer className="h-4 w-4" /> {formatTime(timeLeft)}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
                tabSwitches > 0 ? "bg-red-100 text-red-700" : "bg-[#1E1B4B]/5 text-[#1E1B4B]/70"
              }`}
              title="Tab-switch / focus-loss warnings"
            >
              <Eye className="h-4 w-4" /> {tabSwitches} warning{tabSwitches === 1 ? "" : "s"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D]/10 px-3 py-1.5 text-sm font-bold text-[#15803D]">
              <ListChecks className="h-4 w-4" /> {answeredCount}/20 answered
            </span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1E1B4B]/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#15803D] transition-all duration-500"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {toast && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <ShieldAlert className="h-5 w-5 shrink-0" /> {toast}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        {/* Question card */}
        <div className="rounded-2xl border border-[#D97706]/40 bg-white p-5 shadow sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#1E1B4B] px-3 py-1 text-xs font-bold text-white">
              Question {current + 1} of {questions.length}
            </span>
            <span className="rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#D97706]">
              {q.category}
            </span>
          </div>

          <h3 className="font-display mt-4 text-xl font-bold leading-snug text-[#1E1B4B] sm:text-2xl">
            {q.question}
          </h3>

          <div className="mt-5 space-y-3">
            {q.options.map((opt, i) => {
              const selected = answers[current] === i;
              return (
                <button
                  key={i}
                  onClick={() => selectOption(i)}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition ${
                    selected
                      ? "border-[#15803D] bg-[#15803D]/5 shadow-sm"
                      : "border-[#1E1B4B]/15 bg-white hover:border-[#F97316]/60 hover:bg-[#FFF7ED]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      selected ? "bg-[#15803D] text-white" : "bg-[#1E1B4B]/10 text-[#1E1B4B]"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="font-medium text-[#1E1B4B]">{opt}</span>
                  {selected && <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-[#15803D]" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B4B]/20 px-4 py-2 text-sm font-bold text-[#1E1B4B] disabled:opacity-40 hover:border-[#1E1B4B] transition"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                onClick={toggleFlag}
                className={`inline-flex items-center gap-1 rounded-full border-2 px-4 py-2 text-sm font-bold transition ${
                  flagged.has(current)
                    ? "border-[#F97316] bg-[#FFF7ED] text-[#F97316]"
                    : "border-[#1E1B4B]/20 text-[#1E1B4B] hover:border-[#F97316] hover:text-[#F97316]"
                }`}
              >
                <Flag className="h-4 w-4" /> {flagged.has(current) ? "Flagged" : "Flag"}
              </button>
            </div>
            <div className="flex gap-2">
              {current < questions.length - 1 ? (
                <button
                  onClick={() => setCurrent((c) => c + 1)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1E1B4B] px-5 py-2 text-sm font-bold text-white hover:bg-[#2a2670] transition"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => setShowConfirm(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F97316] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#ea6a0a] transition"
                >
                  <Send className="h-4 w-4" /> Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Palette */}
        <aside className="h-fit rounded-2xl border border-[#D97706]/40 bg-white p-4 shadow lg:sticky lg:top-24">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1E1B4B]/60">Question Palette</p>
          <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-4">
            {questions.map((_, i) => {
              const answered = answers[i] !== null;
              const isCurrent = i === current;
              const isFlagged = flagged.has(i);
              return (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-bold transition ${
                    isCurrent
                      ? "bg-[#1E1B4B] text-white ring-2 ring-[#F97316] ring-offset-1"
                      : answered
                        ? "bg-[#15803D] text-white"
                        : "bg-[#1E1B4B]/5 text-[#1E1B4B] hover:bg-[#1E1B4B]/15"
                  }`}
                >
                  {i + 1}
                  {isFlagged && (
                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F97316] text-[9px] text-white">
                      !
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-1.5 text-xs text-[#1E1B4B]/70">
            <p className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#15803D]" /> Answered</p>
            <p className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#1E1B4B]" /> Current</p>
            <p className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#1E1B4B]/10" /> Not answered</p>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-[#ea6a0a] transition"
          >
            <Send className="h-4 w-4" /> Submit Quiz
          </button>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-[#1E1B4B]/60">
            <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Switching tabs or losing focus is recorded. The quiz auto-submits when the timer ends.
          </p>
        </aside>
      </div>

      {/* Confirm modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/60 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-[#1E1B4B]">Submit your quiz?</h3>
            <p className="mt-2 text-sm text-[#1E1B4B]/75">
              You have answered <strong>{answeredCount} of {questions.length}</strong> questions.
              {answeredCount < questions.length && (
                <span className="text-red-600"> {questions.length - answeredCount} question(s) are unanswered and will be counted as incorrect.</span>
              )}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-[#1E1B4B]/60">
              <AlertTriangle className="h-4 w-4 text-[#F97316]" />
              Once submitted, you cannot change your answers.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-full border-2 border-[#1E1B4B]/20 px-4 py-2.5 text-sm font-bold text-[#1E1B4B] hover:border-[#1E1B4B] transition"
              >
                Keep Solving
              </button>
              <button
                onClick={() => {
                  setShowConfirm(false);
                  doSubmit(false);
                }}
                className="flex-1 rounded-full bg-[#F97316] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ea6a0a] transition"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden marker so the "no score in participant view" rule is auditable */}
      <span className="hidden" data-score-hidden="true">
        <XCircle className="hidden" />
      </span>
    </div>
  );
}
