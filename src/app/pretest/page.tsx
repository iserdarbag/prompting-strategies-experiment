import { Suspense } from 'react'
import { KnowledgeTest } from '@/components/knowledge-test'

export default function PreTestPage() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <KnowledgeTest phase="pre" />
    </Suspense>
  )
}
