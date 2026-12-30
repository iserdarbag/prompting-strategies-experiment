import { loadParticipants } from '@/lib/admin-data'
import { toCsv, toObservations } from '@/lib/analysis'

export async function GET() {
  const csv = toCsv(toObservations(await loadParticipants()))
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="observations.csv"',
      'Cache-Control': 'no-store',
    },
  })
}
