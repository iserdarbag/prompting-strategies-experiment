'use client'

import { Stepper } from '@/components/ui/progress'
import { useEffect, useState } from 'react'

interface LayoutProps {
  children: React.ReactNode
  currentStep?: number
  showStepper?: boolean
}

const MAIN_STEPS = [
  'Hoş Geldiniz',
  'SQL Bölümü',
  'Etkili İletişim Bölümü',
  'Anket',
  'Teşekkürler'
]

const DOMAIN_STEPS = {
  sql: ['Ön Test', 'Eğitim', 'Post Test'],
  ec: ['Ön Test', 'Eğitim', 'Post Test']
}

export function Layout({ children, currentStep = 0, showStepper = true }: LayoutProps) {
  const [currentDomain, setCurrentDomain] = useState<'sql' | 'ec' | null>(null)
  const [domainStep, setDomainStep] = useState<number>(-1)

  // SessionStorage'dan güncelleme için useEffect (pathname değiştiğinde)
  useEffect(() => {
    const domain = sessionStorage.getItem('currentDomain') as 'sql' | 'ec' | null
    const domainFlow = sessionStorage.getItem('domainFlow') as 'sql' | 'ec' | null
    const validDomain = (domain === 'sql' || domain === 'ec') ? domain : 
                       (domainFlow === 'sql' || domainFlow === 'ec') ? domainFlow : null
    
    const path = window.location.pathname
    let step = -1
    if (path.includes('pretest')) step = 0
    else if (path.includes('education')) step = 1
    else if (path.includes('posttest')) step = 2
    
    setCurrentDomain(validDomain)
    setDomainStep(step)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b flex-shrink-0">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900">
            AI Etkileşim Deneyi
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
            Yapay zeka ile öğrenme deneyiminizi değerlendirme çalışması
          </p>
        </div>
      </header>

      {showStepper && (
        <div className="bg-white border-b flex-shrink-0">
          <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2 sm:py-3 space-y-2 sm:space-y-3">
            {/* Ana Stepper */}
            <div>
              <div className="text-[10px] sm:text-xs text-gray-500 mb-1 font-medium">Genel İlerleme</div>
              <Stepper 
                steps={MAIN_STEPS} 
                currentStep={
                  currentStep === 0 ? 0 : // Hoş Geldiniz
                  currentDomain === 'sql' ? 1 : // SQL Bölümü
                  currentDomain === 'ec' ? 2 : // EC Bölümü
                  currentStep === 3 ? 3 : // Anket
                  currentStep === 4 ? 4 : // Teşekkürler
                  0
                } 
              />
            </div>
            
            {/* Domain Stepper (sadece domain sayfalarında göster) */}
            {currentDomain && domainStep >= 0 && (
              <div>
                <div className="text-[10px] sm:text-xs text-gray-500 mb-1 font-medium">
                  {currentDomain === 'sql' ? 'SQL Bölümü' : 'Etkili İletişim Bölümü'} İlerlemesi
                </div>
                <Stepper steps={DOMAIN_STEPS[currentDomain]} currentStep={domainStep} />
              </div>
            )}
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 flex-1 flex flex-col min-h-0">
        {children}
      </main>

      <footer className="bg-white border-t mt-auto flex-shrink-0">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <p className="text-xs text-gray-500 text-center">
            Bu çalışma Boğaziçi Üniversitesi araştırma etiği kurallarına uygun olarak yürütülmektedir.
          </p>
        </div>
      </footer>
    </div>
  )
}

