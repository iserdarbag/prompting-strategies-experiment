import { DOMAINS, GROUPS, type Domain, type Group, type Phase } from './types.ts'

export interface AssessmentRow {
  phase: Phase
  domain: Domain
  [column: `q${number}_score`]: number | null
}

export interface ParticipantRow {
  id: string
  created_at: string
  assigned_group: Group
  assessments: AssessmentRow[]
  education: { domain: Domain; duration_sec: number | null }[]
  surveys: { phase: Phase }[]
}

/** One participant's result in one domain. Scores run from 0 to 10. */
export interface Observation {
  participantId: string
  group: Group
  domain: Domain
  pre: number
  post: number
  gain: number
  durationSec: number | null
}

export interface GainSummary {
  group: Group
  domain: Domain
  n: number
  meanPre: number | null
  meanPost: number | null
  meanGain: number | null
  sdGain: number | null
}

export function totalScore(row: AssessmentRow): number {
  let total = 0
  for (let i = 1; i <= 10; i++) total += row[`q${i}_score`] ?? 0
  return total
}

/**
 * Keeps only complete pre/post pairs. Treating a missing test as 0 would turn
 * every drop-out into a large negative gain and every missing pre-test into a
 * large positive one.
 */
export function toObservations(participants: ParticipantRow[]): Observation[] {
  return participants.flatMap((p) =>
    DOMAINS.flatMap((domain) => {
      const pre = p.assessments.find((a) => a.phase === 'pre' && a.domain === domain)
      const post = p.assessments.find((a) => a.phase === 'post' && a.domain === domain)
      if (!pre || !post) return []
      const preScore = totalScore(pre)
      const postScore = totalScore(post)
      return [{
        participantId: p.id,
        group: p.assigned_group,
        domain,
        pre: preScore,
        post: postScore,
        gain: postScore - preScore,
        durationSec: p.education.find((e) => e.domain === domain)?.duration_sec ?? null,
      }]
    }),
  )
}

export function mean(values: number[]): number | null {
  return values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null
}

/** Sample standard deviation (n - 1). */
export function sampleSd(values: number[]): number | null {
  const m = mean(values)
  if (m === null || values.length < 2) return null
  return Math.sqrt(values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (values.length - 1))
}

export function summarizeGains(observations: Observation[]): GainSummary[] {
  return GROUPS.flatMap((group) =>
    DOMAINS.map((domain) => {
      const rows = observations.filter((o) => o.group === group && o.domain === domain)
      const gains = rows.map((o) => o.gain)
      return {
        group,
        domain,
        n: rows.length,
        meanPre: mean(rows.map((o) => o.pre)),
        meanPost: mean(rows.map((o) => o.post)),
        meanGain: mean(gains),
        sdGain: sampleSd(gains),
      }
    }),
  )
}

/** Finished both tests, both tutoring sessions and the survey. */
export function isComplete(p: ParticipantRow): boolean {
  return p.assessments.length === 4 && p.education.length === 2 && p.surveys.length === 1
}

/** Long format, one line per participant and domain, ready for R, SPSS or pandas. No e-mail addresses. */
export function toCsv(observations: Observation[]): string {
  const header = 'participant_id,group,domain,pre,post,gain,duration_sec'
  const lines = observations.map((o) =>
    [o.participantId, o.group, o.domain, o.pre, o.post, o.gain, o.durationSec ?? ''].join(','),
  )
  return [header, ...lines].join('\n') + '\n'
}
