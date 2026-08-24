# Struggle Detector — TAI Labs Prototype

A working prototype of an adaptive learning tool: it watches for signs a
learner is stuck (repeated replays of a lesson segment, or the same quiz
question answered wrong twice) and automatically generates a short,
targeted mini-quiz on exactly that concept using the Claude API, instead
of a generic "retake the whole module."

## What works right now

- One sample lesson (text-based, standing in for a video transcript)
- A fixed knowledge-check quiz
- Replay tracking (a "Replay this section" button)
- Wrong-answer tracking per question
- When either threshold is hit (3+ replays, or 2+ wrong attempts on the
  same question), it calls /api/generate-quiz, which sends the lesson
  content to Claude and gets back two new targeted questions, shown
  inline immediately

## What was cut for time

- Multiple lessons / a real course structure
- Persistent user accounts and real video playback tracking
- The manager-facing side (surfacing this signal to a manager, i.e. the
  "Manager Pulse" companion idea)

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Claude API (@anthropic-ai/sdk) for quiz generation
- Deployed on Vercel

## Running locally

    npm install
    cp .env.example .env.local   (then add your ANTHROPIC_API_KEY)
    npm run dev

## Deploying (Vercel)

1. Push this repo to GitHub.
2. Go to vercel.com, "Add New Project", import the repo.
3. In Project Settings, Environment Variables, add:
   ANTHROPIC_API_KEY = your key
4. Deploy. Vercel gives you a public URL automatically.
