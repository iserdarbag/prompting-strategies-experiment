import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAdmin } from '../src/lib/admin-auth.ts'
import { EDUCATION_PROMPTS } from '../src/lib/education-prompts.ts'
import { ANSWER_KEY } from '../src/lib/instruments/answer-key.ts'
import { QUESTIONS } from '../src/lib/instruments/questions.ts'
import { scoreAnswers, type OptionId } from '../src/lib/scoring.ts'
import { buildTutorPrompt } from '../src/lib/tutor-prompt.ts'
import { DOMAINS, GROUPS, PHASES } from '../src/lib/types.ts'

test('every test has ten questions with four options and exactly one correct option', () => {
  for (const phase of PHASES) {
    for (const domain of DOMAINS) {
      assert.equal(QUESTIONS[phase][domain].length, 10)
      assert.equal(ANSWER_KEY[phase][domain].length, 10)
      QUESTIONS[phase][domain].forEach((q, i) => {
        assert.equal(q.options.length, 4)
        const correct = q.options['abcd'.indexOf(ANSWER_KEY[phase][domain][i])]
        assert.equal(q.options.filter((option) => option === correct).length, 1)
      })
    }
  }
})

test('answers are scored against the key', () => {
  const key: OptionId[] = ['a', 'b', 'c']
  assert.deepEqual(scoreAnswers(['a', 'b', 'd'], key), {
    q1_answer: 'a', q1_score: 1,
    q2_answer: 'b', q2_score: 1,
    q3_answer: 'd', q3_score: 0,
  })
  assert.throws(() => scoreAnswers(['a'], key))
})

test('each group gets its own tutor prompt and the control group gets no teaching method', () => {
  for (const domain of DOMAINS) {
    const prompts = GROUPS.map((g) => buildTutorPrompt(g, domain, [], 'Soru?'))
    assert.equal(new Set(prompts).size, 3)
    assert.ok(prompts[0].includes(EDUCATION_PROMPTS.G1[domain]))
    assert.ok(prompts[1].includes(EDUCATION_PROMPTS.G2[domain]))
    assert.ok(!prompts[2].includes('Öğretim metodun'))
  }
})

test('the tutor prompt contains the history before the new question', () => {
  const prompt = buildTutorPrompt('G3', 'sql', [{ role: 'user', content: 'JOIN nedir?' }], 'Örnek verir misin?')
  assert.ok(prompt.indexOf('Öğrenci: JOIN nedir?') < prompt.indexOf('Örnek verir misin?'))
  assert.ok(prompt.includes('Öğrenci: JOIN nedir?'))
})

test('admin access needs the configured password', () => {
  const header = (password: string) => `Basic ${Buffer.from(`admin:${password}`).toString('base64')}`
  assert.equal(isAdmin(header('a:b'), 'a:b'), true)
  assert.equal(isAdmin(header('wrong'), 'secret'), false)
  assert.equal(isAdmin(null, 'secret'), false)
  assert.equal(isAdmin(header(''), ''), false)
})
