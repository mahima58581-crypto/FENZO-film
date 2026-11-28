import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Upload,
  Download,
  Database,
  Film,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { catalogService } from '../../catalog/services/catalogService';
import { CatalogImportResult, CatalogMovie, CatalogStats } from '../../catalog/models/movieModel';
import { analyzeUserIntent, UserSearchIntent } from '../engine/intentAnalyzer';
import { matchCatalogRecords } from '../engine/catalogMatcher';
import { rankRecommendations, RankedRecommendation } from '../engine/rankingEngine';

interface FenzoAiAssistantProps {
  language: Language;
  onOpenDetails: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  intent?: UserSearchIntent;
  recommendations?: RankedRecommendation[];
  isEmptyCatalogNotice?: boolean;
  timestamp: number;
}

const SAMPLE_IMPORT_RECORD: CatalogMovie = {
  id: 'sample-mystery-movie-1',
  title: {
    en: 'Echoes of Tehran',
    ar: 'صدى طهران',
    fa: 'پژواک تهران',
  },
  originalTitle: 'Echoes of Tehran',
  description: {
    en: 'A gripping mystery and crime investigation unfolding across the ancient alleys of Tehran with unexpected twists.',
    ar: 'تحقيق غامض وجريمة مشوقة تدور أحداثها في أزقة طهران القديمة مع منعطفات غير متوقعة.',
    fa: 'یک پرونده معمایی و جنایی نفس‌گیر در کوچه‌پس‌کوچه‌های تهران با پایان غیرمنتظره و رازهای پنهان.',
  },
  releaseYear: 2023,
  contentType: 'movie',
  genres: ['mystery', 'crime', 'drama'],
  tags: ['unexpected_ending', 'dark-mystery', 'investigation'],
  moods: ['mystery_suspense', 'dark_intense'],
  storyCharacteristics: ['unexpected_ending', 'slow_burn'],
  cast: [
    { id: 'c1', name: { en: 'Sogol Bayat', ar: 'سوغول بيات', fa: 'سوقل بیات' }, role: { en: 'Detective', ar: 'محققة', fa: 'کارآگاه' } },
  ],
  directors: [{ en: 'Kiarash Anvari', ar: 'كياراش أنواري', fa: 'کیارش انوری' }],
  languages: ['Persian'],
  countries: ['Iran'],
  poster: '/images/movies/about-elly-poster.jpg',
  backdrop: '/images/movies/about-elly-backdrop.jpg',
  rating: '8.2',
  durationMinutes: 114,
  availability: { streamable: true, regions: ['global', 'mena'] },
  metadataStatus: 'verified',
};

export const FenzoAiAssistant: React.FC<FenzoAiAssistantProps> = ({
  language,
  onOpenDetails,
  onPlay,
}) => {
  const [catalogStats, setCatalogStats] = useState<CatalogStats>(catalogService.getCatalogStats());
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text:
        language === 'fa'
          ? 'سلام! من دستیار هوشمند FENZO هستم. فیلم یا سریالی که به دنبال آن هستید را به زبان فارسی، عربی یا انگلیسی توصیف کنید.'
          : language === 'ar'
          ? 'مرحباً! أنا مساعد FENZO الذكي. صف الفيلم أو المسلسل الذي تبحث عنه باللغة العربية أو الإنجليزية أو الفارسيّة.'
          : 'Hello! I am your FENZO AI Discovery assistant. Describe the movie or series you are looking for in English, Arabic, or Persian.',
      timestamp: Date.now(),
    },
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState(JSON.stringify([SAMPLE_IMPORT_RECORD], null, 2));
  const [importResult, setImportResult] = useState<CatalogImportResult | null>(null);

  const suggestedPrompts = {
    fa: [
      'یه فیلم معمایی با پایان غیرمنتظره میخوام، ترجیحاً جنایی باشه.',
      'فیلم‌های درام ایرانی برنده جایزه',
      'یک سریال مهیج و دیستوپیایی',
    ],
    ar: [
      'أريد فيلم غموض بنهاية غير متوقعة، ويفضل أن يكون جريمة.',
      'أفلام دراما إيرانية حائزة على جوائز',
      'مسلسل تشويق وغامض',
    ],
    en: [
      'I want a mystery movie with an unexpected ending, preferably crime.',
      'Award-winning Iranian drama movies',
      'An intense dystopian thriller series',
    ],
  }[language];

  const handleSend = (queryText?: string) => {
    const q = (queryText || inputQuery).trim();
    if (!q) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: Date.now(),
    };

    const intent = analyzeUserIntent(q);
    const catalog = catalogService.getAllMovies();

    let aiText = '';
    let recommendations: RankedRecommendation[] | undefined = undefined;
    let isEmptyCatalogNotice = false;

    if (catalog.length === 0) {
      isEmptyCatalogNotice = true;
      aiText =
        language === 'fa'
          ? 'کاتالوگ فیلم‌های FENZO در حال حاضر خالی است و هنوز متصل نشده است. از بخش «مدیریت کاتالوگ» می‌توانید داده‌های نمونه را وارد کنید.'
          : language === 'ar'
          ? 'كاتالوغ أفلام FENZO فارغ حالياً ولم يتم ربطه بعد. يمكنك استيراد بيانات تجريبية من قسم "إدارة الكاتالوغ".'
          : 'The FENZO movie catalog is currently empty and has not been connected yet. You can import sample records using the "Catalog Management" tool below.';
    } else {
      const matches = matchCatalogRecords(catalog, intent);
      recommendations = rankRecommendations(matches, intent);

      if (recommendations.length === 0) {
        aiText =
          language === 'fa'
            ? 'بر اساس جستجوی شما، فیلم یا سریالی در کاتالوگ یافت نشد. فیلترهای جستجو را تغییر دهید یا کاتالوگ را بررسی کنید.'
            : language === 'ar'
            ? 'بناءً على بحثك، لم يتم العثور على نتائج مطابقة في الكاتالوغ. جرب تعديل معايير البحث.'
            : 'Based on your search criteria, no matching movies or series were found in the current catalog. Try adjusting your query.';
      } else {
        aiText =
          language === 'fa'
            ? `تعداد ${recommendations.length} عنوان متناسب با سلیقه شما پیدا شد:`
            : language === 'ar'
            ? `تم العثور على ${recommendations.length} عنوان متطابق مع ذوقك:`
            : `Found ${recommendations.length} matching titles tailored to your request:`;
      }
    }

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: aiText,
      intent,
      recommendations,
      isEmptyCatalogNotice,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputQuery('');
  };

  const handleRunImport = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      const records = Array.isArray(parsed) ? parsed : [parsed];
      const result = catalogService.importCatalog(records);
      setImportResult(result);
      setCatalogStats(catalogService.getCatalogStats());
    } catch (err: any) {
      setImportResult({
        success: false,
        importedCount: 0,
        invalidCount: 1,
        errors: [{ row: 0, message: `Invalid JSON format: ${err.message}` }],
        duplicates: [],
      });
    }
  };

  const handleResetCatalog = () => {
    catalogService.resetCatalog();
    setCatalogStats(catalogService.getCatalogStats());
    setImportResult(null);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#12366A]/80">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFD000]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>FENZO AI · Intelligent Discovery</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
            {language === 'fa'
              ? 'جستجوی هوشمند و طبیعی فیلم'
              : language === 'ar'
              ? 'الاستكشاف الذكي والبحث الطبيعي'
              : 'Natural-Language Movie Discovery'}
          </h1>
          <p className="mt-2.5 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
            {language === 'fa'
              ? 'با هوش مصنوعی FENZO به زبان دلخواه خود گفتگو کنید و دقیقاً فیلم یا سریال مورد نظر خود را بیابید.'
              : language === 'ar'
              ? 'تحدث مع ذكاء FENZO الاصطناعي بلغتك المفضلة للعثور بدقة على ما تحب.'
              : 'Chat naturally in English, Arabic, or Persian to discover curated cinema tailored to your exact taste.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="fenzo-player-glass rounded-2xl px-4 py-2.5 text-xs">
            <span className="text-[#A9B6CA]">Catalog Status: </span>
            <span className="font-mono-tabular font-bold text-[#FFD000]">
              {catalogStats.totalMovies + catalogStats.totalSeries} titles
            </span>
          </div>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors cursor-pointer"
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>Catalog Management</span>
          </button>
        </div>
      </div>

      {/* Main Chat Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Chat Feed */}
        <div className="lg:col-span-8 space-y-6">
          <div className="fenzo-player-glass rounded-3xl p-5 sm:p-6 min-h-[480px] max-h-[680px] overflow-y-auto space-y-6 flex flex-col">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-lg ${
                    msg.sender === 'user'
                      ? 'bg-[#FFD000] text-[#081A38] font-medium rounded-br-none'
                      : 'bg-[#081A38] text-[#F8FAFC] ring-1 ring-[#12366A] rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Extracted Intent Filters */}
                  {msg.intent && (
                    <div className="mt-3 pt-3 border-t border-[#12366A]/80 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="text-[#FFD000] font-semibold">Extracted Filters:</span>
                      {msg.intent.contentType && (
                        <span className="rounded bg-[#050B16] px-2 py-0.5 font-mono-tabular text-[#FFEB38]">
                          type: {msg.intent.contentType}
                        </span>
                      )}
                      {msg.intent.genres.map((g) => (
                        <span key={g} className="rounded bg-[#050B16] px-2 py-0.5 font-mono-tabular text-[#A9B6CA]">
                          genre: {g}
                        </span>
                      ))}
                      {msg.intent.releaseYear && (
                        <span className="rounded bg-[#050B16] px-2 py-0.5 font-mono-tabular text-[#A9B6CA]">
                          year: {msg.intent.releaseYear}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Recommendations */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-4 space-y-3 pt-3 border-t border-[#12366A]/80">
                      {msg.recommendations.map((rec) => (
                        <div
                          key={rec.movie.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#050B16] p-3 ring-1 ring-[#12366A]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={rec.movie.poster}
                              alt={tText(rec.movie.title, language)}
                              className="h-14 w-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-[11px] text-[#FFD000]">
                                <span>Match Score: {rec.score}%</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">{rec.movie.releaseYear}</span>
                              </div>
                              <h4 className="font-semibold text-xs sm:text-sm text-[#F8FAFC] truncate">
                                {tText(rec.movie.title, language)}
                              </h4>
                              <p className="text-[11px] text-[#A9B6CA] truncate">
                                {rec.reasons.join(' · ')}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenDetails({
                                  id: rec.movie.id,
                                  type: rec.movie.contentType,
                                  region: 'international',
                                  originalTitle: rec.movie.originalTitle,
                                  title: rec.movie.title,
                                  tagline: { en: '', ar: '', fa: '' },
                                  synopsis: rec.movie.description,
                                  year: rec.movie.releaseYear,
                                  durationMinutes: rec.movie.durationMinutes,
                                  rating: rec.movie.rating,
                                  imdbScore: rec.movie.rating,
                                  quality: '4K HDR',
                                  genres: rec.movie.genres,
                                  poster: rec.movie.poster,
                                  backdrop: rec.movie.backdrop,
                                  director: rec.movie.directors[0] || { en: '', ar: '' },
                                  cast: rec.movie.cast,
                                  accentHue: '#FFD000',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] transition-colors cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onPlay({
                                  id: rec.movie.id,
                                  type: rec.movie.contentType,
                                  region: 'international',
                                  originalTitle: rec.movie.originalTitle,
                                  title: rec.movie.title,
                                  tagline: { en: '', ar: '', fa: '' },
                                  synopsis: rec.movie.description,
                                  year: rec.movie.releaseYear,
                                  durationMinutes: rec.movie.durationMinutes,
                                  rating: rec.movie.rating,
                                  imdbScore: rec.movie.rating,
                                  quality: '4K HDR',
                                  genres: rec.movie.genres,
                                  poster: rec.movie.poster,
                                  backdrop: rec.movie.backdrop,
                                  director: rec.movie.directors[0] || { en: '', ar: '' },
                                  cast: rec.movie.cast,
                                  accentHue: '#FFD000',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#FFD000] text-xs font-bold text-[#081A38] hover:brightness-105 transition-all cursor-pointer"
                            >
                              Watch
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Input Box */}
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder={
                language === 'fa'
                  ? 'مثال: یه فیلم معمایی یا درام جنایی...'
                  : language === 'ar'
                  ? 'مثال: فيلم غموض أو جريمة...'
                  : 'Describe what you want to watch...'
              }
              className="flex-1 min-h-[50px] rounded-2xl bg-[#081A38] px-4 text-xs sm:text-sm text-[#F8FAFC] ring-1 ring-[#12366A] focus:outline-none focus:ring-[#FFD000]"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-2xl bg-[#FFD000] hover:bg-[#FFEB38] text-xs sm:text-sm font-bold text-[#081A38] shadow-lg transition-all cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </div>
        </div>

        {/* Sidebar: Suggested Prompts & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <div className="fenzo-player-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#FFD000]">
              Suggested Prompts
            </h3>
            <div className="space-y-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="flex w-full items-center justify-between rounded-xl bg-[#050B16] p-3 text-start text-xs text-[#A9B6CA] hover:bg-[#12366A] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
                >
                  <span className="truncate">{prompt}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="fenzo-player-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#FFD000]">
              Catalog Architecture
            </h3>
            <div className="space-y-3 text-xs text-[#A9B6CA]">
              <div className="flex justify-between">
                <span>Total Movies:</span>
                <span className="font-mono-tabular text-[#F8FAFC]">{catalogStats.totalMovies}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Series:</span>
                <span className="font-mono-tabular text-[#F8FAFC]">{catalogStats.totalSeries}</span>
              </div>
              <div className="flex justify-between">
                <span>Verified Records:</span>
                <span className="font-mono-tabular text-[#FFEB38]">{catalogStats.verifiedCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Imported:</span>
                <span className="font-mono-tabular text-[#A9B6CA]">
                  {catalogStats.lastImportedAt ? new Date(catalogStats.lastImportedAt).toLocaleDateString() : 'Never'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="w-full mt-2 min-h-[42px] rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] transition-colors cursor-pointer"
            >
              Open Import Tool
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Import Modal */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B16]/90 backdrop-blur-md p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#081A38] to-[#050B16] p-6 sm:p-8 shadow-2xl ring-1 ring-[#FFD000]/30 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-[#F8FAFC]">
                Development Catalog JSON Importer
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#050B16] text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A]"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#A9B6CA] leading-relaxed">
              Paste standard FENZO movie JSON records below to populate the catalog foundation. Records are validated for required fields and duplicate IDs.
            </p>

            <textarea
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              rows={10}
              className="w-full rounded-2xl bg-[#050B16] p-4 font-mono-tabular text-xs text-[#F8FAFC] ring-1 ring-[#12366A] focus:outline-none focus:ring-[#FFD000]"
            />

            {importResult && (
              <div
                className={`rounded-2xl p-4 text-xs ${
                  importResult.success ? 'bg-emerald-950/40 ring-1 ring-emerald-500/40 text-emerald-300' : 'bg-rose-950/40 ring-1 ring-rose-500/40 text-rose-300'
                }`}
              >
                <div className="font-semibold">
                  {importResult.success ? 'Import successful!' : 'Import completed with warnings/errors'}
                </div>
                <div className="mt-1">
                  Imported: {importResult.importedCount} · Invalid: {importResult.invalidCount}
                </div>
                {importResult.errors.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[11px] opacity-90 max-h-24 overflow-y-auto">
                    {importResult.errors.map((err, i) => (
                      <li key={i}>Row {err.row}: {err.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleResetCatalog}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-xs font-medium text-rose-200 ring-1 ring-rose-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Catalog</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const jsonStr = catalogService.exportCatalogJson();
                    const blob = new Blob([jsonStr], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'fenzo-catalog-export.json';
                    a.click();
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#081A38] hover:bg-[#12366A] text-xs font-semibold text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleRunImport}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-5 rounded-xl bg-[#FFD000] hover:bg-[#FFEB38] text-xs font-bold text-[#081A38] transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Validate & Import</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
