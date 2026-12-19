import React, { useEffect, useRef, useState } from 'react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { Person, PersonDepartment } from '../models/castModel';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY, getDepartmentLabel } from '../utils/castCopy';
import { PersonPortrait } from './PersonPortrait';

interface PersonSearchBarProps {
  language: Language;
  query: string;
  departmentFilter: PersonDepartment | 'all';
  onQueryChange: (next: string) => void;
  onDepartmentChange: (next: PersonDepartment | 'all') => void;
  onSelectPerson: (personId: string) => void;
}

const DEPARTMENT_TABS: (PersonDepartment | 'all')[] = [
  'all',
  'Acting',
  'Directing',
  'Writing',
  'Producing',
  'Composing',
];

export const PersonSearchBar: React.FC<PersonSearchBarProps> = ({
  language,
  query,
  departmentFilter,
  onQueryChange,
  onDepartmentChange,
  onSelectPerson,
}) => {
  const copy = CAST_EXPLORER_COPY[language];
  const isRtl = isRtlLanguage(language);
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions: Person[] =
    query.trim().length > 0 ? castService.getAutocompleteSuggestions(query, 6) : [];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const showDropdown = focused && query.trim().length > 0;

  return (
    <div ref={containerRef} className="space-y-4">
      <div className="relative">
        <AppIcon
          name="nav.search"
          size="xs"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-4 text-[#52555E] dark:text-[#92999A]"
        />
        <input
          type="search"
          value={query}
          onFocus={() => setFocused(true)}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setFocused(false);
            } else if (e.key === 'Enter' && suggestions.length === 1) {
              setFocused(false);
              onSelectPerson(suggestions[0].id);
            }
          }}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="w-full rounded-2xl bg-white dark:bg-[#191D1F] ps-11 pe-11 py-3.5 text-sm sm:text-base text-[#101114] dark:text-[#F5F7F5] placeholder:text-[#555E58] dark:placeholder:text-[#92999A] border border-[#191A1F]/15 dark:border-white/10 focus:outline-none focus:border-[#70E000] focus:ring-2 focus:ring-[#70E000]/25 transition-all"
        />
        {query.trim().length > 0 && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label={copy.clearSearch}
            className="absolute top-1/2 -translate-y-1/2 end-3 flex h-8 w-8 items-center justify-center rounded-lg text-[#555E58] dark:text-[#92999A] hover:text-[#101114] dark:hover:text-[#F5F7F5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <AppIcon name="ui.close" size="xs" />
          </button>
        )}

        {/* Live Autocomplete Dropdown */}
        {showDropdown && (
          <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/15 dark:border-white/12 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]">
            <div className="px-4 py-2 border-b border-[#191A1F]/10 dark:border-white/[0.08] text-[11px] font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#92999A]">
              {copy.suggestionsLabel}
            </div>
            {suggestions.length > 0 ? (
              <div className="divide-y divide-[#191A1F]/8 dark:divide-white/[0.06] max-h-[340px] overflow-y-auto">
                {suggestions.map((person) => {
                  const name = tText(person.name, language);
                  const dept = getDepartmentLabel(person.knownForDepartment, language);
                  const works = castService.getUniqueWorksCount(person);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => {
                        setFocused(false);
                        onSelectPerson(person.id);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start hover:bg-[#111412]/5 dark:hover:bg-[#202426] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F4F6F5] dark:bg-[#101213]">
                          <PersonPortrait
                            src={person.profileImage}
                            alt={name}
                            nameFallback={name}
                            showSpotlightLighting={false}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] truncate transition-colors">
                            {name}
                          </p>
                          <p className="text-xs text-[#52555E] dark:text-[#92999A] truncate">
                            {dept}
                            {person.nationality ? ` · ${tText(person.nationality, language)}` : ''}
                            {` · ${works} ${works === 1 ? copy.singleWorkSuffix : copy.worksCountSuffix}`}
                          </p>
                        </div>
                      </div>
                      <AppIcon name={isRtl ? 'ui.back' : 'ui.forward'} size="xs" className="shrink-0 text-[#555E58] dark:text-[#92999A] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000]" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-4 py-5 text-center text-xs text-[#555E58] dark:text-[#92999A]">
                {copy.noResultsTitle}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Profession Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {DEPARTMENT_TABS.map((dept) => {
          const active = departmentFilter === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => onDepartmentChange(dept)}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-[#70E000] text-[#101213] shadow-[0_8px_22px_-8px_rgba(112,224,0,0.65)]'
                  : 'bg-white dark:bg-[#191D1F] text-[#191A1F] dark:text-[#92999A] border border-[#191A1F]/12 dark:border-white/[0.08] hover:border-[#70E000]/45 hover:text-[#101114] dark:hover:text-[#F5F7F5]'
              }`}
            >
              {copy.departments[dept]}
            </button>
          );
        })}
      </div>
    </div>
  );
};
