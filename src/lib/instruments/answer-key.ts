import 'server-only'
import type { Domain, Phase } from '../types.ts'
import type { OptionId } from '../scoring.ts'

export const ANSWER_KEY: Record<Phase, Record<Domain, readonly OptionId[]>> = {
  pre: {
    sql: ['a', 'b', 'c', 'a', 'b', 'b', 'b', 'd', 'c', 'b'],
    ec: ['b', 'a', 'b', 'a', 'b', 'c', 'b', 'b', 'a', 'b'],
  },
  post: {
    sql: ['a', 'b', 'b', 'a', 'b', 'a', 'b', 'd', 'b', 'b'],
    ec: ['b', 'a', 'b', 'a', 'b', 'b', 'b', 'b', 'b', 'a'],
  },
}
