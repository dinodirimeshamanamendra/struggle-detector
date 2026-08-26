import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { segmentTitle, segmentText, reason } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY on the server." },
        { status: 500 }
      );
    }

    const prompt = `You are generating a short, targeted remedial quiz for a learner on an AI-upskilling platform (TAI Labs style).

The learner is struggling with a specific concept, detected because: ${reason}

Here is the lesson content for the concept they're stuck on:
"""
${segmentTitle}
${segmentText}
"""

Generate exactly 2 short multiple-choice questions that test ONLY this specific concept (not the whole lesson). Each question should have 4 options, one correct answer, and a one-sentence explanation.

Respond with ONLY valid JSON in this exact shape, no markdown fences, no extra text:
{
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctIndex": 0,
      "explanation": "string"
    }
  ]
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      console.error("Gemini error:", data);
      return NextResponse.json(
        { error: "Failed to generate quiz.", detail: JSON.stringify(data) },
        { status: 500 }
      );
    }

    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err: any) {
    console.error("generate-quiz error:", err);
    return NextResponse.json(
      { error: "Failed to generate quiz.", detail: String(err?.message || err) },
      { status: 500 }
    );
  }
}
