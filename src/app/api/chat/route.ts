import { ApiError, GoogleGenAI, ThinkingLevel } from '@google/genai'
import { NextResponse, type NextRequest } from 'next/server'
import { chatRequestSchema } from '@/lib/schemas'
import { getSupabase } from '@/lib/supabase'
import { buildTutorPrompt } from '@/lib/tutor-prompt'

// One fixed model per deployment. Switching models when a call fails would mix
// a second treatment into the experiment, so a failed call is an error instead.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash'

export async function POST(req: NextRequest) {
  const parsed = chatRequestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ message: 'Geçersiz istek.' }, { status: 400 })
  }
  const { participant_id, domain, history, question } = parsed.data

  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    console.error('GOOGLE_API_KEY is not set')
    return NextResponse.json({ message: 'AI servisi yapılandırılmamış.' }, { status: 500 })
  }

  try {
    const { data: participant, error } = await getSupabase()
      .from('participants')
      .select('assigned_group')
      .eq('id', participant_id)
      .maybeSingle()
    if (error) throw error
    if (!participant) {
      return NextResponse.json({ message: 'Katılımcı bulunamadı.' }, { status: 403 })
    }

    const response = await new GoogleGenAI({ apiKey }).models.generateContent({
      model: MODEL,
      contents: buildTutorPrompt(participant.assigned_group, domain, history, question),
      config: { maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    })

    if (!response.text?.trim()) throw new Error('The model returned no text')
    return NextResponse.json({ text: response.text, model: MODEL })
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      return NextResponse.json(
        { message: 'AI servisi şu anda yoğun. Lütfen kısa bir süre sonra tekrar deneyin.' },
        { status: 429, headers: { 'Retry-After': '15' } },
      )
    }
    console.error('Tutor request failed:', error instanceof Error ? error.message : error)
    return NextResponse.json({ message: 'AI yanıtı alınamadı. Lütfen tekrar deneyin.' }, { status: 502 })
  }
}
