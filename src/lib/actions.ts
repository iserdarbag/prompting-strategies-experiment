'use server'

import { getSupabase } from '@/lib/supabase'
import { ANSWER_KEY } from '@/lib/instruments/answer-key'
import { assessmentSchema, educationSchema, participantSchema, surveySchema } from '@/lib/schemas'
import type { AssessmentInput, EducationInput, ParticipantInput, SurveyInput } from '@/lib/schemas'
import { scoreAnswers } from '@/lib/scoring'
import { GROUP_CONDITIONS, GROUPS, type Group } from '@/lib/types'

// Every exported function here is a public endpoint. Return only what the
// participant's browser needs, never database rows.

type Result<T = undefined> = { success: true; data: T } | { success: false; error: string }

const GENERIC_ERROR = 'Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyiniz.'

function fail(context: string, error: unknown, message = GENERIC_ERROR): { success: false; error: string } {
  const detail = error && typeof error === 'object' && 'message' in error ? error.message : error
  console.error(`${context} failed:`, detail)
  return { success: false, error: message }
}

async function assignGroup(): Promise<Group> {
  const { data, error } = await getSupabase().rpc('assign_balanced_group')
  if (error) throw error
  if (!GROUPS.includes(data)) throw new Error(`Unexpected group: ${data}`)
  return data
}

export async function createParticipant(
  input: ParticipantInput,
): Promise<Result<{ id: string; assigned_group: Group }>> {
  const parsed = participantSchema.safeParse(input)
  if (!parsed.success) {
    return fail('createParticipant', parsed.error, 'Form verilerinde hata var. Lütfen tüm alanları kontrol ediniz.')
  }

  try {
    const { data, error } = await getSupabase()
      .from('participants')
      .insert({ ...parsed.data, assigned_group: await assignGroup() })
      .select('id, assigned_group')
      .single()

    if (error?.code === '23505') {
      return { success: false, error: 'Bu e-posta adresi ile daha önce kayıt yapılmış.' }
    }
    if (error) throw error
    return { success: true, data: { id: data.id, assigned_group: data.assigned_group } }
  } catch (error) {
    return fail('createParticipant', error)
  }
}

/** Inserts a row unless this participant already submitted this step. The first submission wins. */
async function insertOnce(table: string, row: Record<string, unknown>, step: string): Promise<Result> {
  try {
    const { error } = await getSupabase().from(table).upsert(row, { onConflict: step, ignoreDuplicates: true })
    if (error) throw error
    return { success: true, data: undefined }
  } catch (error) {
    return fail(`insert into ${table}`, error)
  }
}

export async function createAssessment(input: AssessmentInput): Promise<Result> {
  const parsed = assessmentSchema.safeParse(input)
  if (!parsed.success) return fail('createAssessment', parsed.error)

  const { answers, ...step } = parsed.data
  const scores = scoreAnswers(answers, ANSWER_KEY[step.phase][step.domain])
  return insertOnce('assessments', { ...step, ...scores }, 'participant_id,domain,phase')
}

export async function createEducation(input: EducationInput): Promise<Result> {
  const parsed = educationSchema.safeParse(input)
  if (!parsed.success) return fail('createEducation', parsed.error)

  try {
    // The condition comes from the stored assignment, not from the browser.
    const { data, error } = await getSupabase()
      .from('participants')
      .select('assigned_group')
      .eq('id', parsed.data.participant_id)
      .single()
    if (error) throw error
    const condition = GROUP_CONDITIONS[data.assigned_group as Group]
    return insertOnce('education', { ...parsed.data, condition }, 'participant_id,domain')
  } catch (error) {
    return fail('createEducation', error)
  }
}

export async function createSurvey(input: SurveyInput): Promise<Result> {
  const parsed = surveySchema.safeParse(input)
  if (!parsed.success) return fail('createSurvey', parsed.error)
  return insertOnce('surveys', parsed.data, 'participant_id,phase')
}
