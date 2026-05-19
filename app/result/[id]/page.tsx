"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type Verdict = "worth_it" | "maybe" | "skip";

interface Result {
  verdict: Verdict;
  brand: string | null;
  price: string | null;
  take: string;
  scores: {
    versatility: number;
    closetFit: number;
    value: number;
  };
}

const verdictConfig = {
  worth_it: {
    label: "Worth it",
    pill: "bg-green-50 dark:bg-green-950/60 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/50",
    dot: "bg-green-500",
  },
  maybe: {
    label: "Maybe",
    pill: "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50",
    dot: "bg-amber-500",
  },
  skip: {
    label: "Skip it",
    pill: "bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/50",
    dot: "bg-red-500",
  },
};

function ScoreRow({ label, score }: { label: string; score: number }) {
  const pct = Math.round((score / 10) * 100);
  return (
    <div className="flex items-center gap-4">
      <span className="w-24 shrink-0 text-[13px] text-[#6b6b6b] dark:text-[#a0a0a0]">{label}</span>
      <div className="flex-1 h-1 rounded-full bg-[#F0F0F0] dark:bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#1a1a1a] dark:bg-white/70 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 text-right text-[13px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5]">
        {score}
      </span>
    </div>
  );
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [result, setResult] = useState<Result | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(`fitcheck-${id}`);
    if (!raw) {
      setNotFound(true);
      return;
    }
    try {
      setResult(JSON.parse(raw));
    } catch {
      setNotFound(true);
    }
  }, [id]);

  if (notFound) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20">
        <div className="w-full max-w-[520px] flex flex-col gap-6 text-center">
          <p className="text-[15px] text-[#6b6b6b] dark:text-[#a0a0a0]">
            This result has expired or doesn&apos;t exist.
          </p>
          <button
            onClick={() => router.push("/")}
            className="text-[13px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5] underline underline-offset-2"
          >
            Start a new check
          </button>
        </div>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4">
          <div className="size-8 rounded-full border-2 border-[#1a1a1a] dark:border-white/40 border-t-transparent animate-spin" />
          <p className="text-[14px] text-[#6b6b6b] dark:text-[#a0a0a0]">Loading verdict…</p>
        </div>
      </main>
    );
  }

  const vc = verdictConfig[result.verdict];

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20">
      <div className="w-full max-w-[520px] flex flex-col gap-8">
        {/* Back */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1.5 text-[13px] text-[#6b6b6b] dark:text-[#a0a0a0] hover:text-[#1a1a1a] dark:hover:text-[#e5e5e5] transition-colors w-fit"
        >
          <ArrowLeft className="size-3.5" />
          New check
        </button>

        {/* Verdict card */}
        <div className="rounded-xl border border-[#e5e5e5] dark:border-white/10 bg-[#FAFAFA] dark:bg-white/4 overflow-hidden">
          {/* Header */}
          <div className="px-5 pt-5 pb-4 flex items-start justify-between gap-4 border-b border-[#e5e5e5] dark:border-white/10">
            <div className="flex flex-col gap-1.5">
              {result.brand && (
                <p className="text-[13px] text-[#6b6b6b] dark:text-[#a0a0a0]">{result.brand}</p>
              )}
              {result.price && (
                <p className="text-[22px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5] leading-none">
                  {result.price}
                </p>
              )}
              {!result.brand && !result.price && (
                <p className="text-[14px] text-[#6b6b6b] dark:text-[#a0a0a0]">Item analysis</p>
              )}
            </div>

            {/* Verdict pill */}
            <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium shrink-0 ${vc.pill}`}>
              <span className={`size-1.5 rounded-full ${vc.dot}`} />
              {vc.label}
            </span>
          </div>

          {/* Stylist take */}
          <div className="px-5 py-4 border-b border-[#e5e5e5] dark:border-white/10">
            <p className="text-[14px] leading-relaxed text-[#1a1a1a] dark:text-[#d4d4d4]">
              {result.take}
            </p>
          </div>

          {/* Scores */}
          <div className="px-5 py-4 flex flex-col gap-3.5">
            <p className="text-[13px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5]">Scores</p>
            <ScoreRow label="Versatility" score={result.scores.versatility} />
            <ScoreRow label="Closet fit" score={result.scores.closetFit} />
            <ScoreRow label="Value" score={result.scores.value} />
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push("/")}
          className="text-center text-[13px] text-[#6b6b6b] dark:text-[#a0a0a0] hover:text-[#1a1a1a] dark:hover:text-[#e5e5e5] transition-colors"
        >
          Check another item →
        </button>
      </div>
    </main>
  );
}
