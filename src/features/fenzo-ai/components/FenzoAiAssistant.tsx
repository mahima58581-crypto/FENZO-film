import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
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

  useEffect(() => {
    if (!importModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImportModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [importModalOpen]);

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
    <div className="fenzo-shell py-8 sm:py-12 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#3E414A] dark:text-[#70E000]">
            <AppIcon name="ui.ai" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
            <span>FENZO AI · Intelligent Discovery</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
            {language === 'fa'
              ? 'جستجوی هوشمند و طبیعی فیلم'
              : language === 'ar'
              ? 'الاستكشاف الذكي والبحث الطبيعي'
              : 'Natural-Language Movie Discovery'}
          </h1>
          <p className="mt-2.5 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
            {language === 'fa'
              ? 'با هوش مصنوعی FENZO به زبان دلخواه خود گفتگو کنید و دقیقاً فیلم یا سریال مورد نظر خود را بیابید.'
              : language === 'ar'
              ? 'تحدث مع ذكاء FENZO الاصطناعي بلغتك المفضلة للعثور بدقة على ما تحب.'
              : 'Chat naturally in English, Arabic, or Persian to discover curated cinema tailored to your exact taste.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="fenzo-player-glass rounded-2xl px-4 py-2.5 text-xs">
            <span className="text-[#555E58] dark:text-[#9D9FA8]">Catalog Status: </span>
            <span className="font-mono-tabular font-bold text-[#3E414A] dark:text-[#70E000]">
              {catalogStats.totalMovies + catalogStats.totalSeries} titles
            </span>
          </div>
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs"
          >
            <AppIcon name="ui.database" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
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
                      ? 'bg-[#141815] text-white dark:bg-[#3E414A] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/60 font-medium rounded-ee-none'
                      : 'fenzo-surface text-[#101114] dark:text-[#F5F5F7] rounded-es-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Extracted Intent Filters */}
                  {msg.intent && (
                    <div className="mt-3 pt-3 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="text-[#3E414A] dark:text-[#70E000] font-semibold">Extracted Filters:</span>
                      {msg.intent.contentType && (
                        <span className="rounded bg-[#F4F6F5] dark:bg-[#101114] px-2 py-0.5 font-mono-tabular text-[#2D6200] dark:text-[#70E000]">
                          type: {msg.intent.contentType}
                        </span>
                      )}
                      {msg.intent.genres.map((g) => (
                        <span key={g} className="rounded bg-[#F4F6F5] dark:bg-[#101114] px-2 py-0.5 font-mono-tabular text-[#141815]/90 dark:text-[#F5F5F7]/90">
                          genre: {g}
                        </span>
                      ))}
                      {msg.intent.releaseYear && (
                        <span className="rounded bg-[#F4F6F5] dark:bg-[#101114] px-2 py-0.5 font-mono-tabular text-[#141815]/90 dark:text-[#F5F5F7]/90">
                          year: {msg.intent.releaseYear}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Recommendations */}
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-4 space-y-3 pt-3 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
                      {msg.recommendations.map((rec) => (
                        <div
                          key={rec.movie.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#F4F6F5] dark:bg-[#101114] p-3 ring-1 ring-[#9D9FA8]/25"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <MediaImage
                              src={rec.movie.poster}
                              alt={tText(rec.movie.title, language)}
                              titleFallback={tText(rec.movie.title, language)}
                              className="h-14 w-10 rounded-lg shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-[11px] text-[#2D6200] dark:text-[#70E000]">
                                <span>Match Score: {rec.score}%</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">{rec.movie.releaseYear}</span>
                              </div>
                              <h4 className="font-semibold text-xs sm:text-sm text-[#141815] dark:text-[#F5F5F7] truncate">
                                {tText(rec.movie.title, language)}
                              </h4>
                              <p className="text-[11px] text-[#555E58] dark:text-[#9D9FA8] truncate">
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
                                  accentHue: '#3E414A',
                                })
                              }
                              className="fenzo-btn fenzo-btn-secondary min-h-[32px] px-3 py-1.5 text-xs"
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
                                  accentHue: '#3E414A',
                                })
                              }
                              className="fenzo-btn fenzo-btn-play min-h-[32px] px-3 py-1.5 text-xs"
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
              className="fenzo-input flex-1 min-h-[50px] rounded-2xl px-4 text-xs sm:text-sm"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              className="fenzo-btn fenzo-btn-primary min-h-[50px] px-6 text-xs sm:text-sm"
            >
              <AppIcon name="party.send" size="xs" />
              <span>Send</span>
            </button>
          </div>
        </div>

        {/* Sidebar: Suggested Prompts & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <div className="fenzo-player-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#141815] dark:text-[#F5F5F7]">
              Suggested Prompts
            </h3>
            <div className="space-y-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="fenzo-btn fenzo-btn-secondary w-full !justify-between p-3 text-start text-xs"
                >
                  <span className="truncate">{prompt}</span>
                  <AppIcon name="ui.chevronRight" size="xs" className="fenzo-btn-arrow shrink-0 rtl:rotate-180" />
                </button>
              ))}
            </div>
          </div>

          <div className="fenzo-player-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#141815] dark:text-[#F5F5F7]">
              Catalog Architecture
            </h3>
            <div className="space-y-3 text-xs text-[#555E58] dark:text-[#9D9FA8]">
              <div className="flex justify-between">
                <span>Total Movies:</span>
                <span className="font-mono-tabular text-[#141815] dark:text-[#F5F5F7]">{catalogStats.totalMovies}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Series:</span>
                <span className="font-mono-tabular text-[#141815] dark:text-[#F5F5F7]">{catalogStats.totalSeries}</span>
              </div>
              <div className="flex justify-between">
                <span>Verified Records:</span>
                <span className="font-mono-tabular text-[#2D6200] dark:text-[#70E000]">{catalogStats.verifiedCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Imported:</span>
                <span className="font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
                  {catalogStats.lastImportedAt ? new Date(catalogStats.lastImportedAt).toLocaleDateString() : 'Never'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="fenzo-btn fenzo-btn-primary w-full mt-2 min-h-[42px] text-xs"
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
          className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="fenzo-modal-panel w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
                Development Catalog JSON Importer
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label="Close"
                className="fenzo-btn fenzo-btn-icon h-9 w-9"
              >
                <AppIcon name="ui.close" size="xs" />
              </button>
            </div>

            <p className="text-xs text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
              Paste standard FENZO movie JSON records below to populate the catalog foundation. Records are validated for required fields and duplicate IDs.
            </p>

            <textarea
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              rows={10}
              className="fenzo-input w-full rounded-2xl p-4 font-mono-tabular text-xs"
            />

            {importResult && (
              <div
                className={`rounded-2xl p-4 text-xs ${
                  importResult.success
                    ? 'bg-[#3E414A]/15 ring-1 ring-[#9D9FA8]/45 text-[#101114] dark:text-[#70E000]'
                    : 'bg-white dark:bg-[#191A1F] ring-1 ring-[#70E000]/50 text-[#141815] dark:text-[#F5F5F7]'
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
                className="fenzo-btn fenzo-btn-destructive min-h-[40px] px-4 text-xs"
              >
                <AppIcon name="ui.reset" size={14} />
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
                  className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 text-xs"
                >
                  <AppIcon name="ui.download" size={14} stateMotion="download" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleRunImport}
                  className="fenzo-btn fenzo-btn-primary min-h-[40px] px-5 text-xs"
                >
                  <AppIcon name="ui.upload" size={14} />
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
