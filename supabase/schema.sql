-- Database schema for the experiment. Run it once in a new Supabase project.
-- Enum values and labels are in Turkish because the study was run in Turkish.

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- Katılımcı temel kaydı
CREATE TABLE IF NOT EXISTS participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  email TEXT,
  university TEXT,
  dept TEXT,                  -- bölüm
  class_year TEXT,            -- hazırlık/1/2/3/4/5/6
  consent BOOLEAN DEFAULT FALSE,
  assigned_group TEXT NOT NULL CHECK (assigned_group IN ('G1', 'G2', 'G3')),
  -- Demografik bilgiler
  age_range TEXT CHECK (age_range IN ('18-20', '21-23', '24-26', '27+', 'prefer_not_to_say')),
  gender TEXT CHECK (gender IN ('kadın', 'erkek', 'farklı_tanımlıyorum', 'prefer_not_to_say')),
  -- Teknografik bilgiler
  ai_interaction_language TEXT CHECK (ai_interaction_language IN ('mostly_turkish', 'mostly_english', 'mixed')),
  ai_usage_frequency TEXT CHECK (ai_usage_frequency IN ('never', 'less_than_monthly', 'monthly_few', 'weekly_1_2', 'weekly_3_4', 'daily')),
  used_llms JSONB DEFAULT '[]'::jsonb,  -- Çoklu seçim: ['chatgpt', 'gemini', 'claude', 'copilot', 'perplexity', 'other', 'none']
  ai_usage_purposes JSONB DEFAULT '[]'::jsonb,  -- Çoklu seçim: ['study', 'coding', 'homework', 'writing', 'presentation', 'daily_life', 'curiosity', 'other']
  ai_interaction_style TEXT CHECK (ai_interaction_style IN ('short_questions', 'short_then_followup', 'long_detailed', 'trial_error')),
  -- Ön deneyim bilgileri
  sql_prior_experience TEXT CHECK (sql_prior_experience IN ('no_experience', 'heard_basics', 'took_course', 'actively_used')),
  ec_prior_experience TEXT CHECK (ec_prior_experience IN ('no_training', 'university_course', 'active_practice', 'both')),
  -- AI öz-yeterlik (baseline)
  ai_self_efficacy_baseline INTEGER CHECK (ai_self_efficacy_baseline >= 1 AND ai_self_efficacy_baseline <= 5)
);

-- Pre/Post test cevapları (10 çoktan seçmeli soru)
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  phase TEXT NOT NULL CHECK (phase IN ('pre', 'post')),
  domain TEXT NOT NULL CHECK (domain IN ('sql', 'ec')),
  q1_answer TEXT,
  q1_score INTEGER CHECK (q1_score >= 0 AND q1_score <= 1), -- 0: yanlış, 1: doğru
  q2_answer TEXT,
  q2_score INTEGER CHECK (q2_score >= 0 AND q2_score <= 1),
  q3_answer TEXT,
  q3_score INTEGER CHECK (q3_score >= 0 AND q3_score <= 1),
  q4_answer TEXT,
  q4_score INTEGER CHECK (q4_score >= 0 AND q4_score <= 1),
  q5_answer TEXT,
  q5_score INTEGER CHECK (q5_score >= 0 AND q5_score <= 1),
  q6_answer TEXT,
  q6_score INTEGER CHECK (q6_score >= 0 AND q6_score <= 1),
  q7_answer TEXT,
  q7_score INTEGER CHECK (q7_score >= 0 AND q7_score <= 1),
  q8_answer TEXT,
  q8_score INTEGER CHECK (q8_score >= 0 AND q8_score <= 1),
  q9_answer TEXT,
  q9_score INTEGER CHECK (q9_score >= 0 AND q9_score <= 1),
  q10_answer TEXT,
  q10_score INTEGER CHECK (q10_score >= 0 AND q10_score <= 1),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Eğitim kayıtları (AI ile yazışmalar)
CREATE TABLE IF NOT EXISTS education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  domain TEXT NOT NULL CHECK (domain IN ('sql', 'ec')),
  condition TEXT NOT NULL CHECK (condition IN ('guided_step', 'guided_socratic', 'unstructured')),
  -- Yeni yapı: Chat payload (tüm konuşma tek JSONB'de)
  chat_payload JSONB,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  duration_sec INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Öznel anketler (bilişsel yük, memnuniyet, özgüven, niyet)
CREATE TABLE IF NOT EXISTS surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  phase TEXT NOT NULL CHECK (phase IN ('pre', 'post')),
  -- 1. Cognitive Load (Bilişsel Yük) - 5 soru
  cl_1_1 INTEGER CHECK (cl_1_1 >= 1 AND cl_1_1 <= 7),  -- Mental Effort
  cl_1_2 INTEGER CHECK (cl_1_2 >= 1 AND cl_1_2 <= 7),  -- Task Difficulty
  cl_1_3 INTEGER CHECK (cl_1_3 >= 1 AND cl_1_3 <= 7),  -- Concentration Demand
  cl_1_4 INTEGER CHECK (cl_1_4 >= 1 AND cl_1_4 <= 7),  -- Stress / Frustration
  cl_1_5 INTEGER CHECK (cl_1_5 >= 1 AND cl_1_5 <= 7),  -- Information Load
  -- 2. AI Interaction Quality (AI Etkileşim Kalitesi) - 4 soru
  ai_2_1 INTEGER CHECK (ai_2_1 >= 1 AND ai_2_1 <= 7),  -- Clarity of Responses
  ai_2_2 INTEGER CHECK (ai_2_2 >= 1 AND ai_2_2 <= 7),  -- Guidance Quality
  ai_2_3 INTEGER CHECK (ai_2_3 >= 1 AND ai_2_3 <= 7),  -- Responsiveness
  ai_2_4 INTEGER CHECK (ai_2_4 >= 1 AND ai_2_4 <= 7),  -- Interaction Smoothness
  -- 3. AI-Assisted Learning Perception - 4 soru
  lp_3_1 INTEGER CHECK (lp_3_1 >= 1 AND lp_3_1 <= 7),  -- Perceived Learning
  lp_3_2 INTEGER CHECK (lp_3_2 >= 1 AND lp_3_2 <= 7),  -- Perceived Usefulness
  lp_3_3 INTEGER CHECK (lp_3_3 >= 1 AND lp_3_3 <= 7),  -- Engagement
  lp_3_4 INTEGER CHECK (lp_3_4 >= 1 AND lp_3_4 <= 7),  -- Intent to Use
  -- 4. Emotional & Human Factors - 3 soru
  ef_4_1 INTEGER CHECK (ef_4_1 >= 1 AND ef_4_1 <= 7),  -- Confidence
  ef_4_2 INTEGER CHECK (ef_4_2 >= 1 AND ef_4_2 <= 7),  -- Perceived Support
  ef_4_3 INTEGER CHECK (ef_4_3 >= 1 AND ef_4_3 <= 7),  -- Overwhelm / Cognitive Overload
  -- 5. Open-Ended Questions - 3 soru (TEXT)
  oe_5_1 TEXT,  -- Challenge
  oe_5_2 TEXT,  -- Beneficial
  oe_5_3 TEXT,  -- Suggestions
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

-- One registration per e-mail, and one row per participant and step
CREATE UNIQUE INDEX IF NOT EXISTS uq_participants_email ON participants(lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS uq_assessments_step ON assessments(participant_id, domain, phase);
CREATE UNIQUE INDEX IF NOT EXISTS uq_education_step ON education(participant_id, domain);
CREATE UNIQUE INDEX IF NOT EXISTS uq_surveys_step ON surveys(participant_id, phase);
CREATE INDEX IF NOT EXISTS idx_participants_assigned_group ON participants(assigned_group);
CREATE INDEX IF NOT EXISTS idx_education_chat_payload ON education USING GIN (chat_payload);

-- ============================================================================
-- 3. ROW LEVEL SECURITY
-- ============================================================================
-- RLS is on and there are no policies, so the public (anon) key can read and
-- write nothing. The Next.js server uses the service-role key.

ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE surveys ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. BALANCED GROUP ASSIGNMENT STORED FUNCTION
-- ============================================================================

CREATE SEQUENCE IF NOT EXISTS group_assignment_seq START 1;

CREATE OR REPLACE FUNCTION assign_balanced_group()
RETURNS TEXT
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (ARRAY['G1', 'G2', 'G3'])[1 + ((nextval('public.group_assignment_seq') - 1) % 3)::int];
$$;

REVOKE EXECUTE ON FUNCTION assign_balanced_group() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION assign_balanced_group() TO service_role;

COMMENT ON FUNCTION assign_balanced_group() IS
'Assigns G1, G2, G3 in turn. nextval is atomic, so concurrent sign-ups stay balanced.';

-- ============================================================================
-- 5. COLUMN COMMENTS
-- ============================================================================

-- Participants
COMMENT ON COLUMN participants.age_range IS 'Yaş aralığı: 18-20, 21-23, 24-26, 27+, prefer_not_to_say';
COMMENT ON COLUMN participants.gender IS 'Cinsiyet: kadın, erkek, farklı_tanımlıyorum, prefer_not_to_say';
COMMENT ON COLUMN participants.ai_interaction_language IS 'AI ile etkileşim dili: mostly_turkish, mostly_english, mixed';
COMMENT ON COLUMN participants.ai_usage_frequency IS 'AI kullanım sıklığı: never, less_than_monthly, monthly_few, weekly_1_2, weekly_3_4, daily';
COMMENT ON COLUMN participants.used_llms IS 'Kullanılan LLM araçları (JSONB array): chatgpt, gemini, claude, copilot, perplexity, other, none';
COMMENT ON COLUMN participants.ai_usage_purposes IS 'AI kullanım amaçları (JSONB array): study, coding, homework, writing, presentation, daily_life, curiosity, other';
COMMENT ON COLUMN participants.ai_interaction_style IS 'AI ile çalışırken tercih edilen tarz: short_questions, short_then_followup, long_detailed, trial_error';
COMMENT ON COLUMN participants.sql_prior_experience IS 'SQL ön deneyimi: no_experience, heard_basics, took_course, actively_used';
COMMENT ON COLUMN participants.ec_prior_experience IS 'Etkili İletişim ön deneyimi: no_training, university_course, active_practice, both';
COMMENT ON COLUMN participants.ai_self_efficacy_baseline IS 'AI öz-yeterlik (baseline): 1-5 Likert ölçeği';

-- Education
COMMENT ON COLUMN education.chat_payload IS 'Tüm chat mesajlarını içeren JSONB payload. Format: [{"id": string, "role": "system"|"user"|"assistant", "content": string, "isInitial": boolean}]';

-- Surveys
COMMENT ON COLUMN surveys.cl_1_1 IS 'Cognitive Load 1.1: Mental Effort (Zihinsel Çaba)';
COMMENT ON COLUMN surveys.cl_1_2 IS 'Cognitive Load 1.2: Task Difficulty (Algılanan Zorluk)';
COMMENT ON COLUMN surveys.cl_1_3 IS 'Cognitive Load 1.3: Concentration Demand (Konsantrasyon Gereksinimi)';
COMMENT ON COLUMN surveys.cl_1_4 IS 'Cognitive Load 1.4: Stress / Frustration (Stres ve Huzursuzluk)';
COMMENT ON COLUMN surveys.cl_1_5 IS 'Cognitive Load 1.5: Information Load (Bilgi Yükü)';
COMMENT ON COLUMN surveys.ai_2_1 IS 'AI Interaction 2.1: Clarity of Responses (Yanıt Açıklığı)';
COMMENT ON COLUMN surveys.ai_2_2 IS 'AI Interaction 2.2: Guidance Quality (Yönlendirme Kalitesi)';
COMMENT ON COLUMN surveys.ai_2_3 IS 'AI Interaction 2.3: Responsiveness (Uygunluk)';
COMMENT ON COLUMN surveys.ai_2_4 IS 'AI Interaction 2.4: Interaction Smoothness (Etkileşim Akıcılığı)';
COMMENT ON COLUMN surveys.lp_3_1 IS 'Learning Perception 3.1: Perceived Learning (Algılanan Öğrenme)';
COMMENT ON COLUMN surveys.lp_3_2 IS 'Learning Perception 3.2: Perceived Usefulness (Algılanan Fayda)';
COMMENT ON COLUMN surveys.lp_3_3 IS 'Learning Perception 3.3: Engagement (Katılım / İlgi)';
COMMENT ON COLUMN surveys.lp_3_4 IS 'Learning Perception 3.4: Intent to Use (Tekrar Kullanma Niyeti)';
COMMENT ON COLUMN surveys.ef_4_1 IS 'Emotional Factors 4.1: Confidence (Özgüven)';
COMMENT ON COLUMN surveys.ef_4_2 IS 'Emotional Factors 4.2: Perceived Support (Algılanan Destek)';
COMMENT ON COLUMN surveys.ef_4_3 IS 'Emotional Factors 4.3: Overwhelm / Cognitive Overload (Aşırı Yüklenme)';
COMMENT ON COLUMN surveys.oe_5_1 IS 'Open-Ended 5.1: Challenge (En çok zorlayan şey)';
COMMENT ON COLUMN surveys.oe_5_2 IS 'Open-Ended 5.2: Beneficial (En faydalı yön)';
COMMENT ON COLUMN surveys.oe_5_3 IS 'Open-Ended 5.3: Suggestions (Öneriler)';
