'use client'

import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL

export default function ThanksPage() {
  const router = useRouter()

  const handleStartOver = () => {
    // Session storage'ı temizle
    sessionStorage.clear()
    router.push('/')
  }

  return (
    <Layout currentStep={4} showStepper={false}>
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-green-600">Teşekkürler!</CardTitle>
          <CardDescription className="text-lg">
            Deneyimizi tamamladığınız için çok teşekkür ederiz.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-gray-700 mb-4">
              Katılımınız araştırmamız için çok değerli. Verileriniz yalnızca
              akademik araştırma amacıyla kullanılacaktır.
            </p>
          </div>

          {/* Genel bilgiler */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">📊 Araştırma Hakkında</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Bu çalışma yapay zeka ile öğrenme etkileşimlerini araştırmaktadır</li>
              <li>• Sonuçlar akademik makale olarak yayınlanacaktır</li>
              <li>• E-posta adresiniz yalnızca mükerrer kaydı önlemek için tutulur, analize dahil edilmez</li>
              {CONTACT && <li>• Sorularınız için: {CONTACT}</li>}
            </ul>
          </div>

          {/* Yeniden başlatma */}
          <div className="text-center">
            <Button 
              variant="outline"
              onClick={handleStartOver}
            >
              🔄 Yeni Deney Başlat
            </Button>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}

