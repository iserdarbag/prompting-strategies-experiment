import 'server-only'
import { headers } from 'next/headers'
import { isAdmin } from './admin-auth'
import type { ParticipantRow } from './analysis'
import { getSupabase } from './supabase'

const PAGE_SIZE = 500

/** Checks the caller again, so the data stays protected even if proxy.ts is misconfigured. */
export async function loadParticipants(): Promise<ParticipantRow[]> {
  if (!isAdmin((await headers()).get('authorization'))) throw new Error('Unauthorized')

  // Supabase caps the rows of one response, so read page by page.
  const rows: ParticipantRow[] = []
  for (;;) {
    const { data, error } = await getSupabase()
      .from('participants')
      .select('id, created_at, assigned_group, assessments(*), education(domain, duration_sec), surveys(phase)')
      .order('created_at', { ascending: false })
      .order('id')
      .range(rows.length, rows.length + PAGE_SIZE - 1)
      .overrideTypes<ParticipantRow[], { merge: false }>()
    if (error) throw error
    rows.push(...data)
    if (data.length < PAGE_SIZE) return rows
  }
}
