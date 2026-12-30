'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, RadioGroup } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/select'
import { createParticipant } from '@/lib/actions'

const CLASS_YEAR_OPTIONS = [
  { value: 'hazirlik', label: 'Hazırlık' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' }
]

const AGE_RANGE_OPTIONS = [
  { value: '18-20', label: '18-20' },
  { value: '21-23', label: '21-23' },
  { value: '24-26', label: '24-26' },
  { value: '27+', label: '27 ve üzeri' },
  { value: 'prefer_not_to_say', label: 'Belirtmek istemiyorum' }
]

const GENDER_OPTIONS = [
  { value: 'kadın', label: 'Kadın' },
  { value: 'erkek', label: 'Erkek' },
  { value: 'farklı_tanımlıyorum', label: 'Kendimi farklı tanımlıyorum' },
  { value: 'prefer_not_to_say', label: 'Belirtmek istemiyorum' }
]

const AI_USAGE_FREQUENCY_OPTIONS = [
  { value: 'never', label: 'Hiç kullanmıyorum' },
  { value: 'less_than_monthly', label: 'Ayda bir kereden az' },
  { value: 'monthly_few', label: 'Ayda birkaç kez' },
  { value: 'weekly_1_2', label: 'Haftada 1-2 kez' },
  { value: 'weekly_3_4', label: 'Haftada 3-4 kez' },
  { value: 'daily', label: 'Hemen her gün' }
]

const LLM_OPTIONS = [
  { value: 'chatgpt', label: 'ChatGPT' },
  { value: 'gemini', label: 'Google Gemini' },
  { value: 'claude', label: 'Claude' },
  { value: 'copilot', label: 'Microsoft Copilot' },
  { value: 'perplexity', label: 'Perplexity' },
  { value: 'other', label: 'Diğer' },
  { value: 'none', label: 'Hiçbiri' }
]

const AI_USAGE_PURPOSE_OPTIONS = [
  { value: 'study', label: 'Ders çalışmak / konuyu öğrenmek' },
  { value: 'coding', label: 'Kod yazmak / hata ayıklamak' },
  { value: 'homework', label: 'Ödev / proje hazırlamak' },
  { value: 'writing', label: 'Metin yazmak / özet çıkarmak' },
  { value: 'presentation', label: 'Sunum / rapor hazırlamak' },
  { value: 'daily_life', label: 'Günlük hayat (mail, yazışma, çeviri vb.)' },
  { value: 'curiosity', label: 'Sadece merak / sohbet amaçlı' },
  { value: 'other', label: 'Diğer' }
]

const AI_INTERACTION_STYLE_OPTIONS = [
  { value: 'short_questions', label: 'Kısa, tek cümlelik sorular sorarım, cevabı direkt alırım' },
  { value: 'short_then_followup', label: 'Önce kısa sorar, sonra gelen cevaba göre ek sorularla ilerlerim' },
  { value: 'long_detailed', label: 'Başta uzun ve detaylı bir açıklama yazarım (bağlam, örnek, istekler vb.)' },
  { value: 'trial_error', label: 'Genelde ne yazacağımı çok düşünmeden deneme-yanılma ile ilerlerim' }
]

const SQL_PRIOR_EXPERIENCE_OPTIONS = [
  { value: 'no_experience', label: 'Hiç deneyimim yok' },
  { value: 'heard_basics', label: 'Sadece temel kavramları duydum' },
  { value: 'took_course', label: 'Daha önce SQL dersi aldım (üniversite, kurs vb.)' },
  { value: 'actively_used', label: 'Kendi projelerimde / işte aktif olarak SQL kullandım' }
]

const EC_PRIOR_EXPERIENCE_OPTIONS = [
  { value: 'no_training', label: 'Hiç eğitim almadım' },
  { value: 'university_course', label: 'Üniversitede bu konuyla ilgili en az bir ders aldım' },
  { value: 'active_practice', label: 'Kulüp / topluluk / iş ortamında aktif olarak sunum / iletişim yapıyorum' },
  { value: 'both', label: 'Hem ders hem pratik deneyimim var' }
]

const SELF_EFFICACY_OPTIONS = [
  { value: '1', label: '1 - Hiç yetkin hissetmiyorum' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5 - Çok yetkin hissediyorum' }
]

export default function HomePage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    university: 'Boğaziçi Üniversitesi',
    dept: 'Yönetim Bilişim Sistemleri',
    class_year: '',
    consent: false,
    // Demografik bilgiler
    age_range: '',
    gender: '',
    // Teknografik bilgiler
    ai_interaction_language: '',
    ai_usage_frequency: '',
    used_llms: [] as string[],
    ai_usage_purposes: [] as string[],
    ai_interaction_style: '',
    // Ön deneyim bilgileri
    sql_prior_experience: '',
    ec_prior_experience: '',
    // AI öz-yeterlik
    ai_self_efficacy_baseline: ''
  })
  const [otherLlm, setOtherLlm] = useState('')
  const [otherPurpose, setOtherPurpose] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Diğer seçeneklerini array'lere ekle
      const usedLlms = [...formData.used_llms]
      if (otherLlm.trim() && usedLlms.includes('other')) {
        usedLlms.push(`other:${otherLlm.trim()}`)
      }
      
      const usagePurposes = [...formData.ai_usage_purposes]
      if (otherPurpose.trim() && usagePurposes.includes('other')) {
        usagePurposes.push(`other:${otherPurpose.trim()}`)
      }

      const submitData = {
        ...formData,
        used_llms: usedLlms,
        ai_usage_purposes: usagePurposes,
        ai_self_efficacy_baseline: formData.ai_self_efficacy_baseline ? parseInt(formData.ai_self_efficacy_baseline) : undefined,
        // Boş string'leri undefined'a çevir (validation için)
        class_year: formData.class_year?.trim() || undefined,
        age_range: (formData.age_range || undefined) as '18-20' | '21-23' | '24-26' | '27+' | 'prefer_not_to_say' | undefined,
        gender: (formData.gender || undefined) as 'kadın' | 'erkek' | 'farklı_tanımlıyorum' | 'prefer_not_to_say' | undefined,
        ai_interaction_language: (formData.ai_interaction_language || undefined) as 'mostly_turkish' | 'mostly_english' | 'mixed' | undefined,
        ai_interaction_style: (formData.ai_interaction_style || undefined) as 'short_questions' | 'short_then_followup' | 'long_detailed' | 'trial_error' | undefined,
        ai_usage_frequency: (formData.ai_usage_frequency || undefined) as 'never' | 'less_than_monthly' | 'monthly_few' | 'weekly_1_2' | 'weekly_3_4' | 'daily' | undefined,
        sql_prior_experience: (formData.sql_prior_experience || undefined) as 'no_experience' | 'heard_basics' | 'took_course' | 'actively_used' | undefined,
        ec_prior_experience: (formData.ec_prior_experience || undefined) as 'no_training' | 'university_course' | 'active_practice' | 'both' | undefined
      }

      const result = await createParticipant(submitData)
      
      if (result.success) {
        // Katılımcı ID'sini session storage'a kaydet
        sessionStorage.setItem('participantId', result.data.id)
        sessionStorage.setItem('assignedGroup', result.data.assigned_group)
        // İlk domain: SQL
        sessionStorage.setItem('domainFlow', 'sql')
        sessionStorage.setItem('currentDomain', 'sql')
        
        router.push('/pretest?domain=sql')
      } else {
        setError(result.error)
      }
    } catch {
      setError('Beklenmeyen bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (field: 'used_llms' | 'ai_usage_purposes', value: string, checked: boolean) => {
    setFormData(prev => {
      const currentArray = prev[field] || []
      if (checked) {
        return { ...prev, [field]: [...currentArray, value] }
      } else {
        return { ...prev, [field]: currentArray.filter(item => item !== value) }
      }
    })
  }

  return (
    <Layout currentStep={0}>
      <Card className="max-w-3xl mx-auto">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">Hoş Geldiniz!</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Bu çalışma, yapay zeka ile etkileşimde farklı yaklaşımların öğrenme üzerindeki etkisini araştırmaktadır.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-3 sm:p-6">
          <div className="space-y-4 sm:space-y-6">
            {/* Onam Metni */}
            <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Araştırma Hakkında</h3>
              <ul className="text-xs sm:text-sm text-blue-800 space-y-1">
                <li>• Bu çalışma yaklaşık 30-45 dakika sürecektir</li>
                <li>• E-posta adresiniz yalnızca mükerrer kaydı önlemek için tutulur, analize dahil edilmez</li>
                <li>• İstediğiniz zaman çalışmayı sonlandırabilirsiniz</li>
                <li>• Sonuçlar sadece akademik araştırma amaçlı kullanılacaktır</li>
              </ul>
            </div>

            {/* Kayıt Formu */}
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              {/* Temel Bilgiler */}
              <div className="space-y-3 sm:space-y-4 border-b pb-4">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800">Temel Bilgiler</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    E-posta *
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="ornek@email.com"
                    required
                    className="text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Okuduğunuz Üniversite *
                  </label>
                  <Input
                    type="text"
                    value={formData.university}
                    onChange={(e) => handleInputChange('university', e.target.value)}
                    placeholder="Üniversite adını yazın"
                    required
                    className="text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Okuduğunuz Bölüm *
                  </label>
                  <Input
                    type="text"
                    value={formData.dept}
                    onChange={(e) => handleInputChange('dept', e.target.value)}
                    placeholder="Bölüm adını yazın"
                    required
                    className="text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Kaçıncı Sınıf *
                  </label>
                  <Select
                    options={[{ value: '', label: 'Sınıf seçiniz...' }, ...CLASS_YEAR_OPTIONS]}
                    value={formData.class_year}
                    onChange={(e) => handleInputChange('class_year', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Demografik Bilgiler */}
              <div className="space-y-3 sm:space-y-4 border-b pb-4">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800">Demografik Bilgiler</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Yaş aralığınız hangisi?
                  </label>
                  <RadioGroup
                    name="age_range"
                    options={AGE_RANGE_OPTIONS}
                    value={formData.age_range}
                    onChange={(value) => handleInputChange('age_range', value)}
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Cinsiyetiniz?
                  </label>
                  <RadioGroup
                    name="gender"
                    options={GENDER_OPTIONS}
                    value={formData.gender}
                    onChange={(value) => handleInputChange('gender', value)}
                  />
                </div>
              </div>

              {/* AI / LLM Kullanım Profili */}
              <div className="space-y-3 sm:space-y-4 border-b pb-4">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800">AI / LLM Kullanım Profili</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Yapay zeka sohbet araçlarını (ChatGPT, Gemini, Claude vb.) ne sıklıkla kullanıyorsunuz? *
                  </label>
                  <Select
                    options={[{ value: '', label: 'Seçiniz...' }, ...AI_USAGE_FREQUENCY_OPTIONS]}
                    value={formData.ai_usage_frequency}
                    onChange={(e) => handleInputChange('ai_usage_frequency', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Düzenli olarak kullandığınız yapay zeka araçları hangileri? (Birden fazla seçebilirsiniz)
                  </label>
                  <div className="space-y-2">
                    {LLM_OPTIONS.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`llm-${option.value}`}
                          checked={formData.used_llms.includes(option.value)}
                          onChange={(e) => handleArrayChange('used_llms', option.value, e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor={`llm-${option.value}`} className="text-xs sm:text-sm text-gray-700">
                          {option.label}
                        </label>
                      </div>
                    ))}
                    {formData.used_llms.includes('other') && (
                      <div className="ml-6 mt-2">
                        <Input
                          type="text"
                          value={otherLlm}
                          onChange={(e) => setOtherLlm(e.target.value)}
                          placeholder="Lütfen belirtiniz..."
                          className="text-sm sm:text-base"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Bu araçları en sık hangi amaçlarla kullanıyorsunuz? (Birden fazla seçebilirsiniz)
                  </label>
                  <div className="space-y-2">
                    {AI_USAGE_PURPOSE_OPTIONS.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`purpose-${option.value}`}
                          checked={formData.ai_usage_purposes.includes(option.value)}
                          onChange={(e) => handleArrayChange('ai_usage_purposes', option.value, e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor={`purpose-${option.value}`} className="text-xs sm:text-sm text-gray-700">
                          {option.label}
                        </label>
                      </div>
                    ))}
                    {formData.ai_usage_purposes.includes('other') && (
                      <div className="ml-6 mt-2">
                        <Input
                          type="text"
                          value={otherPurpose}
                          onChange={(e) => setOtherPurpose(e.target.value)}
                          placeholder="Lütfen belirtiniz..."
                          className="text-sm sm:text-base"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Genel olarak bir yapay zeka aracına soru sorarken hangi tarza daha yakın olduğunuzu düşünüyorsunuz?
                  </label>
                  <RadioGroup
                    name="ai_interaction_style"
                    options={AI_INTERACTION_STYLE_OPTIONS}
                    value={formData.ai_interaction_style}
                    onChange={(value) => handleInputChange('ai_interaction_style', value)}
                  />
                </div>
              </div>

              {/* Ön Alan Bilgisi */}
              <div className="space-y-3 sm:space-y-4 border-b pb-4">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800">Ön Alan Bilgisi</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    SQL veya veritabanı konularında önceki deneyiminizi nasıl tanımlarsınız?
                  </label>
                  <Select
                    options={[{ value: '', label: 'Seçiniz...' }, ...SQL_PRIOR_EXPERIENCE_OPTIONS]}
                    value={formData.sql_prior_experience}
                    onChange={(e) => handleInputChange('sql_prior_experience', e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                    Etkili iletişim / sunum / ikna iletişimi gibi konularda önceki deneyiminizi nasıl tanımlarsınız?
                  </label>
                  <Select
                    options={[{ value: '', label: 'Seçiniz...' }, ...EC_PRIOR_EXPERIENCE_OPTIONS]}
                    value={formData.ec_prior_experience}
                    onChange={(e) => handleInputChange('ec_prior_experience', e.target.value)}
                  />
                </div>
              </div>

              {/* AI Öz-Yeterlik */}
              <div className="space-y-3 sm:space-y-4 border-b pb-4">
                <h3 className="font-semibold text-sm sm:text-base text-gray-800">AI Öz-Yeterlik</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                    Yapay zeka araçlarını (ChatGPT vb.) ders çalışırken verimli kullanma konusunda kendinizi ne kadar yetkin hissediyorsunuz?
                  </label>
                  <RadioGroup
                    name="ai_self_efficacy_baseline"
                    options={SELF_EFFICACY_OPTIONS}
                    value={formData.ai_self_efficacy_baseline}
                    onChange={(value) => handleInputChange('ai_self_efficacy_baseline', value)}
                  />
                </div>
              </div>

              {/* Onay */}
              <div className="flex items-start space-x-2">
                <Checkbox
                  checked={formData.consent}
                  onChange={(e) => handleInputChange('consent', e.target.checked)}
                  required
                />
                <label className="text-xs sm:text-sm text-gray-700">
                  Yukarıdaki bilgileri okudum ve araştırmaya katılmayı kabul ediyorum. *
                </label>
              </div>

              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 text-red-800 px-4 py-3 rounded-md shadow-sm">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-red-800">
                        {error}
                      </p>
                      <p className="mt-1 text-xs text-red-600">
                        Lütfen formu kontrol edip tekrar deneyiniz.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={!formData.consent || !formData.dept || !formData.ai_usage_frequency || !formData.university || !formData.class_year || !formData.email || isLoading}
                className="w-full text-sm sm:text-base"
                size="sm"
              >
                {isLoading ? 'Kaydediliyor...' : 'Deneyi Başlat'}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}
