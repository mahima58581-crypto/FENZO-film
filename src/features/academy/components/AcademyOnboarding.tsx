import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { SchoolGrade, CurriculumType, EducationalBranch, SubjectType, StudentAcademyProfile } from '../models/academyModel';
import { GRADE_LABELS } from '../data/academyCurriculum';

interface AcademyOnboardingProps {
  onComplete: (profile: StudentAcademyProfile) => void;
  initialProfile?: StudentAcademyProfile | null;
}

export const AcademyOnboarding: React.FC<AcademyOnboardingProps> = ({ onComplete, initialProfile }) => {
  const [name, setName] = useState(initialProfile?.name || 'كرار حيدر');
  const [age, setAge] = useState(initialProfile?.age || 17);
  const [grade, setGrade] = useState<SchoolGrade>(initialProfile?.grade || 'grade_3_sci');
  const [curriculum, setCurriculum] = useState<CurriculumType>(initialProfile?.curriculum || 'federal');
  const [learningFocus, setLearningFocus] = useState<SubjectType | 'both'>(initialProfile?.learningFocus || 'both');
  const [step, setStep] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const branch: EducationalBranch = 
      grade.includes('prim') ? 'primary' :
      grade.includes('int') ? 'intermediate' :
      grade === 'grade_3_lit' ? 'literary' : 'scientific';

    const profile: StudentAcademyProfile = {
      name,
      age: Number(age),
      grade,
      curriculum,
      branch,
      learningFocus,
      streakDays: initialProfile?.streakDays || 5,
      xpPoints: initialProfile?.xpPoints || 350,
      completedLessons: initialProfile?.completedLessons || ['les_eng_g12_1'],
      isOnboarded: true,
    };
    onComplete(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-2xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white"
        dir="rtl"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#111412]/10 dark:border-white/10 bg-[#ECEFED]/50 dark:bg-[#202329]/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#70E000]/20 text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="academy.school" size="xl" tone="active" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-wide">أكاديمية فنزو — التعليم في العراق</h2>
              <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">تخصيص المناهج الوزارية والكتب الرسمية حسب صفك الدراسي</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#70E000]/10 border border-[#70E000]/30 rounded-full text-xs text-[#2D6200] dark:text-[#70E000] font-medium">
            <AppIcon name="sub.shield" size={14} tone="active" />
            <span>منهج العراق الرسمي</span>
          </div>
        </div>

        {/* Wizard Steps */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#141815] dark:text-[#F5F5F5]">مرحباً بك في أكاديمية فنزو للتعليم</h3>
                <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">يرجى إدخال اسمك الكريم وعمرك لنبدأ تخصيص رحلتك التعليمية</p>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">الاسم الثلاثي أو اللقب</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 rounded-xl text-white placeholder-[#707A73] dark:placeholder-[#A0A4AB] focus:outline-none focus:border-[#70E000] transition-colors text-sm"
                    placeholder="مثال: محمد أحمد الجبوري"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-1.5">العمر (سنوات)</label>
                  <input
                    type="number"
                    min="6"
                    max="25"
                    required
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 rounded-xl text-white focus:outline-none focus:border-[#70E000] transition-colors text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#70E000] text-black font-semibold rounded-xl hover:bg-[#60c200] transition-colors text-sm"
                >
                  <span>التالي: اختيار الصف الدراسي</span>
                  <AppIcon name="ui.chevronRight" size="xs" className="rotate-180" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#141815] dark:text-[#F5F5F5]">اختر صفك الدراسي في المدارس العراقية</h3>
                <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">نضمن لك ظهور المناهج الخاصة بصفك بدقة تامة (ابتدائي، متوسط، إعدادي علمي/أدبي)</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {(Object.keys(GRADE_LABELS) as SchoolGrade[]).map((key) => {
                  const info = GRADE_LABELS[key];
                  const isSelected = grade === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setGrade(key)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border text-right transition-all ${
                        isSelected
                          ? 'bg-[#70E000]/15 border-[#70E000] text-white shadow-lg'
                          : 'bg-[#ECEFED]/70 dark:bg-[#202329]/70 border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB] hover:border-[#111412]/20 dark:hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-[#70E000] bg-[#70E000]' : 'border-[#111412]/30 dark:border-white/30'}`}>
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-black" />}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{info.ar}</p>
                          <p className="text-[10px] text-[#555E58] dark:text-[#A0A4AB]">{info.en}</p>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#111412]/5 dark:bg-white/5 text-[#555E58] dark:text-[#A0A4AB]">
                        {info.stage === 'primary' ? 'ابتدائي' : info.stage === 'intermediate' ? 'متوسط' : 'إعدادي'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-[#ECEFED] dark:bg-[#202329] text-[#555E58] dark:text-[#A0A4AB] rounded-xl hover:text-white text-xs"
                >
                  السابق
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#70E000] text-black font-semibold rounded-xl hover:bg-[#60c200] transition-colors text-sm"
                >
                  <span>التالي: المنهج ونظام التعليم</span>
                  <AppIcon name="ui.chevronRight" size="xs" className="rotate-180" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#141815] dark:text-[#F5F5F5]">نظام التعليم والمناهج المطلوبة</h3>
                <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">اختر المنهج المعتمد في دراستك واهتمامك اللغوي الأساسي</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-2">نوع المنهج الدراسي</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCurriculum('federal')}
                      className={`p-3.5 rounded-xl border text-right transition-all ${
                        curriculum === 'federal'
                          ? 'bg-[#70E000]/15 border-[#70E000] text-white'
                          : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-white">منهج الحكومة الاتحادية (بغداد والمحافظات)</p>
                      <p className="text-[10px] text-[#555E58] dark:text-[#A0A4AB] mt-1">المناهج الرسمية لوزارة التربية العراقية</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurriculum('kurdistan')}
                      className={`p-3.5 rounded-xl border text-right transition-all ${
                        curriculum === 'kurdistan'
                          ? 'bg-[#70E000]/15 border-[#70E000] text-white'
                          : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-white">منهج إقليم كردستان (هەولێر / سلێمانی)</p>
                      <p className="text-[10px] text-[#555E58] dark:text-[#A0A4AB] mt-1">المناهج المعتمدة في إقليم كردستان</p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#555E58] dark:text-[#A0A4AB] mb-2">المادة الأساسية المطلوبة</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setLearningFocus('english')}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        learningFocus === 'english' ? 'bg-[#70E000]/15 border-[#70E000] text-white' : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB]'
                      }`}
                    >
                      <p className="text-xs font-semibold">اللغة الإنكليزية</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearningFocus('arabic')}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        learningFocus === 'arabic' ? 'bg-[#70E000]/15 border-[#70E000] text-white' : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB]'
                      }`}
                    >
                      <p className="text-xs font-semibold">قواعد اللغة العربية</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearningFocus('both')}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        learningFocus === 'both' ? 'bg-[#70E000]/15 border-[#70E000] text-white' : 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#A0A4AB]'
                      }`}
                    >
                      <p className="text-xs font-semibold">كلاهما (معاً)</p>
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex justify-between items-center border-t border-[#111412]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 bg-[#ECEFED] dark:bg-[#202329] text-[#555E58] dark:text-[#A0A4AB] rounded-xl hover:text-white text-xs"
                >
                  السابق
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-8 py-3.5 bg-[#70E000] text-black font-bold rounded-xl hover:bg-[#60c200] transition-colors text-sm shadow-xl shadow-[#70E000]/20"
                >
                  <AppIcon name="ui.success" size="md" />
                  <span>دخول إلى أكاديمية فنزو</span>
                </button>
              </div>
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
};
