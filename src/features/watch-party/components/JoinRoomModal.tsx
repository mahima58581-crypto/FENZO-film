import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ChevronRight,
  Crown,
  KeyRound,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useWatchParty } from '../hooks/useWatchParty';
import { JoinRoomErrorCode, JoinRoomPreview, WatchPartyRoom } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { ParticipantAvatar } from './ParticipantAvatar';

interface JoinRoomModalProps {
  isOpen: boolean;
  language: Language;
  initialInput?: string;
  onClose: () => void;
}

const DEMO_SCENARIOS = [
  { code: 'FNZ-7421', tag: 'Dune · Live' },
  { code: 'FNZ-8814', tag: 'Severance · Lobby' },
  { code: 'FNZ-9002', tag: 'Full Room' },
  { code: 'FNZ-1104', tag: 'Expired' },
];

export const JoinRoomModal: React.FC<JoinRoomModalProps> = ({
  isOpen,
  language,
  initialInput = '',
  onClose,
}) => {
  const copy = WATCH_PARTY_COPY[language].join;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const { validateInvite, joinRoom } = useWatchParty();
  const prefersReduced = useReducedMotion();

  const [codeInput, setCodeInput] = useState(initialInput);
  const [validating, setValidating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [preview, setPreview] = useState<JoinRoomPreview | null>(null);
  const [matchedRoom, setMatchedRoom] = useState<WatchPartyRoom | null>(null);
  const [errorCode, setErrorCode] = useState<JoinRoomErrorCode | null>(null);

  const runValidation = async (rawValue: string) => {
    setValidating(true);
    setErrorCode(null);
    setPreview(null);
    setMatchedRoom(null);
    try {
      const res = await validateInvite(rawValue);
      if (res.valid && res.preview && res.room) {
        setPreview(res.preview);
        setMatchedRoom(res.room);
      } else {
        setErrorCode(res.errorCode ?? 'not_found');
      }
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setCodeInput(initialInput);
    setPreview(null);
    setMatchedRoom(null);
    setErrorCode(null);
    if (initialInput.trim()) {
      void runValidation(initialInput);
    }
  }, [isOpen, initialInput]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleJoin = async () => {
    if (!matchedRoom) return;
    setJoining(true);
    setErrorCode(null);
    try {
      await joinRoom(matchedRoom.id, matchedRoom.inviteToken);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unauthorized';
      if (msg === 'full' || msg === 'expired' || msg === 'unavailable' || msg === 'unauthorized') {
        setErrorCode(msg);
      } else {
        setErrorCode('not_found');
      }
    } finally {
      setJoining(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-wp-panel-gold relative w-full max-w-xl overflow-hidden my-auto"
      >
        <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />

        <div className="p-5 sm:p-7 max-h-[88vh] overflow-y-auto no-scrollbar">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#70E000]">
                {commonCopy.brandTag}
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-black text-[#F5F7F5]">
                {copy.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#92999A]">{copy.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={commonCopy.close}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-white/12 bg-[#111416] text-[#92999A] hover:border-[#70E000]/50 hover:text-[#F5F7F5] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runValidation(codeInput);
            }}
            className="mt-5 space-y-3"
          >
            <label htmlFor="wp-join-code" className="block text-xs font-bold text-[#F5F7F5]">
              {copy.inputLabel}
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <KeyRound
                  className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#70E000]"
                  aria-hidden="true"
                />
                <input
                  id="wp-join-code"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={copy.inputPlaceholder}
                  className="fenzo-wp-input ps-10 pe-3.5 py-2.5 text-sm font-mono-tabular"
                />
              </div>
              <button
                type="submit"
                disabled={validating}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-white/15 bg-[#202527] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#F5F7F5] hover:border-[#70E000]/55 hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4 text-[#70E000]" aria-hidden="true" />
                <span>{validating ? copy.validatingCta : copy.validateCta}</span>
              </button>
            </div>

            {/* Quick demo scenarios */}
            <div className="pt-1">
              <p className="text-[11px] font-semibold text-[#92999A] mb-2">
                {copy.quickTestLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_SCENARIOS.map((sc) => (
                  <button
                    key={sc.code}
                    type="button"
                    onClick={() => {
                      setCodeInput(sc.code);
                      void runValidation(sc.code);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[9px] border border-white/10 bg-[#111416] px-2.5 py-1.5 text-[11px] font-mono-tabular text-[#F5F7F5] hover:border-[#70E000]/45 transition-colors cursor-pointer"
                  >
                    <span>{sc.code}</span>
                    <span className="text-[#92999A]">·</span>
                    <span className="text-[#70E000]">{sc.tag}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Error State */}
          {errorCode && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-[12px] bg-[#181C1E] border border-[#70E000]/55 p-4 text-xs sm:text-sm text-[#F5F7F5]"
            >
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#70E000]" aria-hidden="true" />
              <p className="font-bold">{copy.errors[errorCode]}</p>
            </div>
          )}

          {/* Verified Room Preview */}
          {preview && matchedRoom && (
            <div className="mt-5 rounded-[14px] bg-[#111416]/95 border border-[#70E000]/35 p-4 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                <span className="text-[11px] font-bold tracking-wide text-[#92999A]">
                  {copy.previewTitle}
                </span>
                <span className="font-mono-tabular text-xs font-extrabold text-[#70E000]">
                  {preview.code}
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="h-24 w-16 shrink-0 overflow-hidden rounded-[9px] border border-[#70E000]/40 bg-[#0B0D0E]">
                  <MediaImage
                    src={preview.media.poster}
                    alt={tText(preview.media.title, language)}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-[#F5F7F5] truncate">
                    {preview.roomName}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#70E000] truncate">
                    {tText(preview.media.title, language)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#92999A]">
                    <span className="inline-flex items-center gap-1">
                      <Crown className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
                      {copy.hostedBy} <strong className="text-[#F5F7F5]">{preview.hostName}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{copy.statusLabels[preview.status]}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-[#F5F7F5] font-mono-tabular">
                    <Users className="h-3.5 w-3.5 text-[#70E000]" aria-hidden="true" />
                    <span>
                      {preview.currentParticipants}/{preview.maxCapacity} {commonCopy.participantsLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#92999A]">
                      {preview.availableSeats} {commonCopy.seatsAvailable}
                    </span>
                  </div>
                </div>
              </div>

              {/* Participant preview strip */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {matchedRoom.participants.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#181C1E] border border-white/10 px-2 py-1 text-[11px] text-[#F5F7F5]"
                  >
                    <ParticipantAvatar
                      name={p.name}
                      avatarUrl={p.avatarUrl}
                      isHost={p.role === 'host'}
                      isOnline={p.isOnline}
                      size="sm"
                    />
                    <span className="max-w-[96px] truncate">{p.name}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[11px] border border-white/14 bg-[#181C1E] px-4 py-2 text-xs font-bold text-[#F5F7F5] hover:border-white/30 cursor-pointer"
                >
                  {commonCopy.cancel}
                </button>
                <button
                  type="button"
                  disabled={joining}
                  onClick={() => void handleJoin()}
                  className="fenzo-wp-launch-btn inline-flex items-center justify-center gap-2 rounded-[11px] px-5 py-2.5 text-xs sm:text-sm font-black cursor-pointer"
                >
                  <span>{joining ? copy.joiningCta : copy.joinNowCta}</span>
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
