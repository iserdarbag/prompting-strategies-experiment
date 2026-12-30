import { z } from 'zod'

// Participant registration schema
export const participantSchema = z.object({
  email: z.email('Geçerli bir e-posta adresi giriniz').max(254).toLowerCase(),
  university: z.string().min(1).optional(),
  dept: z.string().min(1, 'Bölüm seçimi zorunludur'),
  class_year: z.string().min(1).optional(),
  consent: z.boolean().refine(val => val === true, 'Onay vermeniz gerekmektedir'),
  // Demografik bilgiler
  age_range: z.enum(['18-20', '21-23', '24-26', '27+', 'prefer_not_to_say']).optional(),
  gender: z.enum(['kadın', 'erkek', 'farklı_tanımlıyorum', 'prefer_not_to_say']).optional(),
  // Teknografik bilgiler
  ai_interaction_language: z.enum(['mostly_turkish', 'mostly_english', 'mixed']).optional(),
  ai_usage_frequency: z.enum(['never', 'less_than_monthly', 'monthly_few', 'weekly_1_2', 'weekly_3_4', 'daily']).optional(),
  used_llms: z.array(z.string()).optional().default([]),
  ai_usage_purposes: z.array(z.string()).optional().default([]),
  ai_interaction_style: z.enum(['short_questions', 'short_then_followup', 'long_detailed', 'trial_error']).optional(),
  // Ön deneyim bilgileri
  sql_prior_experience: z.enum(['no_experience', 'heard_basics', 'took_course', 'actively_used']).optional(),
  ec_prior_experience: z.enum(['no_training', 'university_course', 'active_practice', 'both']).optional(),
  // AI öz-yeterlik (baseline)
  ai_self_efficacy_baseline: z.number().min(1, 'Öz-yeterlik değeri 1 ile 5 arasında olmalıdır').max(5, 'Öz-yeterlik değeri 1 ile 5 arasında olmalıdır').optional()
})

// Knowledge test: the client sends only the selected options, the server scores them
export const assessmentSchema = z.object({
  participant_id: z.string().uuid(),
  phase: z.enum(['pre', 'post']),
  domain: z.enum(['sql', 'ec']),
  answers: z.array(z.enum(['a', 'b', 'c', 'd'])).length(10)
})

const chatMessageSchema = z.object({
  id: z.string().max(100),
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string().max(20000),
  isInitial: z.boolean().optional(),
  model: z.string().max(100).optional()
})

// Education schema (AI ile yazışmalar)
export const educationSchema = z.object({
  participant_id: z.string().uuid(),
  domain: z.enum(['sql', 'ec']),
  chat_payload: z.array(chatMessageSchema).max(200),
  started_at: z.iso.datetime(),
  finished_at: z.iso.datetime(),
  duration_sec: z.number().int().positive()
})

// Survey schema
export const surveySchema = z.object({
  participant_id: z.string().uuid(),
  phase: z.enum(['pre', 'post']),
  cl_1_1: z.number().min(1).max(7).optional(),
  cl_1_2: z.number().min(1).max(7).optional(),
  cl_1_3: z.number().min(1).max(7).optional(),
  cl_1_4: z.number().min(1).max(7).optional(),
  cl_1_5: z.number().min(1).max(7).optional(),
  ai_2_1: z.number().min(1).max(7).optional(),
  ai_2_2: z.number().min(1).max(7).optional(),
  ai_2_3: z.number().min(1).max(7).optional(),
  ai_2_4: z.number().min(1).max(7).optional(),
  lp_3_1: z.number().min(1).max(7).optional(),
  lp_3_2: z.number().min(1).max(7).optional(),
  lp_3_3: z.number().min(1).max(7).optional(),
  lp_3_4: z.number().min(1).max(7).optional(),
  ef_4_1: z.number().min(1).max(7).optional(),
  ef_4_2: z.number().min(1).max(7).optional(),
  ef_4_3: z.number().min(1).max(7).optional(),
  oe_5_1: z.string().max(5000).optional(),
  oe_5_2: z.string().max(5000).optional(),
  oe_5_3: z.string().max(5000).optional()
})

// One tutor turn
export const chatRequestSchema = z.object({
  participant_id: z.string().uuid(),
  domain: z.enum(['sql', 'ec']),
  history: z.array(chatMessageSchema.pick({ role: true, content: true })).max(100),
  question: z.string().trim().min(1).max(4000)
})

export type ParticipantInput = z.input<typeof participantSchema>
export type AssessmentInput = z.infer<typeof assessmentSchema>
export type EducationInput = z.infer<typeof educationSchema>
export type SurveyInput = z.infer<typeof surveySchema>
export type ChatRequest = z.infer<typeof chatRequestSchema>
