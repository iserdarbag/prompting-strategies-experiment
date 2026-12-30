import { EDUCATION_PROMPTS } from './education-prompts.ts'
import { GROUP_CONDITIONS, type ChatMessage, type Condition, type Domain, type Group } from './types.ts'

// The wording and order below are the treatment itself. Changing them changes the experiment.

const SYSTEM_HINTS: Record<Condition, string> = {
  guided_step:
    'Sen pedagoji odaklı bir öğretmensin. Adım adım ilerle ve her adımın sonunda kısa bir kontrol sorusu sor. Öğrencinin her adımı anladığından emin ol. Yanıtlarını markdown formatında yaz.',
  guided_socratic:
    'Sen Sokratik bir öğretmensin. Sorularla ilerle ve nihai cevabı hemen verme. Öğrencinin kendi düşünmesini teşvik et. Yanıtlarını markdown formatında yaz.',
  unstructured:
    'Sen yardımcı bir öğretmensin. Anlaşılır, özlü ve doğru açıklamalar yaparak öğrenmeyi destekle. Yanıtlarını markdown formatında yaz.',
}

const DOMAIN_CONTEXTS: Record<Domain, string> = {
  sql: 'Domain: SQL Query\n\nBu görev veritabanı sorgulama ve SQL ile ilgilidir. SQL kavramları (SELECT, FROM, WHERE, JOIN, GROUP BY, ORDER BY, aggregate fonksiyonlar vb.) üzerinde odaklan.',
  ec: 'Domain: Etkili İletişim (Effective Communication)\n\nBu görev pazarlama iletişimi ve mesajlaşma stratejisi ile ilgilidir. Target Audience, Message Consistency, Brand Tone, Message Framing, Noise gibi iletişim kavramları üzerinde odaklan.',
}

const ROLE_LABELS = { system: 'Sistem', user: 'Öğrenci', assistant: 'AI' } as const

/** Builds the prompt for one tutor turn. `history` excludes the new question. */
export function buildTutorPrompt(
  group: Group,
  domain: Domain,
  history: Pick<ChatMessage, 'role' | 'content'>[],
  question: string,
): string {
  const conversation = history.map((m) => `${ROLE_LABELS[m.role]}: ${m.content}`).join('\n\n')
  const turn = `Önceki konuşma:\n${conversation}\n\nÖğrenci şu soruyu sordu: ${question}`

  const userPrompt =
    group === 'G3'
      ? `${turn}\n\nLütfen net ve anlaşılır bir şekilde cevap ver.`
      : `${EDUCATION_PROMPTS[group][domain]}\n\n${turn}\n\nLütfen yukarıdaki öğretim metoduna uygun şekilde cevap ver.`

  return `${SYSTEM_HINTS[GROUP_CONDITIONS[group]]}\n\n${DOMAIN_CONTEXTS[domain]}\n\nUser Prompt:\n${userPrompt}`
}
