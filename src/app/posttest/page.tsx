import { Suspense } from 'react'
import { KnowledgeTest } from '@/components/knowledge-test'

export default function PostTestPage() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <KnowledgeTest phase="post" />
    </Suspense>
  )
}
