# Prompting strategies experiment

A web app that runs a controlled experiment: does the way an AI tutor is prompted change how much students learn from it? I designed and built it for my undergraduate final project at Boğaziçi University.

Each participant takes a pre-test, studies with an AI tutor for 2 to 7 minutes, and takes a post-test. They do this twice, first for SQL and then for effective communication, and finish with a survey on cognitive load and the tutor. The participants are Turkish-speaking students, so the interface, the tests and the tutor prompts are in Turkish.

![Pre-test screen](docs/pretest.png)

## Design

| Group | Tutor's teaching method |
| --- | --- |
| G1 | Step by step: explains the concept, then walks through a worked example |
| G2 | Socratic: asks one question at a time and explains after two rounds |
| G3 | Control: answers the question directly, no teaching method in the prompt |

It is a mixed design. Tutoring style varies between participants; pre/post and the two subjects vary within them. Both subjects have ten multiple-choice questions per test, and the main outcome is the gain in score. The post-test uses new questions on the same topics.

Participants are assigned to the groups in turn by a Postgres sequence, so the groups stay the same size even when a whole class signs up at once.

## How it works

```mermaid
flowchart LR
  B[Browser] -->|answers, survey| A[Server actions]
  B -->|question| C["/api/chat"]
  C -->|group lookup| D[(Supabase Postgres)]
  C -->|prompt for that group| G[Gemini]
  A --> D
  D --> M["/admin and CSV export"]
```

- `src/lib/tutor-prompt.ts` and `education-prompts.ts` hold the treatment: the exact text each group's tutor receives.
- `src/lib/instruments/` holds the tests. The answer key can only be imported on the server.
- `src/lib/analysis.ts` turns database rows into pre/post pairs, group means and a long-format CSV.
- `supabase/schema.sql` creates the tables and the assignment function.

Next.js 16, TypeScript, Supabase, Zod, Tailwind.

## What I changed after the first version

This repository is a cleaned-up version of the app. Reviewing the original turned up mistakes that I would now look for first in any study app:

- The browser had a key that could read every table, and the admin page had no login. Now row level security blocks the public key, only the server talks to the database, and `/admin` needs a password.
- When Gemini hit its rate limit, the app sent a canned answer meant for the control group, whatever group the participant was in, and did not record it. Now one fixed model answers everyone, a failed call is shown as an error, and the model name is saved with each message.
- A participant who dropped out was counted as scoring 0 on the missing test. Averages now use complete pre/post pairs only.
- Failed saves were ignored, so answers could be lost without anyone noticing. The page now stays open and asks the participant to try again.
- The app told participants that their data was anonymous, although it stored their e-mail address. The text now says what is stored and why, and the CSV export leaves the address out.

## Limitations

I left the test questions and the tutor prompts as they were, because changing them would make this a different experiment. A second round should fix these:

- Everyone studies SQL first, so subject and order cannot be separated.
- Groups are assigned in a fixed rotation. Blocked randomisation would be harder to predict.
- G1's prompt contradicts itself: the system hint asks for a check question after each step, the teaching method forbids them.
- One SQL post-test question (number 7) lists the same wrong option twice.
- I can't show that the pre-test and post-test are equally difficult, so gains are safer to compare between groups than to read on their own.

The repository has no participant data and no results.

## Run it

You need Node 22.18 or later, a Supabase project and a Gemini API key.

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

Run `supabase/schema.sql` once in the Supabase SQL editor before the first start.

```bash
npm test            # scoring, prompts per group, analysis, admin access
npm run lint
npm run typecheck
npm run build
```
