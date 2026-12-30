'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Layout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { DOMAIN_INTRO_MESSAGES, FIRST_MESSAGE_CONTENT } from '@/lib/education-prompts'
import { createEducation } from '@/lib/actions'
import type { ChatRequest } from '@/lib/schemas'
import type { ChatMessage } from '@/lib/types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Send, Loader2 } from 'lucide-react'

// Time allowed for each tutoring session, in seconds
const MIN_DURATION_SEC = 120
const MAX_DURATION_SEC = 420
const MAX_ATTEMPTS = 5

function EducationPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [participantId, setParticipantId] = useState<string>('')
  const [assignedGroup, setAssignedGroup] = useState<string>('')
  const [currentDomain, setCurrentDomain] = useState<'sql' | 'ec'>('sql')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [userInput, setUserInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [initialPromptSent, setInitialPromptSent] = useState(false)
  const [error, setError] = useState('')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [showEarlyWarning, setShowEarlyWarning] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const educationStartTime = useRef<Date | null>(null)
  
  // Guards against saving twice: the timer below keeps firing while a save is running
  const isFinishing = useRef(false)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    const id = sessionStorage.getItem('participantId')
    const group = sessionStorage.getItem('assignedGroup')
    
    if (!id || !group) {
      router.push('/')
      return
    }
    
    // URL parametresinden domain'i al
    const domainParam = searchParams.get('domain')
    let domain: 'sql' | 'ec' | null = null
    
    if (domainParam === 'sql' || domainParam === 'ec') {
      domain = domainParam as 'sql' | 'ec'
      setCurrentDomain(domain)
      sessionStorage.setItem('currentDomain', domain)
    } else {
      // URL parametresi yoksa, sessionStorage'dan al veya pretest'e yönlendir
      const domainFromStorage = sessionStorage.getItem('currentDomain') as 'sql' | 'ec' | null
      if (domainFromStorage === 'sql' || domainFromStorage === 'ec') {
        domain = domainFromStorage
        setCurrentDomain(domain)
        router.replace(`/education?domain=${domain}`)
      } else {
        router.push('/pretest?domain=sql')
        return
      }
    }
    
    setParticipantId(id)
    setAssignedGroup(group)
    
    // Eğitim başlangıç zamanını ayarla (eğer daha önce ayarlanmamışsa)
    if (domain) {
      const educationStartKey = `education_start_${domain}`
      const savedStartTime = sessionStorage.getItem(educationStartKey)
      if (!savedStartTime) {
        const startTime = new Date().toISOString()
        sessionStorage.setItem(educationStartKey, startTime)
        educationStartTime.current = new Date(startTime)
      } else {
        educationStartTime.current = new Date(savedStartTime)
      }
    }
  }, [router, searchParams])

  

  useEffect(() => {
    // Mesajlar değiştiğinde en alta scroll
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // handleFinishEducation fonksiyonunu önce tanımla (useEffect'lerden önce)
  const handleFinishEducation = useCallback(async () => {
    // Minimum süre kontrolü - erken geçiş denemesi
    if (elapsedSeconds < MIN_DURATION_SEC) {
      setShowEarlyWarning(true)
      // 3 saniye sonra uyarıyı gizle
      setTimeout(() => setShowEarlyWarning(false), 3000)
      return
    }

    if (isFinishing.current) return
    isFinishing.current = true
    setSaveFailed(false)
    setError('')

    const educationStartKey = `education_start_${currentDomain}`
    const startTime = educationStartTime.current ?? new Date()
    const endTime = new Date()
    const result = await createEducation({
      participant_id: participantId,
      domain: currentDomain,
      chat_payload: messages,
      started_at: startTime.toISOString(),
      finished_at: endTime.toISOString(),
      duration_sec: Math.max(1, Math.floor((endTime.getTime() - startTime.getTime()) / 1000))
    }).catch(() => null)

    // Stay on the page if saving failed, otherwise the conversation would be lost
    if (!result?.success) {
      isFinishing.current = false
      setSaveFailed(true)
      setError('Eğitim kaydedilemedi. Lütfen tekrar deneyin.')
      return
    }

    sessionStorage.removeItem(educationStartKey)
    router.push(`/posttest?domain=${currentDomain}`)
  }, [elapsedSeconds, currentDomain, participantId, messages, router])

  // Süre takibi - her saniye güncelle
  useEffect(() => {
    if (!educationStartTime.current || !currentDomain) return

    const updateElapsedTime = () => {
      const now = new Date()
      const elapsed = Math.floor((now.getTime() - educationStartTime.current!.getTime()) / 1000)
      setElapsedSeconds(elapsed)
    }

    // İlk güncelleme
    updateElapsedTime()

    // Her saniye güncelle
    const interval = setInterval(updateElapsedTime, 1000)

    return () => clearInterval(interval)
  }, [currentDomain])

  // Maksimum süre kontrolü - ayrı useEffect
  useEffect(() => {
    if (elapsedSeconds >= MAX_DURATION_SEC && initialPromptSent && !saveFailed) {
      // Maksimum süre doldu, otomatik olarak posttest'e yönlendir
      handleFinishEducation()
    }
  }, [elapsedSeconds, initialPromptSent, saveFailed, handleFinishEducation])

  const sendInitialEducationPrompt = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      // Eğitim başlangıç zamanını kontrol et ve ayarla
      const educationStartKey = `education_start_${currentDomain}`
      let startTime: Date
      const savedStartTime = sessionStorage.getItem(educationStartKey)
      
      if (savedStartTime) {
        startTime = new Date(savedStartTime)
        educationStartTime.current = startTime
      } else {
        startTime = new Date()
        educationStartTime.current = startTime
        sessionStorage.setItem(educationStartKey, startTime.toISOString())
      }
      
      // İlk mesajı doğrudan FIRST_MESSAGE_CONTENT'ten al (tüm gruplar için aynı)
      const firstMessage = FIRST_MESSAGE_CONTENT[currentDomain]
      
      if (!firstMessage) {
        setError('İlk mesaj içeriği bulunamadı')
        return
      }
      
      // İlk sistem mesajını ekle (Gemini API'ye göndermeden doğrudan içeriği kullan)
      const systemMessage: ChatMessage = {
        id: 'initial',
        role: 'system',
        content: firstMessage,
        isInitial: true
      }

      setMessages([systemMessage])
      setInitialPromptSent(true)

    } catch (err) {
      setError('Eğitim başlatılırken hata oluştu')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [currentDomain])

  useEffect(() => {
    // İlk eğitim promptunu gönder
    if (participantId && assignedGroup && currentDomain && !initialPromptSent) {
      sendInitialEducationPrompt()
    }
  }, [participantId, assignedGroup, currentDomain, initialPromptSent, sendInitialEducationPrompt])

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userInput
    }

    setMessages(prev => [...prev, userMessage])
    setUserInput('')
    setIsLoading(true)
    setError('')

    try {
      // The server looks up the participant's group and builds the prompt
      const data = await askTutor({
        participant_id: participantId,
        domain: currentDomain,
        history: messages.map(({ role, content }) => ({ role, content })),
        question: userMessage.content
      })
      if (!data) {
        // Hata mesajı setError ile gösterildi; akışı durdur
        return
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.text,
        model: data.model
      }

      setMessages(prev => [...prev, assistantMessage])

    } catch (err) {
      setError('Mesaj gönderilirken hata oluştu')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Waits and retries when the model is rate limited; any other error is shown at once
  async function askTutor(body: ChatRequest): Promise<{ text: string; model: string } | null> {
    for (let attempt = 1; ; attempt++) {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (response.ok) return response.json()

      if (response.status === 429 && attempt < MAX_ATTEMPTS) {
        const seconds = Number(response.headers.get('Retry-After')) || 5
        await new Promise(resolve => setTimeout(resolve, seconds * 1000 + Math.random() * 500))
        continue
      }

      const payload = await response.json().catch(() => null)
      setError(payload?.message ?? 'AI yanıtı alınamadı')
      return null
    }
  }

  // Süreyi dakika:saniye formatına çevir
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Minimum süre doldu mu kontrolü
  const canFinish = elapsedSeconds >= MIN_DURATION_SEC
  const isMaxTimeReached = elapsedSeconds >= MAX_DURATION_SEC
  
  const handleBack = () => {
    // Education'dan geri → pretest
    router.push(`/pretest?domain=${currentDomain}`)
  }

  const domainInfo = DOMAIN_INTRO_MESSAGES[currentDomain]

  if (!participantId || !assignedGroup || !currentDomain) {
    return <div>Yükleniyor...</div>
  }

  return (
    <Layout currentStep={currentDomain === 'sql' ? 1 : 2}>
      <Card className="max-w-5xl mx-auto h-full flex flex-col">
        <CardHeader className="flex-shrink-0 pb-3 sm:pb-4">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <CardTitle className="text-lg sm:text-xl">{domainInfo?.title || 'Eğitim'}</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                {domainInfo?.intro || 'Eğitim içeriğini okuyun ve anlamadığınız yerlerde chatleşerek detayını öğrenin.'}
              </CardDescription>
            </div>
            {/* Süre Sayacı */}
            {initialPromptSent && (
              <div className="flex flex-col items-end gap-1">
                <div className={`text-lg sm:text-xl font-mono font-semibold ${
                  isMaxTimeReached 
                    ? 'text-red-600' 
                    : elapsedSeconds < MIN_DURATION_SEC 
                    ? 'text-orange-600' 
                    : 'text-gray-700'
                }`}>
                  {formatTime(elapsedSeconds)}
                </div>
                <div className="text-xs text-gray-500">
                  {elapsedSeconds < MIN_DURATION_SEC 
                    ? `Min: ${formatTime(MIN_DURATION_SEC)}` 
                    : isMaxTimeReached 
                    ? 'Süre doldu!' 
                    : `Max: ${formatTime(MAX_DURATION_SEC)}`}
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col min-h-0 p-3 sm:p-6">
          <div className="flex-1 flex flex-col min-h-0 space-y-3 sm:space-y-4">
            {/* Chat Messages - Viewport height'a göre ayarlanmış, scroll edilebilir */}
            <div 
              className="border rounded-lg p-2 sm:p-4 bg-gray-50 flex-1 min-h-0 overflow-y-auto" 
              style={{ 
                maxHeight: 'calc(100vh - 280px)',
                minHeight: '300px'
              }}
            >
              {messages.length === 0 && !isLoading && !error && (
                <div className="text-center text-gray-500 py-8">
                  Eğitim içeriği yükleniyor...
                </div>
              )}
              
              {messages.length === 0 && !!error && (
                <div className="text-center py-6">
                  <div className="inline-block bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-left max-w-[90%] sm:max-w-[80%]">
                    {error}
                    <div className="mt-3 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setError('')
                          sendInitialEducationPrompt()
                        }}
                      >
                        Tekrar dene
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`mb-3 sm:mb-4 ${
                    message.role === 'user' ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`inline-block max-w-[85%] sm:max-w-[80%] rounded-lg p-2 sm:p-4 text-sm sm:text-base ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border border-gray-200 text-gray-900'
                    }`}
                  >
                    {message.role !== 'user' ? (
                      <div className="prose prose-sm sm:prose-base max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && messages.length > 0 && (
                <div className="text-left mb-4">
                  <div className="inline-block bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
                    <Loader2 className="animate-spin h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area - Sabit, flex-shrink-0 */}
            {initialPromptSent && (
              <div className="space-y-2 flex-shrink-0">
                <div className="flex gap-2">
                  <Textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Sorunuzu buraya yazın..."
                    className="min-h-[60px] sm:min-h-[80px] text-sm sm:text-base resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!userInput.trim() || isLoading}
                    className="self-end flex-shrink-0 h-[60px] sm:h-auto"
                    size="sm"
                  >
                    <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </div>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-sm">
                    {error}
                  </div>
                )}
              </div>
            )}

            {/* Finish Button */}
            {initialPromptSent && messages.length > 0 && (
              <div className="flex flex-col gap-3 pt-3 sm:pt-4 border-t flex-shrink-0">
                {/* Erken geçiş uyarısı */}
                {showEarlyWarning && (
                  <div className="bg-orange-50 border border-orange-200 text-orange-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-sm">
                    ⚠️ Minimum {formatTime(MIN_DURATION_SEC)} eğitim süresi dolmadan geçemezsiniz. Lütfen eğitimi tamamlayın.
                  </div>
                )}
                
                {/* Maksimum süre uyarısı */}
                {isMaxTimeReached && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-sm">
                    ⏱️ Maksimum süre doldu. Post-test&apos;e yönlendiriliyorsunuz...
                  </div>
                )}
                
                <div className="flex justify-between items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    disabled={isLoading || isMaxTimeReached}
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    Geri
                  </Button>
                  <Button
                    onClick={handleFinishEducation}
                    disabled={isLoading || !canFinish || (isMaxTimeReached && !saveFailed)}
                    className="bg-green-600 hover:bg-green-700 text-xs sm:text-sm w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                    size="sm"
                  >
                    {saveFailed
                      ? 'Tekrar Dene'
                      : isMaxTimeReached 
                      ? 'Yönlendiriliyor...' 
                      : canFinish 
                      ? 'Eğitimi Tamamla ve Post-Test\'e Geç' 
                      : `Eğitimi Tamamla (${formatTime(MIN_DURATION_SEC - elapsedSeconds)} kaldı)`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default function EducationPage() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <EducationPageContent />
    </Suspense>
  )
}

