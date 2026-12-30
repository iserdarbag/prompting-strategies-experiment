# Prompting strategies experiment

A web app that runs a controlled experiment: does the way an AI tutor is prompted change how much students learn from it? It was built for a final project in Management Information Systems at Boğaziçi University (January 2026). Three of us did the study; I built the app.

Each participant takes a pre-test, studies with an AI tutor for 2 to 7 minutes, and takes a post-test. They do this twice, first for SQL and then for effective communication, and finish with a survey on cognitive load and the tutor. The participants were Turkish-speaking students, so the interface, the tests and the tutor prompts are in Turkish.

![Pre-test screen](docs/pretest.png)

## Design

| Group | Tutor's teaching method |
| --- | --- |
| G1 | Step by step: explains the concept, then walks through a worked example |
| G2 | Socratic: asks one question at a time and explains after two rounds |
| G3 | Control: answers the question directly, no teaching method in the prompt |

It is a mixed design. Tutoring style varies between participants; pre/post and the two subjects vary within them. Both subjects have ten multiple-choice questions per test, and the main outcome is the gain in score. The post-test uses new questions on the same topics.

Participants are assigned to the groups in turn by a Postgres sequence, so the groups stay the same size even when a whole class signs up at once.

## Results

49 undergraduates took part, aged 22 to 25, all from the same department. Scores are group means out of 10.

| Group | n | SQL pre | SQL post | Gain | Communication pre | Communication post | Gain |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G1 Step by step | 16 | 5.38 | 6.94 | 1.56 | 7.00 | 8.94 | 1.94 |
| G2 Socratic | 17 | 6.88 | 6.88 | 0.00 | 6.94 | 8.71 | 1.76 |
| G3 Control | 16 | 5.88 | 6.81 | 0.94 | 7.31 | 9.06 | 1.75 |
| All | 49 | 6.06 | 6.88 | 0.82 | 7.08 | 8.90 | 1.82 |

We found no significant difference between the teaching methods. The closest was step by step against Socratic in SQL (p = 0.062, pairwise comparison after Kruskal-Wallis); every other pair had p > 0.27 in both subjects. Cognitive load and perceived benefit did not differ significantly either.

Scores did rise from pre-test to post-test in SQL (p = 0.021) and in communication (p < 0.001), and they rose more in communication (p = 0.011, all Wilcoxon signed-rank).

The SQL gap is weaker than it looks. The Socratic group started 1.5 points above the step-by-step group, and all three groups finished within 0.13 points of each other.

With 16 or 17 people per group, only a large effect would have shown up, so this does not prove that the methods work equally well. The study reports 17 p-values without a correction for multiple tests. One of them, a gender difference in communication gains (p = 0.04), could easily be chance.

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

This repository is a cleaned-up version of the app. The study ran on the original, before these fixes. Reviewing the original turned up mistakes that I would now look for first in any study app:

- The browser had a key that could read every table, and the admin page had no login. Now row level security blocks the public key, only the server talks to the database, and `/admin` needs a password.
- When Gemini hit its rate limit, the app sent a canned answer meant for the control group, whatever group the participant was in, and did not flag it. Some tutor replies in the study may therefore be canned ones. Now one fixed model answers everyone, a failed call is shown as an error, and the model name is saved with each message.
- A participant who dropped out was counted as scoring 0 on the missing test. Averages now use complete pre/post pairs only.
- Failed saves were ignored, so answers could be lost without anyone noticing. The page now stays open and asks the participant to try again.
- The app told participants that their data was anonymous, although it stored their e-mail address. The text now says what is stored and why, and the CSV export leaves the address out.

## Limitations

I left the test questions and the tutor prompts as they were, because changing them would make this a different experiment. A second round should fix these:

- Every group used an AI tutor. Without a group that studied some other way, the rise in scores can't be credited to the AI.
- Most participants stopped soon after the 2-minute minimum: 63% spent 3 minutes or less on SQL, and 92% on communication. That is little time for a teaching method to make a difference.
- Everyone studies SQL first, so subject and order cannot be separated.
- Groups are assigned in a fixed rotation. Blocked randomisation would be harder to predict.
- G1's prompt contradicts itself: the system hint asks for a check question after each step, the teaching method forbids them.
- One SQL post-test question (number 7) lists the same wrong option twice.
- I can't show that the pre-test and post-test are equally difficult, so gains are safer to compare between groups than to read on their own.

The repository has no participant-level data, only the group results above.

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
