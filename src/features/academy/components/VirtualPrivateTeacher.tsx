import React, { useState } from 'react';
import { motion } from 'motion/react';
import { TutorMessage, StudentAcademyProfile } from '../models/academyModel';
import { AppIcon } from '../../../components/icons';

interface VirtualPrivateTeacherProps {
  onClose: () => void;
  profile: StudentAcademyProfile;
}

export const VirtualPrivateTeacher: React.FC<VirtualPrivateTeacherProps> = ({ onClose, profile }) => {
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: '1',
      sender: 'tutor',
      text: `أهلاً بك يا ${profile.name}! أنا معلمك الخاص في أكاديمية فنزو. كيف أساعدك اليوم في منهج اللغة الإنكليزية أو قواعد اللغة العربية للصف الخاص بك؟`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: TutorMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const query = inputValue;
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let replyText = `سؤال ممتاز حول المنهج الوزاري! بالنسبة لسؤالك عن (${query})، في المناهج العراقية نركز على القواعد الأساسية وأمثلة الكتاب المقرر. تأكد من مراجعة التمارين الخاصة بالوحدة.`;
      if (query.includes('نفي') || query.includes('قواعد')) {
        replyText = 'في أسئلة القواعد الوزارية، أسلوب النفي يعتمد على التفريق بين النفي الضمني والصريح، تذكر دائماً عمل أدوات مثل (ليس، ما، لا النافية للجنس).';
      } else if (query.includes('grammar') || query.includes('English') || query.includes('unit')) {
        replyText = 'For Iraqi ministerial English exams, pay close attention to grammar units such as Past Simple vs Continuous, relative clauses, and passive voice rules.';
      }

      const tutorMsg: TutorMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'tutor',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, tutorMsg]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col w-full max-w-2xl h-[600px] bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white"
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#111412]/10 dark:border-white/10 bg-[#ECEFED] dark:bg-[#202329]">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-[#70E000]/20 text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="academy.tutorBot" size="md" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#70E000] border-2 border-[#17191D] rounded-full" />
            </div>
            <div>
              <h3 className="text-sm font-bold">معلمي الخاص — المساعد الذكي للمناهج العراقية</h3>
              <p className="text-[11px] text-[#555E58] dark:text-[#A0A4AB]">جاهز للإجابة وشرح القواعد والقطع الاستيعابية والأسئلة الوزارية</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-2 text-[#555E58] dark:text-[#A0A4AB] hover:text-white bg-[#111412]/5 dark:bg-white/5 hover:bg-[#111412]/10 dark:hover:bg-white/10 rounded-xl transition-colors"
          >
            <AppIcon name="ui.close" size="md" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
                  msg.sender === 'user' ? 'bg-[#70E000] text-black font-bold text-xs' : 'bg-[#ECEFED] dark:bg-[#202329] text-[#2D6200] dark:text-[#70E000] border border-[#111412]/10 dark:border-white/10'
                }`}
              >
                {msg.sender === 'user' ? <AppIcon name="nav.profile" size="xs" /> : <AppIcon name="ui.ai" size="xs" />}
              </div>
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#70E000] text-black font-medium rounded-tl-none'
                    : 'bg-[#ECEFED] dark:bg-[#202329] border border-[#111412]/10 dark:border-white/10 text-white rounded-tr-none'
                }`}
              >
                <p>{msg.text}</p>
                <span className={`block mt-1 text-[9px] ${msg.sender === 'user' ? 'text-black/60' : 'text-[#555E58] dark:text-[#A0A4AB]'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-[#555E58] dark:text-[#A0A4AB] text-xs py-2">
              <div className="w-2 h-2 rounded-full bg-[#70E000] animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-[#70E000] animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-[#70E000] animate-bounce [animation-delay:0.4s]" />
              <span className="mr-1">معلمك الخاص يكتب الشرح...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompts */}
        <div className="px-6 py-2 bg-[#ECEFED]/40 dark:bg-[#202329]/40 border-t border-[#111412]/5 dark:border-white/5 flex gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setInputValue('اشرح لي قاعدة الماضي البسيط والمستمر')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ECEFED] dark:bg-[#202329] hover:bg-[#70E000]/20 border border-[#111412]/10 dark:border-white/10 rounded-full text-[11px] text-[#555E58] dark:text-[#A0A4AB] hover:text-white whitespace-nowrap transition-colors"
          >
            <AppIcon name="academy.lessons" size={13} className="text-[#2D6200] dark:text-[#70E000]" />
            <span>شرح الماضي البسيط والمستمر</span>
          </button>
          <button
            type="button"
            onClick={() => setInputValue('ما هي أهم أسئلة أسلوب النفي في الوزاري؟')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ECEFED] dark:bg-[#202329] hover:bg-[#70E000]/20 border border-[#111412]/10 dark:border-white/10 rounded-full text-[11px] text-[#555E58] dark:text-[#A0A4AB] hover:text-white whitespace-nowrap transition-colors"
          >
            <AppIcon name="academy.question" size={13} className="text-[#2D6200] dark:text-[#70E000]" />
            <span>أهم أسئلة النفي الوزارية</span>
          </button>
          <button
            type="button"
            onClick={() => setInputValue('كيف أطور مفرداتي في اللغة الإنكليزية؟')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ECEFED] dark:bg-[#202329] hover:bg-[#70E000]/20 border border-[#111412]/10 dark:border-white/10 rounded-full text-[11px] text-[#555E58] dark:text-[#A0A4AB] hover:text-white whitespace-nowrap transition-colors"
          >
            <AppIcon name="academy.tip" size={13} className="text-[#2D6200] dark:text-[#70E000]" />
            <span>نصائح تفوق في الوزاري</span>
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-[#ECEFED] dark:bg-[#202329] border-t border-[#111412]/10 dark:border-white/10 flex items-center gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="اكتب سؤالك للمعلم الخاص هنا..."
            className="flex-1 px-4 py-3 bg-white dark:bg-[#17191D] border border-[#111412]/10 dark:border-white/10 rounded-xl text-white placeholder-[#707A73] dark:placeholder-[#A0A4AB] focus:outline-none focus:border-[#70E000] text-xs transition-colors"
          />
          <button
            type="submit"
            aria-label="إرسال"
            className="p-3 bg-[#70E000] text-black rounded-xl hover:bg-[#60c200] transition-colors flex items-center justify-center"
          >
            <AppIcon name="party.send" size="xs" className="rotate-180" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
