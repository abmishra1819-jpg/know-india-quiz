"use client";

import { useMemo, useState } from "react";
import {
  Database, Users, Trophy, PlayCircle, Search, Plus, Pencil, Trash2,
  Download, Upload, RotateCcw, ChevronDown, ChevronUp, CheckCircle2,
  XCircle, Clock, Eye, CalendarClock, LogOut, ShieldCheck, FileJson,
} from "lucide-react";
import {
  CATEGORIES, DEFAULT_QUESTIONS, downloadCSV, formatTime,
  type QuizQuestion, type Participant, type Attempt, type Category,
} from "@/lib/quiz-data";

type Tab = "questions" | "participants" | "records" | "preview";
type PhaseOverride = "real" | "before" | "after";

interface Props {
  questions: QuizQuestion[];
  participants: Participant[];
  attempts: Attempt[];
  phaseOverride: PhaseOverride;
  onPhaseChange: (p: PhaseOverride) => void;
  onAddQuestion: (q: QuizQuestion) => void;
  onUpdateQuestion: (q: QuizQuestion) => void;
  onDeleteQuestion: (id: string) => void;
  onImportQuestions: (qs: QuizQuestion[]) => void;
  onResetQuestions: () => void;
  onDeleteParticipant: (id: string) => void;
  onResetAll: () => void;
  onTakeQuizPreview: () => void;
  onExitHost: () => void;
  lastPreviewResult: Attempt | null;
}

const inputCls =
  "w-full rounded-lg border border-[#1E1B4B]/20 bg-white px-3 py-2 text-sm text-[#1E1B4B] placeholder:text-[#1E1B4B]/40 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30";

export default function HostDashboard(props: Props) {
  const {
    questions, participants, attempts, phaseOverride, onPhaseChange,
    onAddQuestion, onUpdateQuestion, onDeleteQuestion, onImportQuestions,
    onResetQuestions, onDeleteParticipant, onResetAll, onTakeQuizPreview,
    onExitHost, lastPreviewResult,
  } = props;

  const [tab, setTab] = useState<Tab>("questions");
  const [qSearch, setQSearch] = useState("");
  const [qCat, setQCat] = useState<string>("All");
  const [pSearch, setPSearch] = useState("");
  const [editing, setEditing] = useState<QuizQuestion | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ question: "", category: "History" as Category, options: ["", "", "", ""], correctIndex: 0 });
  const [importText, setImportText] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchCat = qCat === "All" || q.category === qCat;
      const matchSearch =
        qSearch.trim() === "" ||
        q.question.toLowerCase().includes(qSearch.toLowerCase()) ||
        q.options.some((o) => o.toLowerCase().includes(qSearch.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [questions, qSearch, qCat]);

  const filteredParticipants = useMemo(() => {
    const s = pSearch.trim().toLowerCase();
    if (!s) return participants;
    return participants.filter((p) =>
      [p.fullName, p.regId, p.username, p.school, p.city, p.state, p.classCategory, p.email]
        .join(" ")
        .toLowerCase()
        .includes(s)
    );
  }, [participants, pSearch]);

  const ranked = useMemo(
    () =>
      [...attempts].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.timeTakenSec - b.timeTakenSec;
      }),
    [attempts]
  );

  const stats = useMemo(() => {
    const completed = participants.filter((p) => p.status === "Completed").length;
    const avg = attempts.length ? (attempts.reduce((s, a) => s + a.score, 0) / attempts.length).toFixed(1) : "—";
    return { total: participants.length, completed, avg, attempts: attempts.length };
  }, [participants, attempts]);

  const openAdd = () => {
    setEditing(null);
    setForm({ question: "", category: "History", options: ["", "", "", ""], correctIndex: 0 });
    setShowAdd(true);
  };

  const openEdit = (q: QuizQuestion) => {
    setEditing(q);
    setForm({ question: q.question, category: q.category, options: [...q.options], correctIndex: q.correctIndex });
    setShowAdd(true);
  };

  const saveForm = () => {
    if (!form.question.trim() || form.options.some((o) => !o.trim())) return;
    const payload: QuizQuestion = {
      id: editing ? editing.id : `q-custom-${Date.now()}`,
      category: form.category,
      question: form.question.trim(),
      options: form.options.map((o) => o.trim()),
      correctIndex: form.correctIndex,
    };
    if (editing) onUpdateQuestion(payload);
    else onAddQuestion(payload);
    setShowAdd(false);
    setEditing(null);
  };

  const handleImport = () => {
    setImportMsg(null);
    const text = importText.trim();
    if (!text) return;
    try {
      let parsed: QuizQuestion[] = [];
      if (text.startsWith("[")) {
        const arr = JSON.parse(text);
        parsed = arr.map((item: any, i: number) => ({
          id: item.id || `q-import-${Date.now()}-${i}`,
          category: (CATEGORIES.includes(item.category) ? item.category : "History") as Category,
          question: String(item.question || ""),
          options: Array.isArray(item.options) ? item.options.map(String) : [],
          correctIndex: Number(item.correctIndex ?? item.correct ?? 0),
        }));
      } else {
        // CSV: question,optionA,optionB,optionC,optionD,correctIndex,category
        const lines = text.split("\n").filter((l) => l.trim());
        const start = lines[0].toLowerCase().includes("question") ? 1 : 0;
        parsed = lines.slice(start).map((line, i) => {
          const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
          return {
            id: `q-import-${Date.now()}-${i}`,
            category: (CATEGORIES.includes(cols[6] as Category) ? cols[6] : "History") as Category,
            question: cols[0] || "",
            options: [cols[1] || "", cols[2] || "", cols[3] || "", cols[4] || ""],
            correctIndex: Number(cols[5] ?? 0),
          };
        });
      }
      const valid = parsed.filter((q) => q.question && q.options.length === 4 && q.options.every(Boolean));
      if (!valid.length) {
        setImportMsg("No valid questions found. Check the format and try again.");
        return;
      }
      onImportQuestions(valid);
      setImportMsg(`Imported ${valid.length} question(s) successfully.`);
      setImportText("");
    } catch {
      setImportMsg("Import failed — invalid JSON/CSV. Please check the format.");
    }
  };

  const exportParticipants = () => {
    downloadCSV("kiq27-participants.csv", [
      ["Registration ID", "Full Name", "Username", "School", "Class", "City", "State", "Email", "Phone", "Status", "Registered At"],
      ...participants.map((p) => [
        p.regId, p.fullName, p.username, p.school, p.classCategory, p.city, p.state, p.email, p.phone, p.status, p.createdAt,
      ]),
    ]);
  };

  const exportRecords = () => {
    const rows: string[][] = [
      ["Rank", "Registration ID", "Participant", "Username", "Score", "Out Of", "Time Taken (sec)", "Tab Switch Warnings", "Auto Submitted", "Submitted At", "Q#", "Question", "Category", "Selected Answer", "Correct Answer", "Result"],
    ];
    ranked.forEach((a, idx) => {
      a.answers.forEach((ans, qi) => {
        rows.push([
          String(idx + 1), a.regId, a.participantName, a.username, String(a.score), String(a.total),
          String(a.timeTakenSec), String(a.tabSwitchWarnings), a.autoSubmitted ? "Yes" : "No", a.submittedAt,
          String(qi + 1), ans.question, ans.category,
          ans.selectedIndex === null ? "(Unanswered)" : ans.options[ans.selectedIndex] || "",
          ans.options[ans.correctIndex] || "",
          ans.selectedIndex === ans.correctIndex ? "Correct" : "Wrong",
        ]);
      });
    });
    downloadCSV("kiq27-answer-records.csv", rows);
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "questions", label: "Question Bank", icon: <Database className="h-4 w-4" /> },
    { key: "participants", label: "Participants", icon: <Users className="h-4 w-4" /> },
    { key: "records", label: "Answer Records & Leaderboard", icon: <Trophy className="h-4 w-4" /> },
    { key: "preview", label: "Quiz Preview", icon: <PlayCircle className="h-4 w-4" /> },
  ];

  return (
    <section id="host-dashboard" className="animate-fade-up mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <div className="overflow-hidden rounded-3xl border-2 border-[#1E1B4B] bg-white shadow-[0_24px_60px_rgba(30,27,75,0.18)]">
        {/* Dashboard header */}
        <div className="bg-[#1E1B4B] px-5 py-5 text-white sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F97316]">
                <ShieldCheck className="h-6 w-6 text-white" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold sm:text-2xl">Host Dashboard</h2>
                <p className="text-xs text-white/70">Private · Host-only · Scores & records are never visible to participants</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {/* Phase preview switch — HOST ONLY */}
              <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2">
                <CalendarClock className="h-4 w-4 text-[#FDBA74]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white/80">Simulate Date</span>
                <div className="flex rounded-full bg-white/15 p-0.5 text-xs font-bold">
                  {(["real", "before", "after"] as PhaseOverride[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => onPhaseChange(p)}
                      className={`rounded-full px-3 py-1 capitalize transition ${
                        phaseOverride === p ? "bg-[#F97316] text-white" : "text-white/70 hover:text-white"
                      }`}
                    >
                      {p === "real" ? "Real Date" : p === "before" ? "Before Jan 3" : "On/After Jan 3"}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={onExitHost}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition"
              >
                <LogOut className="h-4 w-4" /> Exit Host Mode
              </button>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Registered", value: stats.total },
              { label: "Quiz Completed", value: stats.completed },
              { label: "Attempts Recorded", value: stats.attempts },
              { label: "Average Score", value: stats.avg },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white/10 px-4 py-3">
                <p className="font-display text-2xl font-bold text-white">{s.value}</p>
                <p className="text-[11px] uppercase tracking-wider text-white/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-[#D97706]/30 bg-[#FFF7ED] px-3 pt-3 sm:px-5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex shrink-0 items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition ${
                tab === t.key
                  ? "bg-white text-[#1E1B4B] shadow-[0_-2px_0_0_#F97316]"
                  : "text-[#1E1B4B]/60 hover:text-[#1E1B4B]"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6">
          {/* ── TAB 1: Question Bank ── */}
          {tab === "questions" && (
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                  <input
                    value={qSearch}
                    onChange={(e) => setQSearch(e.target.value)}
                    placeholder="Search questions or options…"
                    className={`${inputCls} pl-9`}
                  />
                </div>
                <select value={qCat} onChange={(e) => setQCat(e.target.value)} className={`${inputCls} w-auto`}>
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <button
                  onClick={openAdd}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-4 py-2 text-sm font-bold text-white hover:bg-[#ea6a0a] transition"
                >
                  <Plus className="h-4 w-4" /> Add Question
                </button>
                <button
                  onClick={onResetQuestions}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E1B4B]/20 px-4 py-2 text-sm font-bold text-[#1E1B4B] hover:border-[#1E1B4B] transition"
                >
                  <RotateCcw className="h-4 w-4" /> Restore 100
                </button>
              </div>

              <p className="mt-3 text-sm text-[#1E1B4B]/70">
                Showing <strong>{filteredQuestions.length}</strong> of <strong>{questions.length}</strong> questions in the pool.
              </p>

              {showAdd && (
                <div className="mt-4 rounded-2xl border-2 border-[#F97316]/50 bg-[#FFF7ED] p-4 sm:p-5">
                  <h4 className="font-display text-lg font-bold text-[#1E1B4B]">{editing ? "Edit Question" : "Add New Question"}</h4>
                  <div className="mt-3 grid gap-3">
                    <textarea
                      value={form.question}
                      onChange={(e) => setForm({ ...form, question: e.target.value })}
                      placeholder="Question text…"
                      rows={2}
                      className={inputCls}
                    />
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className={inputCls}>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {form.options.map((opt, i) => (
                        <label key={i} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correct"
                            checked={form.correctIndex === i}
                            onChange={() => setForm({ ...form, correctIndex: i })}
                            className="h-4 w-4 accent-[#15803D]"
                          />
                          <input
                            value={opt}
                            onChange={(e) => {
                              const next = [...form.options];
                              next[i] = e.target.value;
                              setForm({ ...form, options: next });
                            }}
                            placeholder={`Option ${String.fromCharCode(65 + i)}`}
                            className={inputCls}
                          />
                        </label>
                      ))}
                    </div>
                    <p className="text-xs text-[#1E1B4B]/60">Select the radio button next to the correct option.</p>
                    <div className="flex gap-3">
                      <button
                        onClick={saveForm}
                        disabled={!form.question.trim() || form.options.some((o) => !o.trim())}
                        className="rounded-full bg-[#15803D] px-5 py-2 text-sm font-bold text-white disabled:opacity-40 hover:bg-[#166534] transition"
                      >
                        {editing ? "Save Changes" : "Add to Bank"}
                      </button>
                      <button
                        onClick={() => { setShowAdd(false); setEditing(null); }}
                        className="rounded-full border-2 border-[#1E1B4B]/20 px-5 py-2 text-sm font-bold text-[#1E1B4B] hover:border-[#1E1B4B] transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="scroll-thin mt-4 max-h-[480px] overflow-auto rounded-xl border border-[#1E1B4B]/10">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="sticky top-0 bg-[#1E1B4B] text-white">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Question</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Correct Answer</th>
                      <th className="px-3 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQuestions.map((q, i) => (
                      <tr key={q.id} className="border-t border-[#1E1B4B]/5 odd:bg-white even:bg-[#FFFDF9] hover:bg-[#FFF7ED]">
                        <td className="px-3 py-2.5 font-mono text-xs text-[#1E1B4B]/50">{i + 1}</td>
                        <td className="max-w-[340px] px-3 py-2.5 font-medium text-[#1E1B4B]">
                          {q.question}
                          <span className="mt-1 block text-xs font-normal text-[#1E1B4B]/50">
                            {q.options.map((o, oi) => `${String.fromCharCode(65 + oi)}. ${o}`).join(" · ")}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="rounded-full bg-[#1E1B4B]/5 px-2.5 py-1 text-xs font-bold text-[#1E1B4B]">{q.category}</span>
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#15803D]">{q.options[q.correctIndex]}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => openEdit(q)} className="rounded-lg p-2 text-[#1E1B4B]/60 hover:bg-[#1E1B4B]/5 hover:text-[#1E1B4B]" title="Edit">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button onClick={() => onDeleteQuestion(q.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Delete">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredQuestions.length === 0 && (
                      <tr><td colSpan={5} className="px-3 py-8 text-center text-[#1E1B4B]/50">No questions match your filter.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bulk import */}
              <div className="mt-5 rounded-2xl border border-dashed border-[#D97706]/50 bg-[#FFFDF9] p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#1E1B4B]">
                  <Upload className="h-4 w-4 text-[#F97316]" /> Bulk Import (JSON or CSV)
                </h4>
                <p className="mt-1 text-xs text-[#1E1B4B]/60">
                  JSON: array of {"{question, options[4], correctIndex, category}"}. CSV columns: question, optionA, optionB, optionC, optionD, correctIndex, category.
                </p>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={4}
                  placeholder={'[{"question":"…","options":["A","B","C","D"],"correctIndex":0,"category":"History"}]'}
                  className={`${inputCls} mt-2 font-mono text-xs`}
                />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button onClick={handleImport} className="inline-flex items-center gap-1.5 rounded-full bg-[#1E1B4B] px-4 py-2 text-sm font-bold text-white hover:bg-[#2a2670] transition">
                    <FileJson className="h-4 w-4" /> Import Questions
                  </button>
                  {importMsg && <p className="text-sm font-semibold text-[#15803D]">{importMsg}</p>}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: Participants ── */}
          {tab === "participants" && (
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B4B]/40" />
                  <input
                    value={pSearch}
                    onChange={(e) => setPSearch(e.target.value)}
                    placeholder="Search by name, Reg ID, username, school, city…"
                    className={`${inputCls} pl-9`}
                  />
                </div>
                <button
                  onClick={exportParticipants}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 py-2 text-sm font-bold text-white hover:bg-[#166534] transition"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              </div>

              <div className="scroll-thin mt-4 max-h-[520px] overflow-auto rounded-xl border border-[#1E1B4B]/10">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="sticky top-0 bg-[#1E1B4B] text-white">
                    <tr>
                      <th className="px-3 py-2.5">Reg ID</th>
                      <th className="px-3 py-2.5">Full Name</th>
                      <th className="px-3 py-2.5">Username</th>
                      <th className="px-3 py-2.5">School / City</th>
                      <th className="px-3 py-2.5">Class</th>
                      <th className="px-3 py-2.5">Contact</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParticipants.map((p) => (
                      <tr key={p.id} className="border-t border-[#1E1B4B]/5 odd:bg-white even:bg-[#FFFDF9] hover:bg-[#FFF7ED]">
                        <td className="px-3 py-2.5 font-mono text-xs font-bold text-[#1E1B4B]">{p.regId}</td>
                        <td className="px-3 py-2.5 font-semibold text-[#1E1B4B]">{p.fullName}</td>
                        <td className="px-3 py-2.5 font-mono text-xs text-[#1E1B4B]/70">{p.username}</td>
                        <td className="px-3 py-2.5 text-[#1E1B4B]/80">
                          {p.school}
                          <span className="block text-xs text-[#1E1B4B]/50">{p.city}, {p.state}</span>
                        </td>
                        <td className="px-3 py-2.5 text-[#1E1B4B]/80">{p.classCategory}</td>
                        <td className="px-3 py-2.5 text-xs text-[#1E1B4B]/70">
                          {p.email}
                          <span className="block">{p.phone}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                            p.status === "Completed" ? "bg-[#15803D]/10 text-[#15803D]" : "bg-amber-100 text-amber-800"
                          }`}>
                            {p.status === "Completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                            {p.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button onClick={() => onDeleteParticipant(p.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Remove participant">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredParticipants.length === 0 && (
                      <tr><td colSpan={8} className="px-3 py-8 text-center text-[#1E1B4B]/50">No participants found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TAB 3: Answer Records & Leaderboard ── */}
          {tab === "records" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#1E1B4B]/70">
                  <strong>{ranked.length}</strong> completed attempt(s), ranked by score (ties broken by faster time).
                </p>
                <button
                  onClick={exportRecords}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#15803D] px-4 py-2 text-sm font-bold text-white hover:bg-[#166534] transition"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              </div>

              {ranked.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-[#D97706]/50 bg-[#FFFDF9] px-6 py-12 text-center">
                  <Trophy className="mx-auto h-10 w-10 text-[#D97706]/50" />
                  <p className="mt-3 font-semibold text-[#1E1B4B]">No attempts recorded yet</p>
                  <p className="text-sm text-[#1E1B4B]/60">Completed quiz attempts will appear here for the host only.</p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {ranked.map((a, idx) => {
                    const open = expanded === a.id;
                    return (
                      <div key={a.id} className="overflow-hidden rounded-2xl border border-[#1E1B4B]/10 bg-white">
                        <button
                          onClick={() => setExpanded(open ? null : a.id)}
                          className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left hover:bg-[#FFF7ED] transition"
                        >
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold ${
                            idx === 0 ? "bg-[#D97706] text-white" : idx < 3 ? "bg-[#1E1B4B] text-white" : "bg-[#1E1B4B]/10 text-[#1E1B4B]"
                          }`}>
                            {idx + 1}
                          </span>
                          <span className="min-w-[160px] flex-1">
                            <span className="block font-bold text-[#1E1B4B]">{a.participantName}</span>
                            <span className="block font-mono text-xs text-[#1E1B4B]/60">{a.regId} · @{a.username}</span>
                          </span>
                          <span className="rounded-full bg-[#15803D]/10 px-3 py-1 text-sm font-bold text-[#15803D]">
                            {a.score}/{a.total}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E1B4B]/70">
                            <Clock className="h-3.5 w-3.5" /> {formatTime(a.timeTakenSec)}
                          </span>
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold ${a.tabSwitchWarnings > 0 ? "text-red-600" : "text-[#1E1B4B]/50"}`}>
                            <Eye className="h-3.5 w-3.5" /> {a.tabSwitchWarnings} warning(s)
                          </span>
                          {a.autoSubmitted && <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">AUTO-SUBMITTED</span>}
                          {a.isHostPreview && <span className="rounded-full bg-[#1E1B4B] px-2 py-0.5 text-[10px] font-bold text-white">HOST PREVIEW</span>}
                          {open ? <ChevronUp className="h-5 w-5 text-[#1E1B4B]/50" /> : <ChevronDown className="h-5 w-5 text-[#1E1B4B]/50" />}
                        </button>
                        {open && (
                          <div className="border-t border-[#1E1B4B]/10 bg-[#FFFDF9] px-4 py-4">
                            <p className="text-xs text-[#1E1B4B]/60">
                              Submitted: {new Date(a.submittedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
                            </p>
                            <div className="mt-3 space-y-2">
                              {a.answers.map((ans, qi) => {
                                const correct = ans.selectedIndex === ans.correctIndex;
                                return (
                                  <div key={qi} className={`rounded-xl border px-3 py-2.5 text-sm ${correct ? "border-[#15803D]/30 bg-[#15803D]/5" : "border-red-200 bg-red-50/60"}`}>
                                    <p className="flex items-start gap-2 font-medium text-[#1E1B4B]">
                                      {correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />}
                                      <span>
                                        <span className="font-mono text-xs text-[#1E1B4B]/50">Q{qi + 1} · {ans.category} · </span>
                                        {ans.question}
                                      </span>
                                    </p>
                                    <p className="mt-1 pl-6 text-xs">
                                      <span className={correct ? "text-[#15803D]" : "text-red-600"}>
                                        Selected: {ans.selectedIndex === null ? "(Unanswered)" : ans.options[ans.selectedIndex]}
                                      </span>
                                      <span className="text-[#1E1B4B]/50"> · Correct: </span>
                                      <span className="font-semibold text-[#15803D]">{ans.options[ans.correctIndex]}</span>
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── TAB 4: Quiz Preview ── */}
          {tab === "preview" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#D97706]/40 bg-[#FFF7ED] p-5">
                <h4 className="font-display text-lg font-bold text-[#1E1B4B]">Host Quiz Preview</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#1E1B4B]/75">
                  Launch the exact live 20-question experience (random draw from the {questions.length}-question bank,
                  15-minute timer, palette, tab-switch tracking) at any time — even before January 3, 2027.
                  Preview attempts are recorded in the host-only leaderboard and marked <strong>HOST PREVIEW</strong>.
                </p>
                <button
                  onClick={onTakeQuizPreview}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-bold text-white shadow hover:bg-[#ea6a0a] transition"
                >
                  <PlayCircle className="h-5 w-5" /> Take Quiz (Host Preview)
                </button>
                {lastPreviewResult && (
                  <div className="mt-4 rounded-xl bg-white p-4 text-sm">
                    <p className="font-bold text-[#1E1B4B]">Last preview result</p>
                    <p className="mt-1 text-[#1E1B4B]/75">
                      Score: <strong className="text-[#15803D]">{lastPreviewResult.score}/{lastPreviewResult.total}</strong> ·
                      Time: {formatTime(lastPreviewResult.timeTakenSec)} ·
                      Tab warnings: {lastPreviewResult.tabSwitchWarnings}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#1E1B4B]/15 bg-white p-5">
                <h4 className="font-display text-lg font-bold text-[#1E1B4B]">Phase Preview</h4>
                <p className="mt-2 text-sm leading-relaxed text-[#1E1B4B]/75">
                  Use the <strong>Simulate Date</strong> switch in the dashboard header to inspect the public site exactly as
                  visitors see it before vs. on/after January 3, 2027. The switch is available only here in Host Mode.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                  {(["real", "before", "after"] as PhaseOverride[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => onPhaseChange(p)}
                      className={`rounded-xl border-2 px-3 py-3 capitalize transition ${
                        phaseOverride === p
                          ? "border-[#F97316] bg-[#FFF7ED] text-[#1E1B4B]"
                          : "border-[#1E1B4B]/15 text-[#1E1B4B]/60 hover:border-[#1E1B4B]/40"
                      }`}
                    >
                      {p === "real" ? "Real Date" : p === "before" ? "Before Jan 3" : "On/After Jan 3"}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-[#1E1B4B]/60">
                  Current effective phase:{" "}
                  <strong className="text-[#1E1B4B]">
                    {phaseOverride === "before"
                      ? "Registration Phase (form visible, login hidden)"
                      : phaseOverride === "after"
                        ? "Live Quiz Phase (login visible, registration closed)"
                        : "Following the real calendar date"}
                  </strong>
                </p>
              </div>

              {/* Danger zone */}
              <div className="rounded-2xl border border-red-200 bg-red-50/50 p-5 lg:col-span-2">
                <h4 className="text-sm font-bold text-red-700">Danger Zone</h4>
                <p className="mt-1 text-sm text-red-700/80">
                  Reset all local data (participants, attempts, custom questions) back to the seeded demo state.
                </p>
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="mt-3 rounded-full border-2 border-red-400 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 transition"
                  >
                    Reset All Data
                  </button>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button
                      onClick={onResetAll}
                      className="rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 transition"
                    >
                      Yes, reset everything
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="rounded-full border-2 border-red-300 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-100 transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
