export const GROUPS = ['G1', 'G2', 'G3'] as const
export type Group = (typeof GROUPS)[number]

export const DOMAINS = ['sql', 'ec'] as const
export type Domain = (typeof DOMAINS)[number]

export const PHASES = ['pre', 'post'] as const
export type Phase = (typeof PHASES)[number]

export type Condition = 'guided_step' | 'guided_socratic' | 'unstructured'

/** Each participant keeps one tutoring style for both domains. */
export const GROUP_CONDITIONS: Record<Group, Condition> = {
  G1: 'guided_step',
  G2: 'guided_socratic',
  G3: 'unstructured',
}

export interface ChatMessage {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  isInitial?: boolean
  /** Model that wrote the message, stored for the analysis. */
  model?: string
}

export function isDomain(value: unknown): value is Domain {
  return DOMAINS.includes(value as Domain)
}
