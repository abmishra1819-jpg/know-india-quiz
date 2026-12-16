"use client";

import { Printer, Download, CalendarDays, MapPin, User, KeyRound, BadgeCheck } from "lucide-react";
import type { Participant } from "@/lib/quiz-data";
import { QrPlaceholder, TricolorRibbon, Chakra } from "./decor";
import { KiQLogo } from "./logo";

export default function EntryPass({ participant }: { participant: Participant }) {
  const handlePrint = () => window.print();

  return (
    <div className="animate-fade-up">
      <div className="print-area overflow-hidden rounded-2xl border-2 border-[#D97706]/60 bg-white shadow-[0_20px_50px_rgba(30,27,75,0.15)]">
        <TricolorRibbon />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-2">
                <KiQLogo className="h-14 w-14" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#F97316]">
                Know India Quiz 2027
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold text-[#1E1B4B] sm:text-3xl">
                Participant Entry Pass
              </h3>
              <p className="mt-1 text-sm text-[#1E1B4B]/70">
                Preliminary Round · 20 Questions · 15 Minutes
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-[#15803D]/10 px-3 py-1.5 text-xs font-bold text-[#15803D]">
              <BadgeCheck className="h-4 w-4" /> Registration Confirmed
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row">
            <div className="flex-1 space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#D97706]" />
                <span className="font-semibold text-[#1E1B4B]">{participant.fullName}</span>
              </div>
              <div className="flex items-center gap-2 text-[#1E1B4B]/80">
                <MapPin className="h-4 w-4 shrink-0 text-[#D97706]" />
                <span>
                  {participant.school} · {participant.classCategory}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#1E1B4B]/80">
                <MapPin className="h-4 w-4 shrink-0 text-[#D97706]" />
                <span>
                  {participant.city}, {participant.state}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#1E1B4B]/80">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#D97706]" />
                <span>Quiz opens: <strong>January 3, 2027 · 00:00 IST</strong></span>
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-[#D97706]/50 bg-[#FFF7ED] p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E1B4B]">
                  <KeyRound className="h-4 w-4 text-[#F97316]" /> Keep your login credentials safe
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-[#1E1B4B]/60">Registration ID</dt>
                  <dd className="font-mono font-bold text-[#1E1B4B]">{participant.regId}</dd>
                  <dt className="text-[#1E1B4B]/60">Username</dt>
                  <dd className="font-mono font-bold text-[#1E1B4B]">{participant.username}</dd>
                  <dt className="text-[#1E1B4B]/60">Password</dt>
                  <dd className="font-mono font-bold text-[#1E1B4B]">{participant.password}</dd>
                </dl>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="rounded-xl border-2 border-[#1E1B4B]/10 bg-white p-2">
                <QrPlaceholder seed={participant.regId + participant.username} className="h-28 w-28" />
              </div>
              <p className="font-mono text-xs font-bold tracking-widest text-[#1E1B4B]">{participant.regId}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#1E1B4B]/50">Scan at venue / verify online</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#D97706]/30 pt-4 text-xs text-[#1E1B4B]/60">
            <span className="flex items-center gap-1.5">
              <Chakra className="h-4 w-4 text-[#1E1B4B]" /> Hosted by Abhinav Mishra
            </span>
            <span>Explore · Learn · Celebrate</span>
          </div>
        </div>
      </div>

      <div className="no-print mt-4 flex flex-wrap gap-3">
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-full bg-[#1E1B4B] px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-[#2a2670] transition"
        >
          <Printer className="h-4 w-4" /> Print / Save as PDF
        </button>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#F97316] px-5 py-2.5 text-sm font-bold text-[#F97316] hover:bg-[#FFF7ED] transition"
        >
          <Download className="h-4 w-4" /> Download Pass
        </button>
      </div>
    </div>
  );
}
