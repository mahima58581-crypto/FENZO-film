import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { Lesson, Textbook } from '../models/academyModel';

interface LessonPlayerModalProps {
  lesson: Lesson;
  textbook: Textbook;
  onClose: () => void;
  onOpenQuiz: () => void;
  onCompleteLesson: (lessonId: string) => void;
}

export const LessonPlayerModal: React.FC<LessonPlayerModalProps> = ({
  lesson,
  textbook,
  onClose,
  onOpenQuiz,
  onCompleteLesson,
}) => {
  const [activeTab, setActiveTab] = useState<'video' | 'summary' | 'transcript'>('video');
  const [isCompleted, setIsCompleted] = useState(false);

  const handleMarkComplete = () => {
    setIsCompleted(true);
    onCompleteLesson(lesson.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col w-full max-w-4xl h-[85vh] bg-[#17191D] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#202329]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#70E000]/15 text-[#70E000] font-medium">
                {textbook.arabicTitle}
              </span>
              <span className="text-[10px] text-[#A0A4AB]">الوحدة {lesson.unitNumber}</span>
            </div>
            <h2 className="text-sm font-bold">{lesson.arabicTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#A0A4AB] hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
          >
            <AppIcon name="ui.close" size="md" interactive />
          </button>
        </div>

        {/* Video / Content Viewport */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center">
          <video
            controls
            autoPlay
            src={lesson.videoUrl}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 bg-[#202329]/70 border-b border-white/10">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('video')}
              className={`py-3 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'video' ? 'border-[#70E000] text-[#70E000]' : 'border-transparent text-[#A0A4AB]'
              }`}
            >
              مشاهدة الدرس
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`py-3 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'summary' ? 'border-[#70E000] text-[#70E000]' : 'border-transparent text-[#A0A4AB]'
              }`}
            >
              ملخص الملزمة الوزارية
            </button>
            <button
              onClick={() => setActiveTab('transcript')}
              className={`py-3 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === 'transcript' ? 'border-[#70E000] text-[#70E000]' : 'border-transparent text-[#A0A4AB]'
              }`}
            >
              النص التعليمي المكتوب
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleMarkComplete}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isCompleted ? 'bg-[#70E000]/20 text-[#70E000] border border-[#70E000]/40' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <AppIcon name="ui.success" size="xs" active={isCompleted} />
              <span>{isCompleted ? 'مكتمل بنجاح' : 'إكمال الدرس'}</span>
            </button>
            <button
              onClick={onOpenQuiz}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#70E000] text-black font-semibold rounded-xl hover:bg-[#60c200] transition-colors text-xs"
            >
              <AppIcon name="academy.question" size="xs" />
              <span>اختبر فهمك للدرس</span>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-6 overflow-y-auto text-xs text-[#A0A4AB] space-y-4">
          {activeTab === 'summary' && (
            <div className="space-y-3 bg-[#202329] p-5 rounded-xl border border-white/10 text-white leading-relaxed">
              <h4 className="text-sm font-bold text-[#70E000]">ملخص ملزمة فنزو الوزارية:</h4>
              <p>{lesson.arabicSummary}</p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[#A0A4AB]">
                <span>عدد التمارين والأسئلة: {lesson.exercisesCount} تمرين وزاري</span>
                <span className="text-[#70E000]">معتمد من وزارة التربية</span>
              </div>
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-3 bg-[#202329] p-5 rounded-xl border border-white/10 text-white leading-relaxed font-mono">
              <h4 className="text-sm font-bold text-[#70E000] font-sans">النص الصوتي للدرس:</h4>
              <p className="whitespace-pre-line">{lesson.transcript}</p>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="text-center py-10 text-[#A0A4AB]">
              <p>تشغيل الفيديو جاري عبر منصة فنزو التعليمية الآمنة لطلبة العراق.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
