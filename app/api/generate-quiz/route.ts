import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { segmentTitle, segmentText, reason } = await req.json();

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "Missing ANTHROPIC_API_KEY on the server." },
        { status: 500 }
      );
    }

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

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

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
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
