import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { QuizQuestion } from '../models/academyModel';

interface QuizModalProps {
  questions: QuizQuestion[];
  onClose: () => void;
  onAddXp: (amount: number) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ questions, onClose, onAddXp }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const currentQ = questions[currentIndex] || questions[0];

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === currentQ.correctOptionIndex) {
      setScore((s) => s + 10);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      onAddXp(score + 25);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white p-6 space-y-6"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#111412]/10 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#70E000]/20 text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="academy.question" size="sm" tone="active" />
            </div>
            <div>
              <h3 className="text-sm font-bold">اختبار تقييم الفهم والتدريبات الوزارية</h3>
              <p className="text-[10px] text-[#555E58] dark:text-[#A0A4AB]">السؤال {currentIndex + 1} من {questions.length}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 text-[#555E58] dark:text-[#A0A4AB] hover:text-white rounded-xl bg-[#111412]/5 dark:bg-white/5">
            <AppIcon name="ui.close" size="md" interactive />
          </button>
        </div>

        {!isFinished ? (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold text-[#141815] dark:text-[#F5F5F5] leading-relaxed">{currentQ.arabicQuestion}</p>
              <p className="text-xs text-[#555E58] dark:text-[#A0A4AB] mt-1 font-mono">{currentQ.question}</p>
            </div>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                let btnStyle = 'bg-[#ECEFED] dark:bg-[#202329] border-[#111412]/10 dark:border-white/10 text-white hover:border-[#111412]/30 dark:hover:border-white/30';
                if (isAnswered) {
                  if (idx === currentQ.correctOptionIndex) {
                    btnStyle = 'bg-[#70E000]/20 border-[#70E000] text-[#2D6200] dark:text-[#70E000] font-bold';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-red-500/20 border-red-500 text-red-300';
                  }
                }
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(idx)}
                    className={`w-full p-3.5 rounded-xl border text-right text-xs transition-all flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && idx === currentQ.correctOptionIndex && (
                      <AppIcon name="ui.success" size="sm" tone="active" />
                    )}
                    {isAnswered && idx === selectedOption && idx !== currentQ.correctOptionIndex && (
                      <AppIcon name="ui.error" size="sm" className="text-red-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-[#ECEFED] dark:bg-[#202329] rounded-xl border border-[#111412]/10 dark:border-white/10 space-y-1">
                <p className="text-xs font-bold text-[#2D6200] dark:text-[#70E000]">التوضيح الوزاري:</p>
                <p className="text-[11px] text-[#555E58] dark:text-[#A0A4AB] leading-relaxed">{currentQ.arabicExplanation}</p>
              </motion.div>
            )}

            <div className="pt-2 flex justify-end">
              {isAnswered && (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#70E000] text-black font-bold rounded-xl text-xs hover:bg-[#60c200] transition-colors"
                >
                  <span>{currentIndex < questions.length - 1 ? 'السؤال التالي' : 'إنهاء الاختبار'}</span>
                  <AppIcon name="ui.chevronLeft" size="xs" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#70E000]/20 text-[#2D6200] dark:text-[#70E000] mb-2">
              <AppIcon name="academy.award" size={32} tone="active" />
            </div>
            <h3 className="text-lg font-bold">أحسنت! لقد أتممت الاختبار بنجاح</h3>
            <p className="text-xs text-[#555E58] dark:text-[#A0A4AB]">مجموع نقاطك المكتسبة: <span className="text-[#2D6200] dark:text-[#70E000] font-bold text-sm">+{score + 25} نقطة XP</span></p>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-[#70E000] text-black font-bold rounded-xl text-xs hover:bg-[#60c200] transition-colors"
            >
              العودة للرئيسية
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
