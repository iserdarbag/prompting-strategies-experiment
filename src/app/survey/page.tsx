'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/select'
import { createSurvey } from '@/lib/actions'

// Likert ölçeği seçenekleri (1-7)
const LIKERT_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' }
]

const AGREEMENT_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' }
]

// 1. Cognitive Load (Bilişsel Yük) - 1-7 Likert
const COGNITIVE_LOAD_QUESTIONS = [
  {
    id: 'cl_1_1',
    number: '1.1',
    question: 'Bu eğitim sırasında ne kadar zihinsel çaba harcadınız?'
  },
  {
    id: 'cl_1_2',
    number: '1.2',
    question: 'Bu eğitim sürecini ne kadar zorlayıcı buldunuz?'
  },
  {
    id: 'cl_1_3',
    number: '1.3',
    question: 'Görevleri tamamlamak için ne kadar yoğun konsantrasyon göstermeniz gerekti?'
  },
  {
    id: 'cl_1_4',
    number: '1.4',
    question: 'Eğitim boyunca ne kadar stres, baskı veya huzursuzluk hissettiniz?'
  },
  {
    id: 'cl_1_5',
    number: '1.5',
    question: 'AI\'nin verdiği bilgi miktarı size ne kadar fazla geldi veya yük oluşturdu?'
  }
]

// 2. AI Interaction Quality (AI Etkileşim Kalitesi) - 1-7 Likert
const AI_INTERACTION_QUESTIONS = [
  {
    id: 'ai_2_1',
    number: '2.1',
    question: 'AI\'nin verdiği yanıtlar açık, anlaşılır ve takip edilmesi kolaydı.'
  },
  {
    id: 'ai_2_2',
    number: '2.2',
    question: 'AI, öğrenme sürecini destekleyecek şekilde uygun yönlendirmeler sağladı.'
  },
  {
    id: 'ai_2_3',
    number: '2.3',
    question: 'AI, sorularıma mantıklı ve ihtiyaçlarıma uygun şekilde yanıt verdi.'
  },
  {
    id: 'ai_2_4',
    number: '2.4',
    question: 'AI ile etkileşim süreci akıcı ve rahattı.'
  }
]

// 3. AI-Assisted Learning Perception (Algılanan Fayda & Öğrenme Deneyimi) - 1-7 Likert
const LEARNING_PERCEPTION_QUESTIONS = [
  {
    id: 'lp_3_1',
    number: '3.1',
    question: 'Bu eğitim, konuyu önceki hâlime göre daha iyi anlamama yardımcı oldu.'
  },
  {
    id: 'lp_3_2',
    number: '3.2',
    question: 'AI ile eğitim, geleneksel öğrenme yöntemlerine göre daha faydalıydı.'
  },
  {
    id: 'lp_3_3',
    number: '3.3',
    question: 'AI ile etkileşim, öğrenme sürecine olan ilgimi artırdı.'
  },
  {
    id: 'lp_3_4',
    number: '3.4',
    question: 'Benzer bir eğitimi gelecekte tekrar AI ile yapmak isterim.'
  }
]

// 4. Emotional & Human Factors (Duygusal ve İnsan Deneyimi Boyutu) - 1-7 Likert
const EMOTIONAL_FACTORS_QUESTIONS = [
  {
    id: 'ef_4_1',
    number: '4.1',
    question: 'Bu eğitim sonrasında kendimi daha yetkin ve özgüvenli hissediyorum.'
  },
  {
    id: 'ef_4_2',
    number: '4.2',
    question: 'AI, öğrenme sürecinde bana "destek veriyormuş" gibi hissettirdi.'
  },
  {
    id: 'ef_4_3',
    number: '4.3',
    question: 'Eğitim sırasında kendimi zaman zaman bunalmış veya aşırı yüklenmiş hissettim.'
  }
]

// 5. Open-Ended Questions (Nitel Veri için)
const OPEN_ENDED_QUESTIONS = [
  {
    id: 'oe_5_1',
    number: '5.1',
    question: 'Bu eğitim sırasında sizi en çok zorlayan şey neydi?',
    field: 'oe_5_1' as const
  },
  {
    id: 'oe_5_2',
    number: '5.2',
    question: 'AI ile etkileşimde en faydalı bulduğunuz yön neydi?',
    field: 'oe_5_2' as const
  },
  {
    id: 'oe_5_3',
    number: '5.3',
    question: 'AI destekli eğitimi daha etkili hale getirmek için ne önerirsiniz?',
    field: 'oe_5_3' as const
  }
]

export default function SurveyPage() {
  const router = useRouter()
  const [participantId, setParticipantId] = useState<string>('')
  const [surveyData, setSurveyData] = useState<Record<string, string>>({})
  const [openEndedAnswers, setOpenEndedAnswers] = useState({
    oe_5_1: '',
    oe_5_2: '',
    oe_5_3: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = sessionStorage.getItem('participantId')
    const group = sessionStorage.getItem('assignedGroup')
    
    if (!id || !group) {
      router.push('/')
      return
    }
    
    // Domain kontrolü: Survey'e sadece her iki domain de tamamlandıktan sonra erişilebilir
    const domainFlow = sessionStorage.getItem('domainFlow')
    const currentDomain = sessionStorage.getItem('currentDomain')
    
    // Eğer domainFlow ve currentDomain yoksa, bu EC post-test tamamlandığı anlamına gelir
    // (EC post-test tamamlandığında bu değerler temizlenir)
    if (!domainFlow && !currentDomain) {
      // Her iki domain de tamamlandı, survey'e erişim izni ver
      setParticipantId(id)
      return
    }
    
    // Eğer domainFlow geçersiz bir değerse, SQL pretest'e yönlendir
    if (domainFlow && domainFlow !== 'sql' && domainFlow !== 'ec') {
      sessionStorage.setItem('domainFlow', 'sql')
      sessionStorage.setItem('currentDomain', 'sql')
      router.push('/pretest')
      return
    }
    
    // Eğer SQL domain'i başlatılmış ama henüz tamamlanmamışsa, pretest'e yönlendir
    if (domainFlow === 'sql') {
      router.push('/pretest')
      return
    }
    
    // Eğer EC domain'i başlatılmış ama henüz post-test tamamlanmamışsa, posttest'e yönlendir
    if (domainFlow === 'ec' && currentDomain === 'ec') {
      router.push('/posttest')
      return
    }
    
    // Eğer EC domain'i başlatılmış ama currentDomain yoksa, bu bir hata durumu olabilir
    // Güvenli tarafta olmak için pretest'e yönlendir
    if (domainFlow === 'ec' && !currentDomain) {
      sessionStorage.setItem('currentDomain', 'ec')
      router.push('/pretest')
      return
    }
    
    setParticipantId(id)
  }, [router])

  const handleAnswerChange = (questionId: string, value: string) => {
    setSurveyData(prev => ({ ...prev, [questionId]: value }))
  }

  const handleOpenEndedChange = (field: 'oe_5_1' | 'oe_5_2' | 'oe_5_3', value: string) => {
    setOpenEndedAnswers(prev => ({ ...prev, [field]: value }))
  }

  const getMissingQuestions = () => {
    const allQuestions = [
      ...COGNITIVE_LOAD_QUESTIONS,
      ...AI_INTERACTION_QUESTIONS,
      ...LEARNING_PERCEPTION_QUESTIONS,
      ...EMOTIONAL_FACTORS_QUESTIONS
    ]
    
    const missing: string[] = []
    
    // Eksik çoktan seçmeli sorular (açık uçlu sorular zorunlu değil)
    allQuestions.forEach(q => {
      if (!surveyData[q.id]) {
        missing.push(q.question)
      }
    })
    
    // Açık uçlu sorular zorunlu değil, bu yüzden kontrol edilmiyor
    
    return missing
  }

  const handleSubmit = async () => {
    const missing = getMissingQuestions()
    
    if (missing.length > 0) {
      setError(`Lütfen tüm soruları cevaplayın. Eksik sorular:\n${missing.map((q, i) => `${i + 1}. ${q}`).join('\n')}`)
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const likert = Object.fromEntries(
        Object.entries(surveyData).map(([id, value]) => [id, parseInt(value, 10)])
      )
      const openEnded = Object.fromEntries(
        Object.entries(openEndedAnswers).flatMap(([id, value]) => (value.trim() ? [[id, value.trim()]] : []))
      )
      const result = await createSurvey({
        participant_id: participantId,
        phase: 'post',
        ...likert,
        ...openEnded
      })

      if (!result.success) {
        throw new Error(result.error)
      }

      router.push('/thanks')
    } catch (err) {
      console.error('Survey submission error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Anket kaydedilirken hata oluştu'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const getTotalQuestions = () => {
    return COGNITIVE_LOAD_QUESTIONS.length + 
           AI_INTERACTION_QUESTIONS.length + 
           LEARNING_PERCEPTION_QUESTIONS.length + 
           EMOTIONAL_FACTORS_QUESTIONS.length + 
           OPEN_ENDED_QUESTIONS.length
  }

  const getAnsweredCount = () => {
    const answeredLikert = Object.keys(surveyData).length
    const answeredOpenEnded = Object.values(openEndedAnswers).filter(v => v && v.trim()).length
    return answeredLikert + answeredOpenEnded
  }

  if (!participantId) {
    return <div>Yükleniyor...</div>
  }

  return (
    <Layout currentStep={3}>
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">Son Anket</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Deneyimiz hakkındaki görüşlerinizi paylaşın. Tüm cevaplarınız anonim olarak saklanacaktır.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-3 sm:p-6">
          <div className="space-y-6 sm:space-y-8">
            {/* 1. Cognitive Load (Bilişsel Yük) */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">1. Bilişsel Yük</h3>
              <div className="space-y-4 sm:space-y-6">
                {COGNITIVE_LOAD_QUESTIONS.map((question) => (
                  <div key={question.id} className="border rounded-lg p-3 sm:p-4">
                    <p className="font-medium text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                      <span className="text-blue-600 font-semibold mr-2">{question.number}</span>
                      {question.question}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">(1 = Çok düşük, 7 = Çok yüksek)</p>
                    <RadioGroup
                      name={question.id}
                      options={LIKERT_OPTIONS}
                      value={surveyData[question.id]}
                      onChange={(value) => handleAnswerChange(question.id, value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 2. AI Interaction Quality (AI Etkileşim Kalitesi) */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">2. AI Etkileşim Kalitesi</h3>
              <div className="space-y-4 sm:space-y-6">
                {AI_INTERACTION_QUESTIONS.map((question) => (
                  <div key={question.id} className="border rounded-lg p-3 sm:p-4">
                    <p className="font-medium text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                      <span className="text-blue-600 font-semibold mr-2">{question.number}</span>
                      {question.question}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">(1 = Kesinlikle katılmıyorum, 7 = Kesinlikle katılıyorum)</p>
                    <RadioGroup
                      name={question.id}
                      options={AGREEMENT_OPTIONS}
                      value={surveyData[question.id]}
                      onChange={(value) => handleAnswerChange(question.id, value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 3. AI-Assisted Learning Perception (Algılanan Fayda & Öğrenme Deneyimi) */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">3. Algılanan Fayda ve Öğrenme Deneyimi</h3>
              <div className="space-y-4 sm:space-y-6">
                {LEARNING_PERCEPTION_QUESTIONS.map((question) => (
                  <div key={question.id} className="border rounded-lg p-3 sm:p-4">
                    <p className="font-medium text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                      <span className="text-blue-600 font-semibold mr-2">{question.number}</span>
                      {question.question}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">(1 = Kesinlikle katılmıyorum, 7 = Kesinlikle katılıyorum)</p>
                    <RadioGroup
                      name={question.id}
                      options={AGREEMENT_OPTIONS}
                      value={surveyData[question.id]}
                      onChange={(value) => handleAnswerChange(question.id, value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Emotional & Human Factors (Duygusal ve İnsan Deneyimi Boyutu) */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">4. Duygusal ve İnsan Deneyimi</h3>
              <div className="space-y-4 sm:space-y-6">
                {EMOTIONAL_FACTORS_QUESTIONS.map((question) => (
                  <div key={question.id} className="border rounded-lg p-3 sm:p-4">
                    <p className="font-medium text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                      <span className="text-blue-600 font-semibold mr-2">{question.number}</span>
                      {question.question}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">(1 = Kesinlikle katılmıyorum, 7 = Kesinlikle katılıyorum)</p>
                    <RadioGroup
                      name={question.id}
                      options={AGREEMENT_OPTIONS}
                      value={surveyData[question.id]}
                      onChange={(value) => handleAnswerChange(question.id, value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Open-Ended Questions (Nitel Veri için) */}
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">5. Açık Uçlu Sorular</h3>
              <div className="space-y-4 sm:space-y-6">
                {OPEN_ENDED_QUESTIONS.map((question) => (
                  <div key={question.id} className="border rounded-lg p-3 sm:p-4">
                    <p className="font-medium text-gray-900 mb-2 sm:mb-3 text-sm sm:text-base">
                      <span className="text-blue-600 font-semibold mr-2">{question.number}</span>
                      {question.question}
                    </p>
                    <Textarea
                      placeholder="Cevabınızı buraya yazın..."
                      value={openEndedAnswers[question.field]}
                      onChange={(e) => handleOpenEndedChange(question.field, e.target.value)}
                      className="min-h-[80px] sm:min-h-[100px] text-sm sm:text-base"
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-xs sm:text-sm">
                {error.includes('Eksik sorular:') ? (
                  <>
                    <p className="font-medium mb-2">Lütfen tüm soruları cevaplayın:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
                      {error.split('\n').slice(1).filter(line => line.trim()).map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p>{error}</p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-0 pt-3 sm:pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => router.push('/posttest?domain=ec')}
                disabled={isLoading}
                size="sm"
                className="w-full sm:w-auto"
              >
                Geri
              </Button>
              
              <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
                {getAnsweredCount()} / {getTotalQuestions()} soru cevaplandı
              </div>
              
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                size="sm"
                className="w-full sm:w-auto"
              >
                {isLoading ? 'Kaydediliyor...' : 'Anketi Tamamla'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}
