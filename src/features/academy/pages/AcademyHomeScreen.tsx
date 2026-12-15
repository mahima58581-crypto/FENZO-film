import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  BookOpen,
  Award,
  Flame,
  Bot,
  Play,
  CheckCircle2,
  ChevronLeft,
  Settings,
  Sparkles,
  Search,
  ShieldCheck,
  Star
} from 'lucide-react';
import { StudentAcademyProfile, Textbook, Lesson } from '../models/academyModel';
import { IRAQ_TEXTBOOKS, IRAQ_LESSONS, IRAQ_QUIZZES, GRADE_LABELS } from '../data/academyCurriculum';
import { AcademyOnboarding } from '../components/AcademyOnboarding';
import { VirtualPrivateTeacher } from '../components/VirtualPrivateTeacher';
import { LessonPlayerModal } from '../components/LessonPlayerModal';
import { QuizModal } from '../components/QuizModal';

const STORAGE_KEY = 'fenzo_academy_profile_v1';

const DEFAULT_STUDENT: StudentAcademyProfile = {
  name: 'كرار حيدر',
  age: 17,
  grade: 'grade_3_sci',
  curriculum: 'federal',
  branch: 'scientific',
  learningFocus: 'both',
  streakDays: 7,
  xpPoints: 480,
  completedLessons: ['les_eng_g12_1'],
  isOnboarded: false,
};

export const AcademyHomeScreen: React.FC = () => {
  const [profile, setProfile] = useState<StudentAcademyProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_STUDENT;
      }
    }
    return DEFAULT_STUDENT;
  });

  const [showOnboarding, setShowOnboarding] = useState(!profile.isOnboarded);
  const [showTutor, setShowTutor] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedTextbook, setSelectedTextbook] = useState<Textbook | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const handleSaveProfile = (newProfile: StudentAcademyProfile) => {
    setProfile(newProfile);
    setShowOnboarding(false);
  };

  const handleCompleteLesson = (lessonId: string) => {
    if (!profile.completedLessons.includes(lessonId)) {
      setProfile((prev) => ({
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
        xpPoints: prev.xpPoints + 50,
      }));
    }
  };

  const filteredTextbooks = IRAQ_TEXTBOOKS.filter((tb) => {
    const matchesGrade = tb.grade === profile.grade || tb.grade.includes('g6') || tb.grade.includes('g9');
    const matchesSearch = tb.arabicTitle.includes(searchQuery) || tb.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  const gradeInfo = GRADE_LABELS[profile.grade] || { ar: 'السادس الاعدادي العلمي', en: 'Sixth Preparatory' };

  return (
    <div className="min-h-screen bg-[#111317] text-white pt-20 sm:pt-24 pb-24 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16" dir="rtl">
      {/* Onboarding Modal */}
      {showOnboarding && (
        <AcademyOnboarding
          onComplete={handleSaveProfile}
          initialProfile={profile.isOnboarded ? profile : undefined}
        />
      )}

      {/* Virtual Private Teacher Modal */}
      {showTutor && <VirtualPrivateTeacher profile={profile} onClose={() => setShowTutor(false)} />}

      {/* Lesson Player Modal */}
      {selectedLesson && (
        <LessonPlayerModal
          lesson={selectedLesson}
          textbook={selectedTextbook || IRAQ_TEXTBOOKS[0]}
          onClose={() => setSelectedLesson(null)}
          onOpenQuiz={() => setShowQuiz(true)}
          onCompleteLesson={handleCompleteLesson}
        />
      )}

      {/* Quiz Modal */}
      {showQuiz && (
        <QuizModal
          questions={IRAQ_QUIZZES}
          onClose={() => setShowQuiz(false)}
          onAddXp={(amount) => setProfile((p) => ({ ...p, xpPoints: p.xpPoints + amount }))}
        />
      )}

      <div className="w-full max-w-[1840px] mx-auto space-y-10">
        {/* Top Header & Student Card - Expansive Full-Size Banner */}
        <div className="relative overflow-hidden bg-gradient-to-l from-[#1e271a] via-[#17191D] to-[#17191D] border border-white/10 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl">
          <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[#70E000]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-[#70E000]/20 text-[#70E000] border border-[#70E000]/30 text-2xl font-black shadow-lg shadow-[#70E000]/10">
                {profile.name.charAt(0)}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#70E000] rounded-full flex items-center justify-center text-xs text-black font-bold ring-2 ring-[#17191D]">
                  ✓
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-[#70E000]/15 border border-[#70E000]/30 text-[#70E000] font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{gradeInfo.ar}</span>
                  </span>
                  <span className="text-xs text-[#A0A4AB] px-2.5 py-0.5 rounded-full bg-white/5">
                    {profile.curriculum === 'federal' ? 'منهج الحكومة الاتحادية (بغداد والمحافظات)' : 'منهج إقليم كردستان'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                  أهلاً بك، {profile.name} 👋
                </h1>
                <p className="text-xs sm:text-sm text-[#A0A4AB] max-w-2xl leading-relaxed">
                  منصتك الوزارية المعتمدة لدراسة اللغة الإنكليزية وقواعد اللغة العربية وفق الخطة الدراسية الرسمية لوزارة التربية العراقية.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 px-5 py-3 bg-[#202329]/90 border border-white/10 rounded-2xl backdrop-blur-md">
                <Flame className="w-6 h-6 text-amber-400" />
                <div>
                  <p className="text-[10px] text-[#A0A4AB] font-medium">الالتزام اليومي</p>
                  <p className="text-sm font-bold text-white font-mono-tabular">{profile.streakDays} أيام متتالية</p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-3 bg-[#202329]/90 border border-white/10 rounded-2xl backdrop-blur-md">
                <Award className="w-6 h-6 text-[#70E000]" />
                <div>
                  <p className="text-[10px] text-[#A0A4AB] font-medium">نقاط التفوق</p>
                  <p className="text-sm font-bold text-white font-mono-tabular">{profile.xpPoints} XP</p>
                </div>
              </div>

              <div className="hidden xl:flex items-center gap-3 px-5 py-3 bg-[#202329]/90 border border-white/10 rounded-2xl backdrop-blur-md">
                <GraduationCap className="w-6 h-6 text-blue-400" />
                <div>
                  <p className="text-[10px] text-[#A0A4AB] font-medium">المنهج المنجز</p>
                  <p className="text-sm font-bold text-[#70E000] font-mono-tabular">
                    {Math.round((profile.completedLessons.length / Math.max(1, IRAQ_LESSONS.length)) * 100)}% مكتمل
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowOnboarding(true)}
                className="flex items-center gap-2 px-5 py-3 bg-[#202329] hover:bg-[#2c313a] border border-white/15 rounded-2xl text-xs font-semibold text-white transition-colors"
              >
                <Settings className="w-4 h-4 text-[#70E000]" />
                <span>تعديل الصف والمحافظة</span>
              </button>
            </div>
          </div>

          {/* Full-bleed Syllabus Progress Line */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A0A4AB]">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-white">نسبة إنجاز المنهج الوزاري المقرر:</span>
              <div className="w-48 sm:w-64 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#4fad00] to-[#70E000] rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(15, Math.min(100, Math.round((profile.completedLessons.length / Math.max(1, IRAQ_LESSONS.length)) * 100)))}%`
                  }}
                />
              </div>
              <span className="font-bold text-[#70E000] font-mono-tabular">
                {Math.round((profile.completedLessons.length / Math.max(1, IRAQ_LESSONS.length)) * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span>الدروس المكتملة: <strong className="text-white">{profile.completedLessons.length}</strong></span>
              <span>·</span>
              <span>الكتب المتاحة: <strong className="text-white">{filteredTextbooks.length}</strong></span>
              <span>·</span>
              <span>الوزاري لعام: <strong className="text-[#70E000]">2026</strong></span>
            </div>
          </div>
        </div>

        {/* Quick Hero Banner: Two High-Impact Full-Width Feature Consoles */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Virtual Private Teacher */}
          <div
            onClick={() => setShowTutor(true)}
            className="group relative cursor-pointer overflow-hidden bg-gradient-to-br from-[#1a2318] to-[#17191D] border border-[#70E000]/30 hover:border-[#70E000] rounded-3xl p-7 lg:p-8 transition-all shadow-xl flex flex-col justify-between"
          >
            <div className="absolute top-0 left-0 w-64 h-64 bg-[#70E000]/15 rounded-full blur-3xl group-hover:bg-[#70E000]/25 transition-all pointer-events-none" />
            <div className="space-y-4 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-[#70E000]/20 text-[#70E000] border border-[#70E000]/30">
                  <Bot className="w-6 h-6" />
                </div>
                <span className="text-xs px-3 py-1 bg-[#70E000] text-black font-bold rounded-full">
                  المعلم الذكي الخاص 24/7
                </span>
              </div>
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-white group-hover:text-[#70E000] transition-colors">
                  معلمي الخاص (AI Private Tutor)
                </h3>
                <p className="text-xs sm:text-sm text-[#A0A4AB] leading-relaxed mt-2">
                  معلمك التفاعلي المتخصص في المناهج العراقية. اطلب شرح أي قاعدة (النفي، الاستفهام، الماضي البسيط)، وتدرب على الإجابة النموذجية للأسئلة الوزارية وتصحيح الإنشاءات.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-[#202329] border border-white/10 rounded-lg text-[11px] text-[#A0A4AB]">
                  💡 شرح أسلوب النفي الوزاري
                </span>
                <span className="px-3 py-1 bg-[#202329] border border-white/10 rounded-lg text-[11px] text-[#A0A4AB]">
                  📚 قواعد Used to ومقارناتها
                </span>
                <span className="px-3 py-1 bg-[#202329] border border-white/10 rounded-lg text-[11px] text-[#A0A4AB]">
                  ✍️ نماذج إنشاءات مرشحة
                </span>
              </div>
            </div>
            <div className="pt-6 flex items-center gap-2 text-xs sm:text-sm font-bold text-[#70E000] group-hover:translate-x-1.5 transition-transform relative z-10">
              <span>بدء جلسة الاستفسار مع معلمك الخاص</span>
              <ChevronLeft className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2: Official Ministry Curriculum Vault & Resources */}
          <div className="bg-[#17191D] border border-white/10 hover:border-white/20 rounded-3xl p-7 lg:p-8 flex flex-col justify-between shadow-xl transition-all">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <BookOpen className="w-6 h-6" />
                </div>
                <span className="text-xs px-3 py-1 bg-blue-500/20 text-blue-300 font-semibold rounded-full border border-blue-500/30">
                  المناهج المعتمدة 2026
                </span>
              </div>
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-white">
                  المناهج المعتمدة والخطة الدراسية لوزارة التربية
                </h3>
                <p className="text-xs sm:text-sm text-[#A0A4AB] leading-relaxed mt-2">
                  جميع الكتب الرسمية وكراسات النشاط والملازم النموذجية مرتبة حسب صفك الدراسي. تم تدقيق جميع الوحدات لتتوافق مع معايير الامتحانات المركزية والوزارية.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 bg-[#202329] rounded-xl border border-white/10">
                  <p className="text-[10px] text-[#A0A4AB]">الكتب والملازم المتوفرة</p>
                  <p className="text-base font-bold text-white mt-0.5">{filteredTextbooks.length} كتب رسمية</p>
                </div>
                <div className="p-3.5 bg-[#202329] rounded-xl border border-white/10">
                  <p className="text-[10px] text-[#A0A4AB]">الشروحات المرئية</p>
                  <p className="text-base font-bold text-[#70E000] mt-0.5">{IRAQ_LESSONS.length} محاضرة فيديو</p>
                </div>
              </div>
            </div>

            <div className="pt-6 flex items-center justify-between text-xs text-[#A0A4AB]">
              <span className="flex items-center gap-1.5 text-[#70E000]">
                <ShieldCheck className="w-4 h-4" />
                <span>معتمدة من وزارة التربية العراقية</span>
              </span>
              <span className="font-mono-tabular">الفصل الدراسي الأول والثاني</span>
            </div>
          </div>
        </div>

        {/* Search & Topic Filters Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#17191D] p-5 rounded-2xl border border-white/10">
          <div className="relative w-full md:w-96">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0A4AB]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الكتب والمحاضرات والملزمة الوزارية..."
              className="w-full pl-4 pr-11 py-2.5 bg-[#202329] border border-white/10 rounded-xl text-xs text-white placeholder-[#A0A4AB] focus:outline-none focus:border-[#70E000] transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
            <span className="text-xs text-[#A0A4AB] whitespace-nowrap">الصف المعتمد:</span>
            <span className="text-xs font-bold text-[#70E000] px-4 py-2 bg-[#70E000]/10 border border-[#70E000]/30 rounded-xl whitespace-nowrap">
              {gradeInfo.ar}
            </span>
          </div>
        </div>

        {/* Topic Focus Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="text-[#A0A4AB] text-xs ms-1 font-medium whitespace-nowrap">المسار الوزاري:</span>
          {['الكل', 'اللغة الإنكليزية', 'قواعد اللغة العربية', 'الأدب والنصوص', 'كراسة التمارين والنشاط'].map((tab, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (tab === 'الكل') setSearchQuery('');
                else if (tab === 'اللغة الإنكليزية') setSearchQuery('الإنكليزية');
                else if (tab === 'قواعد اللغة العربية') setSearchQuery('قواعد');
                else if (tab === 'الأدب والنصوص') setSearchQuery('الأدب');
                else if (tab === 'كراسة التمارين والنشاط') setSearchQuery('النشاط');
              }}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
                (tab === 'الكل' && !searchQuery) || (searchQuery && tab.includes(searchQuery))
                  ? 'bg-[#70E000] text-black border-[#70E000] shadow-md shadow-[#70E000]/20'
                  : 'bg-[#17191D] hover:bg-[#202329] text-[#A0A4AB] hover:text-white border-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Section 1: Official Textbooks - Full-Widescreen Responsive Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">كتب المناهج الرسمية والملازم الوزارية</h2>
              <p className="text-xs sm:text-sm text-[#A0A4AB] mt-0.5">الكتب المقررة لطلبة العراق مع الفصول والوحدات الدراسية المعتمدة</p>
            </div>
            <span className="text-xs text-[#70E000] font-bold px-3 py-1 bg-[#70E000]/10 border border-[#70E000]/30 rounded-lg">
              {filteredTextbooks.length} مؤلف وزاري
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
            {filteredTextbooks.map((tb) => (
              <motion.div
                key={tb.id}
                whileHover={{ y: -5 }}
                className="group bg-[#17191D] border border-white/10 hover:border-[#70E000]/50 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between transition-all"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#202329]">
                  <img
                    src={tb.coverImage}
                    alt={tb.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 opacity-90"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-transparent to-transparent" />
                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] px-2.5 py-1 bg-black/75 backdrop-blur-md border border-white/10 text-white rounded-full font-medium">
                      {tb.subject === 'english' ? 'اللغة الإنكليزية' : 'قواعد اللغة العربية'}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white group-hover:text-[#70E000] transition-colors leading-snug">
                      {tb.arabicTitle}
                    </h3>
                    <p className="text-[11px] text-[#A0A4AB] leading-relaxed line-clamp-2">
                      {tb.arabicDescription}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-[#A0A4AB]">{tb.unitsCount} وحدات دراسية</span>
                    <button
                      onClick={() => {
                        setSelectedTextbook(tb);
                        const firstLesson = IRAQ_LESSONS.find((l) => l.textbookId === tb.id) || IRAQ_LESSONS[0];
                        setSelectedLesson(firstLesson);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#70E000] text-black font-bold rounded-xl text-xs hover:bg-[#60c200] transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>دراسة الكتاب</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Section 2: Video Lessons & Units - Full-Widescreen Responsive Grid */}
        <div className="space-y-4 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">الدروس المرئية والشروحات الوزارية المفصلة</h2>
              <p className="text-xs sm:text-sm text-[#A0A4AB] mt-0.5">محاضرات فيديو شاملة لكل وحدة دراسية مع حل الأسئلة الوزارية السابقة</p>
            </div>
            <span className="text-xs text-amber-400 font-bold px-3 py-1 bg-amber-400/10 border border-amber-400/30 rounded-lg">
              {IRAQ_LESSONS.length} درس مسجل
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {IRAQ_LESSONS.map((les) => {
              const isCompleted = profile.completedLessons.includes(les.id);
              const parentTb = IRAQ_TEXTBOOKS.find((t) => t.id === les.textbookId) || IRAQ_TEXTBOOKS[0];

              return (
                <div
                  key={les.id}
                  onClick={() => {
                    setSelectedTextbook(parentTb);
                    setSelectedLesson(les);
                  }}
                  className="group cursor-pointer bg-[#17191D] hover:bg-[#202329] border border-white/10 hover:border-[#70E000]/40 p-5 rounded-2xl transition-all flex flex-col justify-between gap-4 shadow-lg hover:shadow-xl"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-[#70E000]/15 text-[#70E000] group-hover:bg-[#70E000] group-hover:text-black transition-colors shrink-0 mt-0.5">
                      <Play className="w-5 h-5 fill-current" />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#70E000] font-semibold">الوحدة {les.unitNumber}</span>
                        <span className="text-[10px] text-[#A0A4AB]">· {les.duration}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white group-hover:text-[#70E000] transition-colors leading-snug line-clamp-2">
                        {les.arabicTitle}
                      </h4>
                      <p className="text-[11px] text-[#A0A4AB] line-clamp-2 leading-relaxed">{les.arabicSummary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isCompleted ? (
                      <div className="flex items-center gap-1 px-3 py-1 bg-[#70E000]/20 text-[#70E000] rounded-full text-[10px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>مكتمل</span>
                      </div>
                    ) : (
                      <span className="text-xs text-[#A0A4AB] group-hover:text-white transition-colors">بدء</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
