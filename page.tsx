"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Lock, LogIn, UserPlus, CalendarDays, Trophy, BookOpen, ShieldCheck,
  Clock, Users, ChevronDown, X, CheckCircle2, AlertCircle, Sparkles,
  GraduationCap, Mail, Phone, MapPin, School, Hash, KeyRound, Eye, EyeOff,
} from "lucide-react";
import {
  HOST_PASSCODE, LAUNCH_TS, LS, SAMPLE_PARTICIPANTS, DEFAULT_QUESTIONS,
  drawUnique20, generateRegId, loadJSON, saveJSON,
  type Participant, type QuizQuestion, type Attempt,
} from "@/lib/quiz-data";
import { TricolorRibbon, LotusDivider, Mandala, Chakra } from "@/components/decor";
import { KiQLogo, LogoLockup } from "@/components/logo";
import EntryPass from "@/components/entry-pass";
import QuizEngine from "@/components/quiz-engine";
import HostDashboard from "@/components/host-dashboard";

type Phase = "before" | "after";
type PhaseOverride = "real" | "before" | "after";

const CLASS_OPTIONS = [
  "Class 6", "Class 7", "Class 8", "Class 9", "Class 10",
  "Class 11", "Class 12", "College / University", "Other",
];

const FAQS = [
  {
    q: "Who can participate in Know India Quiz 2027?",
    a: "The competition is open to students across India. Anyone with a valid school/institution affiliation can register before January 3, 2027, and take the Preliminary Round once the quiz goes live.",
  },
  {
    q: "How does the 100-to-20 question system work?",
    a: "The host maintains a bank of 100 Indian GK questions across History, Polity & Constitution, Geography, Science & Space, Economy, and Culture & Literature. When you start the quiz, the system randomly draws a unique set of 20 questions for you — no two participants receive the same set.",
  },
  {
    q: "How much time do I get for the quiz?",
    a: "You get 15 minutes for all 20 questions. A live countdown timer is shown on screen, and the quiz auto-submits when time runs out.",
  },
  {
    q: "Can I switch tabs or use other resources during the quiz?",
    a: "No. Tab switches and focus loss are detected and recorded as warnings. Repeated warnings may be considered by the host during evaluation. Please complete the quiz in one sitting on a stable connection.",
  },
  {
    q: "When and how will results be announced?",
    a: "Scores are evaluated privately by the host. Shortlisted participants for the Grand Finale will be announced through their registered email and WhatsApp number after the Preliminary Round closes.",
  },
  {
    q: "I forgot my password. What should I do?",
    a: "Keep your Participant Entry Pass safe — it contains your Registration ID, username and password. If you lose it, contact the host with your Registration ID for assistance.",
  },
];

const STAGES = [
  { title: "Stage 1 · Registration", date: "Now – January 2, 2027", desc: "Fill the registration form, receive your Entry Pass with Registration ID and login credentials.", icon: UserPlus },
  { title: "Stage 2 · Preliminary Round", date: "January 3, 2027 · 00:00 IST onwards", desc: "Login and answer your unique set of 20 questions from the 100-question bank in 15 minutes.", icon: BookOpen },
  { title: "Stage 3 · Shortlist", date: "After evaluation", desc: "Top scorers are shortlisted by the host based on score and completion time.", icon: Trophy },
  { title: "Stage 4 · Grand Finale & Felicitation", date: "To be announced", desc: "Finalists compete live, and winners are felicitated with certificates and prizes.", icon: Sparkles },
];

const RULES = [
  "One participant, one attempt. Each registered participant may submit the Preliminary Round only once.",
  "Each participant receives a unique random set of 20 questions drawn from the 100-question bank.",
  "The quiz must be completed within 15 minutes. The system auto-submits when the timer reaches zero.",
  "Tab switching, window minimisation or focus loss is tracked and recorded as warnings.",
  "Use of external help, books or other devices during the quiz is strictly prohibited.",
  "Scores and answer records are evaluated privately by the host and are never shown to participants.",
  "The host's decision regarding shortlisting and results is final.",
];

export default function Home() {
  const [participants, setParticipants] = useState<Participant[]>(SAMPLE_PARTICIPANTS);
  const [questions, setQuestions] = useState<QuizQuestion[]>(DEFAULT_QUESTIONS);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [phaseOverride, setPhaseOverride] = useState<PhaseOverride>("real");
  const [hostAuthed, setHostAuthed] = useState(false);
  const [showHostModal, setShowHostModal] = useState(false);
  const [hostPass, setHostPass] = useState("");
  const [hostError, setHostError] = useState("");

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [quizMode, setQuizMode] = useState<"none" | "participant" | "host">("none");
  const [entryPass, setEntryPass] = useState<Participant | null>(null);
  const [lastPreview, setLastPreview] = useState<Attempt | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const hostRef = useRef<HTMLDivElement>(null);

  // ── Load persisted state ──
  useEffect(() => {
    const storedP = loadJSON<Participant[] | null>(LS.participants, null);
    setParticipants(storedP && storedP.length ? storedP : SAMPLE_PARTICIPANTS);
    const storedQ = loadJSON<QuizQuestion[] | null>(LS.questions, null);
    setQuestions(storedQ && storedQ.length ? storedQ : DEFAULT_QUESTIONS);
    setAttempts(loadJSON<Attempt[]>(LS.attempts, []));
    setPhaseOverride(loadJSON<PhaseOverride>(LS.simulate, "real"));
    setHostAuthed(loadJSON<boolean>(LS.host, false));
    setSessionId(loadJSON<string | null>(LS.session, null));
    setLoaded(true);
  }, []);

  // ── Persist state ──
  useEffect(() => { if (loaded) saveJSON(LS.participants, participants); }, [participants, loaded]);
  useEffect(() => { if (loaded) saveJSON(LS.questions, questions); }, [questions, loaded]);
  useEffect(() => { if (loaded) saveJSON(LS.attempts, attempts); }, [attempts, loaded]);
  useEffect(() => { if (loaded) saveJSON(LS.simulate, phaseOverride); }, [phaseOverride, loaded]);
  useEffect(() => { if (loaded) saveJSON(LS.host, hostAuthed); }, [hostAuthed, loaded]);
  useEffect(() => { if (loaded) saveJSON(LS.session, sessionId); }, [sessionId, loaded]);

  // ── Clock ──
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const realPhase: Phase = now >= LAUNCH_TS ? "after" : "before";
  // The simulate-date override is honoured ONLY while host mode is active.
  const phase: Phase = hostAuthed && phaseOverride !== "real" ? phaseOverride : realPhase;
  const isLive = phase === "after";

  const countdown = useMemo(() => {
    const diff = Math.max(0, LAUNCH_TS - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return { d, h, m, s };
  }, [now]);

  const sessionParticipant = useMemo(
    () => participants.find((p) => p.id === sessionId) || null,
    [participants, sessionId]
  );

  // Scroll to host dashboard when authenticated
  useEffect(() => {
    if (hostAuthed) {
      setTimeout(() => hostRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    }
  }, [hostAuthed]);

  // Scroll to top when quiz starts
  useEffect(() => {
    if (quizMode !== "none") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [quizMode]);

  // ── Registration ──
  const [reg, setReg] = useState({
    fullName: "", school: "", classCategory: "Class 10", city: "", state: "",
    email: "", phone: "", username: "", password: "",
  });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regError, setRegError] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    const errs: Record<string, string> = {};
    if (reg.fullName.trim().length < 3) errs.fullName = "Enter your full name.";
    if (!reg.school.trim()) errs.school = "School / institution is required.";
    if (!reg.classCategory) errs.classCategory = "Select your class / category.";
    if (!reg.city.trim()) errs.city = "City is required.";
    if (!reg.state.trim()) errs.state = "State is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email.trim())) errs.email = "Enter a valid email address.";
    const phoneDigits = reg.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) errs.phone = "Enter a valid 10-digit WhatsApp / phone number.";
    if (!/^[A-Za-z0-9_]{4,}$/.test(reg.username.trim())) errs.username = "Username must be 4+ characters (letters, numbers, _).";
    if (participants.some((p) => p.username.toLowerCase() === reg.username.trim().toLowerCase()))
      errs.username = "This username is already taken. Please choose another.";
    if (reg.password.length < 6) errs.password = "Password must be at least 6 characters.";
    setRegErrors(errs);
    if (Object.keys(errs).length) return;

    const participant: Participant = {
      id: `p-${Date.now()}`,
      regId: generateRegId(participants),
      fullName: reg.fullName.trim(),
      school: reg.school.trim(),
      classCategory: reg.classCategory,
      city: reg.city.trim(),
      state: reg.state.trim(),
      email: reg.email.trim(),
      phone: phoneDigits,
      username: reg.username.trim(),
      password: reg.password,
      createdAt: new Date().toISOString(),
      status: "Not Started",
    };
    setParticipants((prev) => [...prev, participant]);
    setEntryPass(participant);
    setReg({ fullName: "", school: "", classCategory: "Class 10", city: "", state: "", email: "", phone: "", username: "", password: "" });
    setRegErrors({});
    setTimeout(() => document.getElementById("entry-pass")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  // ── Participant login ──
  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const found = participants.find(
      (p) => p.username.toLowerCase() === login.username.trim().toLowerCase() && p.password === login.password
    );
    if (!found) {
      setLoginError("Invalid username or password. Please check your Entry Pass and try again.");
      return;
    }
    setSessionId(found.id);
  };

  const startParticipantQuiz = () => {
    if (!sessionParticipant) return;
    if (sessionParticipant.status === "Completed") return;
    const assigned = drawUnique20(questions);
    const ids = assigned.map((q) => q.id);
    setParticipants((prev) =>
      prev.map((p) => (p.id === sessionParticipant.id ? { ...p, assignedQuestionIds: ids } : p))
    );
    setQuizQuestions(assigned);
    setQuizMode("participant");
  };

  const handleQuizSubmit = (attempt: Attempt) => {
    setAttempts((prev) => [...prev, attempt]);
    if (attempt.isHostPreview) {
      setLastPreview(attempt);
    } else {
      setParticipants((prev) =>
        prev.map((p) => (p.id === attempt.participantId ? { ...p, status: "Completed" as const } : p))
      );
    }
  };

  const handleQuizExit = () => {
    setQuizMode("none");
    setQuizQuestions(null);
    if (quizMode === "host") {
      setTimeout(() => hostRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  const startHostPreview = () => {
    setQuizQuestions(drawUnique20(questions));
    setQuizMode("host");
  };

  // ── Host auth ──
  const handleHostLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default host passcode: ABHINAV2027 (host-only; never displayed in public UI)
    if (hostPass === HOST_PASSCODE) {
      setHostAuthed(true);
      setShowHostModal(false);
      setHostPass("");
      setHostError("");
    } else {
      setHostError("Incorrect passcode. Access denied.");
    }
  };

  const exitHost = () => {
    setHostAuthed(false);
    setPhaseOverride("real");
  };

  const resetAll = () => {
    setParticipants(SAMPLE_PARTICIPANTS);
    setQuestions(DEFAULT_QUESTIONS);
    setAttempts([]);
    setSessionId(null);
    setEntryPass(null);
    setLastPreview(null);
    setQuizMode("none");
    setQuizQuestions(null);
  };

  const inputCls =
    "w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3.5 py-2.5 text-sm text-[#1E1B4B] placeholder:text-[#1E1B4B]/40 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30";
  const labelCls = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#1E1B4B]/70";

  // ── Quiz view (full-screen takeover) ──
  if (quizMode !== "none" && quizQuestions) {
    const isHost = quizMode === "host";
    return (
      <div className="min-h-screen bg-[#FFFDF9]">
        <TricolorRibbon />
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <QuizEngine
            questions={quizQuestions}
            participantName={isHost ? "Host Preview" : sessionParticipant?.fullName || "Participant"}
            regId={isHost ? "HOST-PREVIEW" : sessionParticipant?.regId || "—"}
            participantId={isHost ? "host-preview" : sessionParticipant?.id || "unknown"}
            username={isHost ? "host" : sessionParticipant?.username || "participant"}
            isHostPreview={isHost}
            onSubmit={handleQuizSubmit}
            onExit={handleQuizExit}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-[#1E1B4B]">
      <TricolorRibbon />

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-[#D97706]/25 bg-[#FFFDF9]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <KiQLogo className="h-12 w-12 shrink-0" />
            <span className="leading-tight">
              <span className="font-display block text-lg font-black tracking-tight sm:text-xl">
                KNOW <span className="text-[#F97316]">INDIA</span> QUIZ <span className="text-[#15803D]">2027</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.3em] text-[#1E1B4B]/60">
                Explore · Learn · Celebrate
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#about" className="hover:text-[#F97316] transition">About</a>
            <a href="#stages" className="hover:text-[#F97316] transition">Stages</a>
            <a href="#rules" className="hover:text-[#F97316] transition">Rules</a>
            <a href="#faq" className="hover:text-[#F97316] transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <span className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold sm:inline-flex ${
              isLive ? "bg-[#F97316] text-white" : "bg-[#15803D]/10 text-[#15803D]"
            }`}>
              <span className={`h-2 w-2 rounded-full ${isLive ? "bg-white animate-pulse-soft" : "bg-[#15803D]"}`} />
              {isLive ? "Quiz Live" : "Registration Open"}
            </span>
            <a
              href="#register"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1B4B] px-4 py-2 text-sm font-bold text-white hover:bg-[#2a2670] transition"
            >
              {isLive ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {isLive ? "Login" : "Register"}
            </a>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section id="top" className="paper-texture relative overflow-hidden">
        <Mandala className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] text-[#D97706]/15" />
        <Mandala className="pointer-events-none absolute -left-40 bottom-0 h-[380px] w-[380px] text-[#15803D]/10" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-16">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D97706]/40 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#D97706]">
              <Chakra className="h-4 w-4 text-[#1E1B4B]" /> National-Level Online GK Competition
            </span>
            <h1 className="font-display mt-5 text-4xl font-black leading-[1.08] sm:text-5xl lg:text-6xl">
              How Well Do You <span className="text-[#F97316]">Know India?</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#1E1B4B]/80 sm:text-lg">
              Know India Quiz 2027 is an open national-level online general knowledge competition hosted by{" "}
              <strong className="text-[#1E1B4B]">Abhinav Mishra</strong>. Register now, and on{" "}
              <strong className="text-[#1E1B4B]">January 3, 2027</strong> take your unique 20-question Preliminary Round
              drawn from a 100-question bank spanning India&apos;s history, constitution, geography, science, economy and culture.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#register"
                className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#ea6a0a] transition"
              >
                {isLive ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                {isLive ? "Participant Login" : "Register for Free"}
              </a>
              <a
                href="#stages"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#1E1B4B] px-6 py-3 text-sm font-bold text-[#1E1B4B] hover:bg-[#1E1B4B] hover:text-white transition"
              >
                <CalendarDays className="h-4 w-4" /> View Stages
              </a>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-[#1E1B4B]/60">
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
              Fair play enforced · Unique question set per participant · Private host-only evaluation
            </p>
          </div>

          {/* Countdown / live card */}
          <div className="animate-fade-up relative">
            {/* Primary logo lockup — layered over a decorative plate for depth */}
            <div className="relative mb-9">
              {/* offset tricolor plate (absolute, decorative only) */}
              <div
                aria-hidden
                className="absolute -left-3 -top-3 h-full w-full rotate-[-2.5deg] rounded-[2rem] bg-gradient-to-br from-[#F97316]/25 via-[#D97706]/15 to-[#15803D]/25 ring-1 ring-[#D97706]/35"
              />
              <div
                aria-hidden
                className="absolute -right-2 -top-1.5 h-14 w-14 rounded-full bg-[#F97316]/15"
              />
              {/* the lockup itself sits on a soft ivory plane, overlapping the plate */}
              <div className="relative rounded-[2rem] border border-[#D97706]/35 bg-[#FFFDF9] px-6 pb-7 pt-6 shadow-[0_18px_46px_rgba(30,27,75,0.14)] sm:px-10">
                <LogoLockup size="lg" />
              </div>
              {/* ribbon tail breaking out of the plane */}
              <div aria-hidden className="absolute -bottom-3 left-8 right-8 h-1.5 rounded-full tricolor-ribbon opacity-90" />
            </div>
            <div className="overflow-hidden rounded-3xl border-2 border-[#D97706]/50 bg-white shadow-[0_24px_60px_rgba(30,27,75,0.15)]">
              <TricolorRibbon />
              <div className="p-6 sm:p-8">
                {isLive ? (
                  <div className="text-center">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white">
                      <span className="h-2 w-2 animate-pulse-soft rounded-full bg-white" /> Quiz is Live
                    </span>
                    <h2 className="font-display mt-4 text-3xl font-bold">Preliminary Round Open</h2>
                    <p className="mt-2 text-sm text-[#1E1B4B]/70">
                      Registered participants can now login and take their 20-question quiz (15 minutes).
                    </p>
                    <a href="#register" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E1B4B] px-6 py-3 text-sm font-bold text-white hover:bg-[#2a2670] transition">
                      <LogIn className="h-4 w-4" /> Go to Participant Login
                    </a>
                  </div>
                ) : (
                  <div>
                    <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-[#1E1B4B]/60">
                      Quiz goes live in
                    </p>
                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {[
                        { v: countdown.d, l: "Days" },
                        { v: countdown.h, l: "Hours" },
                        { v: countdown.m, l: "Mins" },
                        { v: countdown.s, l: "Secs" },
                      ].map((u) => (
                        <div key={u.l} className="rounded-2xl bg-[#1E1B4B] px-2 py-4 text-white">
                          <p className="font-display text-2xl font-black sm:text-3xl">{String(u.v).padStart(2, "0")}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">{u.l}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm font-semibold text-[#1E1B4B]">
                      <CalendarDays className="h-4 w-4 text-[#F97316]" />
                      January 3, 2027 · 00:00 IST
                    </p>
                    <p className="mt-1 text-center text-xs text-[#1E1B4B]/60">
                      Registrations close at midnight on January 2, 2027.
                    </p>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#D97706]/25 pt-5 text-center">
                  {[
                    { icon: BookOpen, v: "100", l: "Question Bank" },
                    { icon: Clock, v: "15 min", l: "Time Limit" },
                    { icon: Trophy, v: "20 Qs", l: "Per Participant" },
                  ].map((s) => (
                    <div key={s.l}>
                      <s.icon className="mx-auto h-5 w-5 text-[#F97316]" />
                      <p className="font-display mt-1 text-lg font-bold">{s.v}</p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1E1B4B]/55">{s.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Host Dashboard (host-only) ── */}
      {hostAuthed && (
        <div ref={hostRef} className="scroll-mt-24 pt-10">
          <HostDashboard
            questions={questions}
            participants={participants}
            attempts={attempts}
            phaseOverride={phaseOverride}
            onPhaseChange={setPhaseOverride}
            onAddQuestion={(q) => setQuestions((prev) => [...prev, q])}
            onUpdateQuestion={(q) => setQuestions((prev) => prev.map((x) => (x.id === q.id ? q : x)))}
            onDeleteQuestion={(id) => setQuestions((prev) => prev.filter((x) => x.id !== id))}
            onImportQuestions={(qs) => setQuestions((prev) => [...prev, ...qs])}
            onResetQuestions={() => setQuestions(DEFAULT_QUESTIONS)}
            onDeleteParticipant={(id) => setParticipants((prev) => prev.filter((p) => p.id !== id))}
            onResetAll={resetAll}
            onTakeQuizPreview={startHostPreview}
            onExitHost={exitHost}
            lastPreviewResult={lastPreview}
          />
        </div>
      )}

      {/* ── About ── */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6">
        <LotusDivider className="mb-6" />
        <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">About the Competition</h2>
        <p className="mx-auto mt-4 max-w-3xl text-center leading-relaxed text-[#1E1B4B]/80">
          Know India Quiz 2027 celebrates the depth and diversity of Indian knowledge — from the freedom struggle and the
          Constitution to Himalayan geography, ISRO&apos;s space missions, the Green Revolution and classical arts.
          Hosted by <strong>Abhinav Mishra</strong>, this open national-level online competition invites students from every
          state to test their general knowledge in a fair, secure and uniquely personalised format.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "100-Question Bank",
              desc: "History, Polity & Constitution, Geography, Science & Space, Economy, and Culture & Literature — curated for a true test of India GK.",
            },
            {
              icon: Users,
              title: "Unique 20 per Participant",
              desc: "Every participant gets a different random set of 20 questions, drawn fresh at quiz start and saved to their record.",
            },
            {
              icon: ShieldCheck,
              title: "Private & Fair Evaluation",
              desc: "Scores and answer records live exclusively in the host's private dashboard. Participants see only a neutral confirmation receipt.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-[#D97706]/35 bg-white p-6 shadow-sm transition hover:shadow-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF7ED]">
                <c.icon className="h-6 w-6 text-[#F97316]" />
              </span>
              <h3 className="font-display mt-4 text-xl font-bold">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1E1B4B]/75">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stages ── */}
      <section id="stages" className="scroll-mt-24 border-y border-[#D97706]/25 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">Stages & Timeline</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {STAGES.map((s, i) => (
              <div key={s.title} className="relative rounded-2xl border border-[#1E1B4B]/10 bg-[#FFFDF9] p-6">
                <span className="font-display absolute right-4 top-3 text-5xl font-black text-[#D97706]/15">{i + 1}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E1B4B]">
                  <s.icon className="h-5 w-5 text-white" />
                </span>
                <h3 className="font-display mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#F97316]">{s.date}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#1E1B4B]/75">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Rules + FAQ ── */}
      <section id="rules" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">Rules & Fair Play</h2>
            <ul className="mt-6 space-y-3">
              {RULES.map((r, i) => (
                <li key={i} className="flex gap-3 rounded-xl border border-[#1E1B4B]/10 bg-white p-4 text-sm leading-relaxed text-[#1E1B4B]/85">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div id="faq" className="scroll-mt-24">
            <h2 className="font-display text-3xl font-bold">Frequently Asked Questions</h2>
            <div className="mt-6 space-y-3">
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} className="overflow-hidden rounded-xl border border-[#1E1B4B]/10 bg-white">
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold text-[#1E1B4B] hover:bg-[#FFF7ED] transition"
                    >
                      {f.q}
                      <ChevronDown className={`h-5 w-5 shrink-0 text-[#F97316] transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open && <p className="border-t border-[#1E1B4B]/5 px-5 py-4 text-sm leading-relaxed text-[#1E1B4B]/80">{f.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Registration / Login (phase-gated) ── */}
      <section id="register" className="scroll-mt-24 border-t border-[#D97706]/25 bg-gradient-to-b from-white to-[#FFF7ED]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          {!isLive ? (
            /* ── PHASE A: Registration ── */
            entryPass ? (
              <div id="entry-pass" className="scroll-mt-24">
                <h2 className="font-display text-center text-3xl font-bold">Registration Successful!</h2>
                <p className="mt-2 text-center text-[#1E1B4B]/70">
                  Save or print your Entry Pass below. Your login credentials are on the pass — keep them safe.
                </p>
                <div className="mx-auto mt-8 max-w-2xl">
                  <EntryPass participant={entryPass} />
                </div>
                <div className="mt-6 text-center">
                  <button
                    onClick={() => setEntryPass(null)}
                    className="rounded-full border-2 border-[#1E1B4B]/20 px-5 py-2.5 text-sm font-bold text-[#1E1B4B] hover:border-[#1E1B4B] transition"
                  >
                    Register Another Participant
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-center text-3xl font-bold">Participant Registration</h2>
                <p className="mx-auto mt-2 max-w-xl text-center text-[#1E1B4B]/70">
                  Register before <strong>January 3, 2027</strong> to receive your Entry Pass and login credentials for the Preliminary Round.
                </p>
                <form
                  onSubmit={handleRegister}
                  className="mx-auto mt-8 max-w-2xl rounded-3xl border border-[#D97706]/40 bg-white p-6 shadow-lg sm:p-8"
                >
                  {regError && (
                    <p className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                      <AlertCircle className="h-4 w-4" /> {regError}
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className={labelCls} htmlFor="fullName">Full Name</label>
                      <input id="fullName" className={inputCls} placeholder="e.g. Aarav Sharma" value={reg.fullName} onChange={(e) => setReg({ ...reg, fullName: e.target.value })} />
                      {regErrors.fullName && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.fullName}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls} htmlFor="school">School / Institution</label>
                      <div className="relative">
                        <School className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                        <input id="school" className={`${inputCls} pl-9`} placeholder="Name of your school / institution" value={reg.school} onChange={(e) => setReg({ ...reg, school: e.target.value })} />
                      </div>
                      {regErrors.school && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.school}</p>}
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="classCategory">Class / Category</label>
                      <select id="classCategory" className={inputCls} value={reg.classCategory} onChange={(e) => setReg({ ...reg, classCategory: e.target.value })}>
                        {CLASS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="city">City</label>
                      <input id="city" className={inputCls} placeholder="City" value={reg.city} onChange={(e) => setReg({ ...reg, city: e.target.value })} />
                      {regErrors.city && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.city}</p>}
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="state">State</label>
                      <input id="state" className={inputCls} placeholder="State" value={reg.state} onChange={(e) => setReg({ ...reg, state: e.target.value })} />
                      {regErrors.state && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.state}</p>}
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="email">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                        <input id="email" type="email" className={`${inputCls} pl-9`} placeholder="you@example.com" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} />
                      </div>
                      {regErrors.email && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.email}</p>}
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="phone">WhatsApp / Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                        <input id="phone" className={`${inputCls} pl-9`} placeholder="10-digit mobile number" inputMode="numeric" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
                      </div>
                      {regErrors.phone && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.phone}</p>}
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="username">Choose Username</label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                        <input id="username" className={`${inputCls} pl-9`} placeholder="e.g. aarav27" value={reg.username} onChange={(e) => setReg({ ...reg, username: e.target.value })} />
                      </div>
                      {regErrors.username && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.username}</p>}
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls} htmlFor="password">Choose Password</label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                        <input id="password" type="password" className={`${inputCls} pl-9`} placeholder="Minimum 6 characters" value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} />
                      </div>
                      {regErrors.password && <p className="mt-1 text-xs font-semibold text-red-600">{regErrors.password}</p>}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#ea6a0a] transition"
                  >
                    <UserPlus className="h-5 w-5" /> Register & Get Entry Pass
                  </button>
                  <p className="mt-3 text-center text-xs text-[#1E1B4B]/60">
                    Your Registration ID (KIQ27-XXXX) and credentials will be shown instantly on your Entry Pass.
                  </p>
                </form>
              </div>
            )
          ) : (
            /* ── PHASE B: Registrations closed + Participant Login ── */
            <div>
              <h2 className="font-display text-center text-3xl font-bold">Preliminary Round is Live</h2>
              <div className="mx-auto mt-6 max-w-2xl rounded-2xl border-2 border-dashed border-[#F97316]/60 bg-white px-6 py-5 text-center">
                <p className="flex items-center justify-center gap-2 font-bold text-[#1E1B4B]">
                  <Lock className="h-5 w-5 text-[#F97316]" /> Registrations Closed on January 3, 2027
                </p>
                <p className="mt-1 text-sm text-[#1E1B4B]/70">
                  The registration window has closed. Registered participants can login below to take their 20-question quiz.
                </p>
              </div>

              {sessionParticipant ? (
                <div className="animate-fade-up mx-auto mt-8 max-w-2xl rounded-3xl border border-[#D97706]/40 bg-white p-6 shadow-lg sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">Welcome back</p>
                      <h3 className="font-display text-2xl font-bold">{sessionParticipant.fullName}</h3>
                      <p className="font-mono text-sm text-[#1E1B4B]/60">{sessionParticipant.regId} · {sessionParticipant.school}</p>
                    </div>
                    <button
                      onClick={() => setSessionId(null)}
                      className="rounded-full border-2 border-[#1E1B4B]/20 px-4 py-2 text-xs font-bold text-[#1E1B4B] hover:border-[#1E1B4B] transition"
                    >
                      Logout
                    </button>
                  </div>

                  {sessionParticipant.status === "Completed" ? (
                    <div className="mt-6 rounded-2xl bg-[#15803D]/5 p-5 text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" />
                      <p className="mt-2 font-bold text-[#1E1B4B]">Your responses have been recorded.</p>
                      <p className="mt-1 text-sm text-[#1E1B4B]/70">
                        Thank you for participating in Know India Quiz 2027. Results will be announced by the host after evaluation.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl bg-[#FFF7ED] p-5">
                      <p className="text-sm leading-relaxed text-[#1E1B4B]/80">
                        You will receive a <strong>unique set of 20 questions</strong> randomly drawn from the 100-question bank.
                        You will have <strong>15 minutes</strong>. Tab switches are recorded. Once you start, you cannot pause.
                      </p>
                      <button
                        onClick={startParticipantQuiz}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#F97316] px-6 py-3.5 text-sm font-bold text-white shadow hover:bg-[#ea6a0a] transition"
                      >
                        <BookOpen className="h-5 w-5" /> Start My 20-Question Quiz
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form
                  onSubmit={handleLogin}
                  className="mx-auto mt-8 max-w-md rounded-3xl border border-[#D97706]/40 bg-white p-6 shadow-lg sm:p-8"
                >
                  <h3 className="font-display flex items-center gap-2 text-2xl font-bold">
                    <LogIn className="h-6 w-6 text-[#F97316]" /> Participant Login
                  </h3>
                  <p className="mt-1 text-sm text-[#1E1B4B]/70">Enter the username and password from your Entry Pass.</p>
                  {loginError && (
                    <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" /> {loginError}
                    </p>
                  )}
                  <div className="mt-5 space-y-4">
                    <div>
                      <label className={labelCls} htmlFor="loginUser">Username</label>
                      <input id="loginUser" className={inputCls} placeholder="Your username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} autoComplete="username" />
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="loginPass">Password</label>
                      <div className="relative">
                        <input
                          id="loginPass"
                          type={showPass ? "text" : "password"}
                          className={`${inputCls} pr-11`}
                          placeholder="Your password"
                          value={login.password}
                          onChange={(e) => setLogin({ ...login, password: e.target.value })}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1E1B4B]/50 hover:text-[#1E1B4B]"
                          aria-label="Toggle password visibility"
                        >
                          {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#1E1B4B] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#2a2670] transition"
                  >
                    <LogIn className="h-5 w-5" /> Login & Continue
                  </button>
                  <div className="mt-5 rounded-xl bg-[#FFF7ED] p-4 text-xs leading-relaxed text-[#1E1B4B]/75">
                    <p className="flex items-center gap-1.5 font-bold text-[#1E1B4B]">
                      <GraduationCap className="h-4 w-4 text-[#F97316]" /> Demo accounts (for testing)
                    </p>
                    <p className="mt-1 font-mono">aarav27 / india2027</p>
                    <p className="font-mono">priya27 / know2027</p>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-[#1E1B4B] text-white">
        <TricolorRibbon />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <LogoLockup size="sm" tone="dark" />
            <p className="max-w-md text-sm text-white/70">
              An open national-level online general knowledge competition hosted by{" "}
              <strong className="text-white">Abhinav Mishra</strong>.
            </p>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-white/50">
              <MapPin className="h-3.5 w-3.5" /> Explore · Learn · Celebrate <MapPin className="h-3.5 w-3.5" />
            </p>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/50 sm:flex-row">
            <p>© 2027 Know India Quiz · Hosted by Abhinav Mishra · All rights reserved.</p>
            {/* Discreet host-only trigger */}
            <button
              onClick={() => setShowHostModal(true)}
              className="inline-flex items-center gap-1.5 text-white/40 transition hover:text-white/80"
              aria-label="Host access"
            >
              <Lock className="h-3.5 w-3.5" /> Host Access
            </button>
          </div>
        </div>
      </footer>

      {/* ── Host Login Modal ── */}
      {showHostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleHostLogin}
            className="animate-fade-up w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1E1B4B]">
                <Lock className="h-6 w-6 text-white" />
              </span>
              <button type="button" onClick={() => setShowHostModal(false)} className="rounded-full p-1.5 text-[#1E1B4B]/50 hover:bg-[#1E1B4B]/5" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold">Host Access</h3>
            <p className="mt-1 text-sm text-[#1E1B4B]/70">This area is restricted to the event host. Enter the host passcode to continue.</p>
            {hostError && (
              <p className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700">
                <AlertCircle className="h-4 w-4" /> {hostError}
              </p>
            )}
            <label className={labelCls} htmlFor="hostPass">Host Passcode</label>
            <input
              id="hostPass"
              type="password"
              autoFocus
              className={inputCls}
              placeholder="Enter passcode"
              value={hostPass}
              onChange={(e) => setHostPass(e.target.value)}
            />
            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1E1B4B] px-6 py-3 text-sm font-bold text-white hover:bg-[#2a2670] transition"
            >
              <ShieldCheck className="h-4 w-4" /> Unlock Host Dashboard
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
