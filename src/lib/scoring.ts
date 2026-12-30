export type OptionId = 'a' | 'b' | 'c' | 'd'

/** Turns the selected options into the q1_answer/q1_score … q10_* columns. */
export function scoreAnswers(answers: readonly OptionId[], key: readonly OptionId[]) {
  if (answers.length !== key.length) {
    throw new Error(`Expected ${key.length} answers, got ${answers.length}`)
  }
  const columns: Record<string, string | number> = {}
  answers.forEach((answer, i) => {
    columns[`q${i + 1}_answer`] = answer
    columns[`q${i + 1}_score`] = answer === key[i] ? 1 : 0
  })
  return columns
}
