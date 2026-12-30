import type { ReactNode } from 'react'
import { Layout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { loadParticipants } from '@/lib/admin-data'
import { isComplete, mean, summarizeGains, toObservations } from '@/lib/analysis'
import { GROUPS } from '@/lib/types'

export const dynamic = 'force-dynamic'

const format = (value: number | null, digits = 2) => (value === null ? '–' : value.toFixed(digits))

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {head.map((cell) => (
              <th key={cell} className="border border-gray-300 px-4 py-2 text-left">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="border border-gray-300 px-4 py-2 tabular-nums">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function AdminPage() {
  const participants = await loadParticipants()
  const observations = toObservations(participants)

  return (
    <Layout showStepper={false}>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Admin Paneli</CardTitle>
            <CardDescription>
              {participants.length} katılımcı, {participants.filter(isComplete).length} tamamlanan deney
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* A plain link: the browser downloads the file with the same credentials. */}
            <a href="/admin/export" download className="text-blue-600 underline">
              Analiz verisini indir (CSV)
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Öğrenme kazanımları</CardTitle>
            <CardDescription>0-10 puan. Yalnızca hem ön testi hem son testi olan katılımcılar.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table
              head={['Grup', 'Konu', 'n', 'Ort. ön test', 'Ort. son test', 'Ort. kazanım', 'SS']}
              rows={summarizeGains(observations).map((s) => [
                s.group,
                s.domain === 'sql' ? 'SQL' : 'Etkili İletişim',
                s.n,
                format(s.meanPre),
                format(s.meanPost),
                format(s.meanGain),
                format(s.sdGain),
              ])}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gruplar</CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              head={['Grup', 'Kayıt', 'Tamamlayan', 'Ort. eğitim süresi (sn)']}
              rows={GROUPS.map((group) => {
                const members = participants.filter((p) => p.assigned_group === group)
                const durations = members.flatMap((p) => p.education.flatMap((e) => e.duration_sec ?? []))
                return [group, members.length, members.filter(isComplete).length, format(mean(durations), 0)]
              })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Katılımcılar</CardTitle>
          </CardHeader>
          <CardContent>
            <Table
              head={['ID', 'Grup', 'Kayıt tarihi', 'Durum']}
              rows={participants.map((p) => [
                p.id.slice(0, 8),
                p.assigned_group,
                new Date(p.created_at).toLocaleDateString('tr-TR'),
                isComplete(p) ? 'Tamamlandı' : 'Devam ediyor',
              ])}
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
