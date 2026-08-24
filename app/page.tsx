"use client";

import { useState } from "react";

type MiniQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

const LESSON = {
  title: "Prompting Basics: Giving Claude Context",
  text: `When you prompt an AI model, vague instructions produce vague answers. The single biggest lever you have is context: telling the model who it's writing for, what the output will be used for, and what "good" looks like.

Compare two prompts. "Write a product description" gives the model almost nothing to work with. "Write a 40-word product description for a wireless keyboard, aimed at remote workers, in a confident but not salesy tone" gives it a target it can actually hit.

Context beats cleverness. Most prompting mistakes aren't about phrasing or magic words — they're about missing context the model needed and had to guess at.`,
};

const QUIZ = [
  {
    id: "q1",
    question: "What is described as the biggest lever in prompting?",
    options: ["Using clever wording", "Giving context", "Writing longer prompts", "Using more exclamation marks"],
    correctIndex: 1,
  },
  {
    id: "q2",
    question: "Why does the vague prompt 'write a product description' perform worse?",
    options: [
      "It's too short",
      "It gives the model almost nothing to work with",
      "It doesn't use bullet points",
      "It's grammatically incorrect",
    ],
    correctIndex: 1,
  },
];

export default function Home() {
  const [replayCount, setReplayCount] = useState(0);
  const [wrongCounts, setWrongCounts] = useState<Record<string, number>>({});
  const [answered, setAnswered] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [miniQuiz, setMiniQuiz] = useState<MiniQuestion[] | null>(null);
  const [triggerReason, setTriggerReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const REPLAY_THRESHOLD = 3;
  const WRONG_THRESHOLD = 2;

  async function triggerStruggleDetector(reason: string) {
    if (loading || miniQuiz) return;
    setTriggerReason(reason);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segmentTitle: LESSON.title,
          segmentText: LESSON.text,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unknown error");
      setMiniQuiz(data.questions);
    } catch (e: any) {
      setError(e.message || "Something went wrong generating the quiz.");
    } finally {
      setLoading(false);
    }
  }

  function handleReplay() {
    const next = replayCount + 1;
    setReplayCount(next);
    if (next >= REPLAY_THRESHOLD) {
      triggerStruggleDetector(
        `learner replayed the "${LESSON.title}" section ${next} times`
      );
    }
  }

  function handleAnswer(qId: string, idx: number, correctIndex: number) {
    setAnswered((prev) => ({ ...prev, [qId]: idx }));
    if (idx !== correctIndex) {
      const next = (wrongCounts[qId] || 0) + 1;
      setWrongCounts((prev) => ({ ...prev, [qId]: next }));
      if (next >= WRONG_THRESHOLD) {
        triggerStruggleDetector(
          `learner answered question "${qId}" incorrectly ${next} times`
        );
      }
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <p className="text-xs tracking-widest text-orange-600 font-semibold mb-2">
          STRUGGLE DETECTOR — PROTOTYPE
        </p>
        <h1 className="text-3xl font-bold mb-1">{LESSON.title}</h1>
        <p className="text-neutral-500 mb-8 text-sm">
          A TAI Labs style lesson. Replay the section 3+ times, or get a
          question wrong twice, and watch what happens below.
        </p>

        {/* Simulated video section */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">
              Lesson segment
            </span>
            <button
              onClick={handleReplay}
              className="text-sm px-3 py-1.5 rounded-lg bg-neutral-900 text-white hover:bg-neutral-700 transition"
            >
              ↻ Replay this section
            </button>
          </div>
          <p className="whitespace-pre-line leading-relaxed text-neutral-700">
            {LESSON.text}
          </p>
          <p className="text-xs text-neutral-400 mt-4">
            Replays so far: {replayCount} / {REPLAY_THRESHOLD}
          </p>
        </div>

        {/* Standard fixed quiz */}
        <div className="bg-white border border-neutral-200 rounded-xl p-6 mb-8">
          <h2 className="font-semibold mb-4">Knowledge check</h2>
          {QUIZ.map((q) => (
            <div key={q.id} className="mb-6 last:mb-0">
              <p className="font-medium mb-2">{q.question}</p>
              <div className="grid gap-2">
                {q.options.map((opt, idx) => {
                  const isAnswered = answered[q.id] !== undefined;
                  const isSelected = answered[q.id] === idx;
                  const isCorrect = idx === q.correctIndex;
                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => handleAnswer(q.id, idx, q.correctIndex)}
                      className={`text-left px-4 py-2 rounded-lg border text-sm transition ${
                        isAnswered && isSelected && isCorrect
                          ? "border-green-500 bg-green-50"
                          : isAnswered && isSelected && !isCorrect
                          ? "border-red-400 bg-red-50"
                          : "border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {wrongCounts[q.id] > 0 && (
                <p className="text-xs text-red-500 mt-2">
                  Wrong attempts: {wrongCounts[q.id]} / {WRONG_THRESHOLD}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Struggle detector output */}
        {(loading || miniQuiz || error) && (
          <div className="border-2 border-orange-300 bg-orange-50 rounded-xl p-6">
            <p className="text-xs font-semibold text-orange-700 tracking-wide mb-2">
              ⚡ STRUGGLE DETECTED
            </p>
            {triggerReason && (
              <p className="text-sm text-orange-800 mb-4">
                Signal: {triggerReason}. Generating a targeted mini-quiz on
                just this concept…
              </p>
            )}
            {loading && (
              <p className="text-sm text-neutral-500">Calling Claude…</p>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {miniQuiz && (
              <div className="space-y-4 mt-2">
                {miniQuiz.map((q, i) => (
                  <div key={i} className="bg-white rounded-lg p-4 border border-orange-200">
                    <p className="font-medium mb-2">{q.question}</p>
                    <ul className="text-sm space-y-1 mb-2">
                      {q.options.map((opt, idx) => (
                        <li
                          key={idx}
                          className={
                            idx === q.correctIndex
                              ? "text-green-700 font-medium"
                              : "text-neutral-600"
                          }
                        >
                          {idx === q.correctIndex ? "✓ " : "• "}
                          {opt}
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-neutral-500 italic">
                      {q.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
