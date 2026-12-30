'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Layout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createAssessment } from '@/lib/actions'
import { OPTION_IDS, QUESTIONS } from '@/lib/instruments/questions'
import type { OptionId } from '@/lib/scoring'
import { isDomain, type Domain, type Phase } from '@/lib/types'

const COPY = {
  pre: {
    title: 'Ön Test',
    description: 'Lütfen aşağıdaki soruları okuyun ve doğru cevabı seçin. Her soru için sadece bir cevap seçebilirsiniz.',
    next: { sql: 'Eğitime Geç', ec: 'Eğitime Geç' },
  },
  post: {
    title: 'Son Test',
    description: 'Lütfen aşağıdaki soruları okuyun ve doğru cevabı seçin. Bu sorular ön testteki sorularla benzer konulardadır.',
    next: { sql: "2. Kısım Ön Test'e Geç", ec: 'Ankete Geç' },
  },
} as const

const storageKey = (phase: Phase, domain: Domain) => `${phase}test_answers_${domain}`

/** The pre-test and the post-test, for both domains. */
export function KnowledgeTest({ phase }: { phase: Phase }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [participantId, setParticipantId] = useState('')
  const [domain, setDomain] = useState<Domain>('sql')
  const [answers, setAnswers] = useState<Record<number, OptionId>>({})
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = sessionStorage.getItem('participantId')
    if (!id) {
      router.push('/')
      return
    }

    const requested = searchParams.get('domain')
    const stored = sessionStorage.getItem('currentDomain')
    if (!isDomain(requested)) {
      router.replace(isDomain(stored) ? `/${phase}test?domain=${stored}` : '/pretest?domain=sql')
      return
    }

    sessionStorage.setItem('currentDomain', requested)
    sessionStorage.setItem('domainFlow', requested)
    setDomain(requested)
    setParticipantId(id)
    // Restore the answers after a page refresh.
    setAnswers(JSON.parse(sessionStorage.getItem(storageKey(phase, requested)) ?? '{}'))
  }, [phase, router, searchParams])

  const questions = QUESTIONS[phase][domain]
  const answeredCount = Object.keys(answers).length

  const selectAnswer = (index: number, option: OptionId) => {
    const next = { ...answers, [index]: option }
    setAnswers(next)
    sessionStorage.setItem(storageKey(phase, domain), JSON.stringify(next))
  }

  const handleNext = async () => {
    setIsSaving(true)
    setError('')
    const result = await createAssessment({
      participant_id: participantId,
      phase,
      domain,
      answers: questions.map((_, i) => answers[i]),
    }).catch(() => null)
    setIsSaving(false)

    // Stay on the page if saving failed, otherwise the answers would be lost.
    if (!result?.success) {
      setError(result?.error ?? 'Cevaplar kaydedilemedi. Lütfen tekrar deneyin.')
      return
    }

    if (phase === 'pre') {
      router.push(`/education?domain=${domain}`)
    } else if (domain === 'sql') {
      router.push('/pretest?domain=ec')
    } else {
      sessionStorage.removeItem('currentDomain')
      sessionStorage.removeItem('domainFlow')
      router.push('/survey')
    }
  }

  const handleBack = () => {
    if (phase === 'post') router.push(`/education?domain=${domain}`)
    else router.push(domain === 'sql' ? '/' : '/posttest?domain=sql')
  }

  if (!participantId) return <div>Yükleniyor...</div>

  return (
    <Layout currentStep={domain === 'sql' ? 1 : 2}>
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">
            {COPY[phase].title} - {domain === 'sql' ? 'SQL Query' : 'Etkili İletişim'}
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">{COPY[phase].description}</CardDescription>
        </CardHeader>

        <CardContent className="p-3 sm:p-6">
          <div className="space-y-4 sm:space-y-6">
            {questions.map((question, index) => (
              <fieldset key={`${domain}-${index}`} className="border rounded-lg p-3 sm:p-6 bg-white">
                <legend className="bg-blue-100 text-blue-800 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                  Soru {index + 1}
                </legend>
                <pre className="mb-3 sm:mb-4 whitespace-pre-wrap text-xs sm:text-sm text-gray-700 bg-gray-50 p-3 sm:p-4 rounded-lg border overflow-x-auto">
                  {question.question}
                </pre>
                <div className="space-y-2">
                  {question.options.map((text, i) => {
                    const option = OPTION_IDS[i]
                    const selected = answers[index] === option
                    return (
                      <label
                        key={option}
                        className={`flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${domain}-${index}`}
                          value={option}
                          checked={selected}
                          onChange={() => selectAnswer(index, option)}
                          className="mt-0.5 sm:mt-1 flex-shrink-0"
                        />
                        <span className="font-medium text-gray-700 text-xs sm:text-sm">{option.toUpperCase()}.</span>
                        <span className="text-gray-700 flex-1 text-xs sm:text-sm">{text}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            ))}

            {error && (
              <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-xs sm:text-sm">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-3 sm:pt-4 border-t">
              <Button variant="outline" size="sm" onClick={handleBack} disabled={isSaving}>
                Geri
              </Button>
              <div className="text-xs sm:text-sm text-gray-600 text-center">
                {answeredCount} / {questions.length} soru cevaplandı
              </div>
              <Button size="sm" onClick={handleNext} disabled={answeredCount < questions.length || isSaving}>
                {isSaving ? 'Kaydediliyor...' : COPY[phase].next[domain]}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}
