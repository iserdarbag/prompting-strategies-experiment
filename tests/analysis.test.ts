import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mean, sampleSd, summarizeGains, toCsv, toObservations, type ParticipantRow } from '../src/lib/analysis.ts'
import type { Domain, Group, Phase } from '../src/lib/types.ts'

function assessment(domain: Domain, phase: Phase, correct: number) {
  const scores = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [`q${i + 1}_score`, i < correct ? 1 : 0]),
  )
  return { domain, phase, ...scores }
}

function participant(id: string, group: Group, assessments: ReturnType<typeof assessment>[]): ParticipantRow {
  return {
    id,
    created_at: '2025-11-20T10:00:00Z',
    assigned_group: group,
    assessments,
    education: [{ domain: 'sql', duration_sec: 300 }],
    surveys: [],
  }
}

test('gain is post minus pre', () => {
  const [row] = toObservations([
    participant('p1', 'G1', [assessment('sql', 'pre', 4), assessment('sql', 'post', 7)]),
  ])
  assert.deepEqual([row.pre, row.post, row.gain, row.durationSec], [4, 7, 3, 300])
})

test('participants with a missing test do not affect the averages', () => {
  const complete = participant('p1', 'G2', [assessment('sql', 'pre', 5), assessment('sql', 'post', 8)])
  const droppedOut = participant('p2', 'G2', [assessment('sql', 'pre', 6)])
  const noPreTest = participant('p3', 'G2', [assessment('sql', 'post', 9)])

  const summary = summarizeGains(toObservations([complete, droppedOut, noPreTest]))
  const g2Sql = summary.find((s) => s.group === 'G2' && s.domain === 'sql')
  assert.equal(g2Sql?.n, 1)
  assert.equal(g2Sql?.meanGain, 3)
})

test('empty groups have no average instead of zero', () => {
  const summary = summarizeGains([])
  assert.equal(summary.length, 6)
  assert.ok(summary.every((s) => s.n === 0 && s.meanGain === null && s.sdGain === null))
})

test('mean and sample standard deviation', () => {
  assert.equal(mean([2, 4, 6]), 4)
  assert.equal(sampleSd([2, 4, 6]), 2)
  assert.equal(sampleSd([5]), null)
})

test('CSV has one line per participant and domain', () => {
  const rows = toObservations([
    participant('p1', 'G3', [
      assessment('sql', 'pre', 1), assessment('sql', 'post', 2),
      assessment('ec', 'pre', 3), assessment('ec', 'post', 3),
    ]),
  ])
  assert.equal(
    toCsv(rows),
    'participant_id,group,domain,pre,post,gain,duration_sec\np1,G3,sql,1,2,1,300\np1,G3,ec,3,3,0,\n',
  )
})
