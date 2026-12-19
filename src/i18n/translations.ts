import { GenreId, Language } from '../types/streaming';

export const GENRE_LABELS: Record<
  GenreId,
  { en: string; ar: string; fa: string; descriptionEn: string; descriptionAr: string; descriptionFa: string }
> = {
  action: {
    en: 'Action',
    ar: 'أكشن',
    fa: 'اکشن',
    descriptionEn: 'High-stakes pursuits, tactical precision, and visceral choreography.',
    descriptionAr: 'مطاردات مشوقة وإخراج حركي عالي الدقة.',
    descriptionFa: 'تعقیب‌وگریزهای نفس‌گیر، دقت تاکتیکی و کارگردانی پرشتاب.',
  },
  drama: {
    en: 'Drama',
    ar: 'دراما',
    fa: 'درام',
    descriptionEn: 'Intimate character studies and unforgettable human portraits.',
    descriptionAr: 'حكايات إنسانية عميقة وأداء تمثيلي استثنائي.',
    descriptionFa: 'داستان‌های عمیق انسانی و بازی‌های ماندگار.',
  },
  comedy: {
    en: 'Comedy',
    ar: 'كوميديا',
    fa: 'کمدی',
    descriptionEn: 'Sharp wit, deadpan satire, and smart modern storytelling.',
    descriptionAr: 'مفارقات ذكية وروح دعابة عصرية راقية.',
    descriptionFa: 'طنز هوشمندانه، موقعیت‌های ظریف و روایت مدرن.',
  },
  horror: {
    en: 'Horror',
    ar: 'رعب',
    fa: 'ترسناک',
    descriptionEn: 'Atmospheric dread, psychological tension, and dark mysteries.',
    descriptionAr: 'غموض نفسي وأجواء تشويق حابسة للأنفاس.',
    descriptionFa: 'دلهره اتمسفریک، تنش روانی و رازهای تاریک.',
  },
  thriller: {
    en: 'Thriller',
    ar: 'إثارة',
    fa: 'هیجان‌انگیز',
    descriptionEn: 'Noir conspiracies, razor-sharp suspense, and moral labyrinths.',
    descriptionAr: 'مؤامرات متشابكة وإيقاع متصاعد من الترقب.',
    descriptionFa: 'توطئه‌های نوآر، تعلیق نفس‌گیر و هزارتوهای اخلاقی.',
  },
  adventure: {
    en: 'Adventure',
    ar: 'مغامرة',
    fa: 'ماجراجویی',
    descriptionEn: 'Monumental expeditions across uncharted horizons.',
    descriptionAr: 'رحلات ملحمية واستكشافات في عوالم غير مألوفة.',
    descriptionFa: 'سفرهای حماسی در افق‌های ناشناخته.',
  },
  'sci-fi': {
    en: 'Sci-Fi',
    ar: 'خيال علمي',
    fa: 'علمی‌تخیلی',
    descriptionEn: 'Speculative futures, orbital frontiers, and luminous worlds.',
    descriptionAr: 'آفاق مستقبلية وعوالم كونية متقنة البناء.',
    descriptionFa: 'آینده‌های شگفت‌انگیز، ایستگاه‌های مداری و جهان‌های درخشان.',
  },
  romance: {
    en: 'Romance',
    ar: 'رومانسي',
    fa: 'عاشقانه',
    descriptionEn: 'Tender encounters, longing, and timeless emotional resonance.',
    descriptionAr: 'مشاعر صادقة ولقاءات لا تُنسى عبر الزمن.',
    descriptionFa: 'احساسات ناب، دیدارهای به‌یادماندنی و پیوندهای ماندگار.',
  },
  documentary: {
    en: 'Documentary',
    ar: 'وثائقي',
    fa: 'مستند',
    descriptionEn: 'Real-world investigations, artistry, and untold archives.',
    descriptionAr: 'تحقيقات واقعية وسجلات بصرية نادرة.',
    descriptionFa: 'پژوهش‌های واقعی، هنر سینما و آرشیوهای ناگفته.',
  },
  animation: {
    en: 'Animation',
    ar: 'رسوم متحركة',
    fa: 'انیمیشن',
    descriptionEn: 'Hand-crafted visual poetry and imaginative realms.',
    descriptionAr: 'عالم بصري مرسوم بعناية وخيال بلا حدود.',
    descriptionFa: 'شعر بصری دست‌ساز و سرزمین‌های خیال‌انگیز.',
  },
  fantasy: {
    en: 'Fantasy',
    ar: 'فانتازيا',
    fa: 'فانتزی',
    descriptionEn: 'Mythic sky-citadels, arcane worlds, and enchanted odysseys.',
    descriptionAr: 'عوالم أسطورية وقلاع سماوية ومغامرات ساحرة.',
    descriptionFa: 'سرزمین‌های اسطوره‌ای، دژهای آسمانی و حماسه‌های جادویی.',
  },
  crime: {
    en: 'Crime',
    ar: 'جريمة',
    fa: 'جنایی',
    descriptionEn: 'Rain-soaked investigations, syndicate ledgers, and noir justice.',
    descriptionAr: 'تحقيقات بوليسية مظلمة وسجلات عصابات غامضة.',
    descriptionFa: 'پرونده‌های پلیسی، شبکه‌های جنایی و نئونوآر بارانی.',
  },
  historical: {
    en: 'Historical',
    ar: 'تاريخي',
    fa: 'تاریخی',
    descriptionEn: 'Ancient Silk Road citadels, timeless empires, and living heritage.',
    descriptionAr: 'حقب تاريخية خالدة وقلاع أثرية وملاحم الحضارات.',
    descriptionFa: 'دژهای باستانی جاده ابریشم، تاریخ باشکوه و میراث کهن.',
  },
  family: {
    en: 'Family',
    ar: 'عائلي',
    fa: 'خانوادگی',
    descriptionEn: 'Heartwarming cinema crafted to share across every generation.',
    descriptionAr: 'حكايات دافئة ومغامرات ممتعة لجميع أفراد العائلة.',
    descriptionFa: 'آثار گرم و صمیمی مناسب تماشای جمعی همه اعضای خانواده.',
  },
  mystery: {
    en: 'Mystery',
    ar: 'غموض',
    fa: 'معمایی',
    descriptionEn: 'Unindexed reels, coded ciphers, and midnight revelations.',
    descriptionAr: 'شيفرات سرية وألغاز محيرة وتكشّف الحقائق في الظلام.',
    descriptionFa: 'معماهای سر‌به‌مهر، رمزگشایی‌ها و کشف حقیقت در نیمه‌شب.',
  },
  war: {
    en: 'War',
    ar: 'حرب',
    fa: 'جنگی',
    descriptionEn: 'Monumental historical fronts, survival, and human resilience.',
    descriptionAr: 'ملاحم تاريخية وصراعات إنسانية خالدة في جبهات القتال.',
    descriptionFa: 'حماسه‌های تاریخی، نبردهای ماندگار و پایداری انسان در دل جنگ.',
  },
};

export const UI_COPY: Record<
  Language,
  {
    nav: {
      home: string;
      discovery: string;
      releaseCalendar: string;
      movies: string;
      series: string;
      categories: string;
      clips: string;
      newReleases: string;
      collections: string;
      search: string;
      searchPlaceholder: string;
      watchlist: string;
      profile: string;
      myAccount: string;
      myFavorites: string;
      continueWatching: string;
      settings: string;
      signOut: string;
      login: string;
      subscribe: string;
      menu: string;
    };
    splash: {
      tagline: string;
      enter: string;
    };
    home: {
      featuredLabel: string;
      exclusiveLabel: string;
      exclusiveSubtitle: string;
      watchNow: string;
      watchTrailer: string;
      moreInfo: string;
      addWatchlist: string;
      inWatchlist: string;
      details: string;
      quickCategoriesTitle: string;
      trendingNow: string;
      trendingTag: string;
      mostPopular: string;
      newReleases: string;
      newTag: string;
      popularSeries: string;
      continueWatching: string;
      internationalMovies: string;
      arabicLocalContent: string;
      recommendedForYou: string;
      genreCollectionsTitle: string;
      genreCollectionsSubtitle: string;
      finalDiscoveryTitle: string;
      finalDiscoverySubtitle: string;
      exploreFullLibrary: string;
      allGenres: string;
      resumeAt: string;
      film: string;
      series: string;
      seasonsCount: string;
      episodesCount: string;
      viewAll: string;
    };
    subscription: {
      kicker: string;
      title: string;
      subtitle: string;
      benefits: string[];
      plans: {
        id: 'standard' | 'cinema' | 'signature';
        name: string;
        cadence: string;
        price: string;
        detail: string;
        recommended?: boolean;
      }[];
      cta: string;
      activePlanLabel: string;
      activatedToast: string;
    };
    footer: {
      brandDesc: string;
      exploreTitle: string;
      supportTitle: string;
      appsTitle: string;
      exploreLinks: {
        movies: string;
        series: string;
        genres: string;
        newReleases: string;
        collections: string;
      };
      supportLinks: {
        faq: string;
        contact: string;
        help: string;
        terms: string;
        privacy: string;
      };
      appLinks: {
        android: string;
        ios: string;
        tv: string;
        desktop: string;
      };
      copyright: string;
      terms: string;
      privacy: string;
      supportModalDesc: Record<
        'faq' | 'contact' | 'help' | 'terms' | 'privacy' | 'android' | 'ios' | 'tv' | 'desktop',
        { title: string; body: string }
      >;
    };
    details: {
      back: string;
      originalTitleLabel: string;
      watchMovie: string;
      watchEpisode: string;
      resumeEpisode: string;
      trailerPreview: string;
      trailerSectionTitle: string;
      trailerSectionDesc: string;
      readMore: string;
      showLess: string;
      castAndCrew: string;
      director: string;
      seasons: string;
      season: string;
      episodes: string;
      episodePrefix: string;
      similarMovies: string;
      similarSeries: string;
      relatedContent: string;
      min: string;
    };
    search: {
      title: string;
      placeholder: string;
      suggestions: string;
      popularSearches: string;
      trendingTitles: string;
      searchHistory: string;
      clearHistory: string;
      filterType: string;
      filterYear: string;
      filterGenre: string;
      allTypes: string;
      moviesOnly: string;
      seriesOnly: string;
      allYears: string;
      olderYears: string;
      resultsCount: string;
      noResultsTitle: string;
      noResultsSubtitle: string;
      resetFilters: string;
    };
    categories: {
      title: string;
      moviesTitle: string;
      moviesSubtitle: string;
      seriesTitle: string;
      seriesSubtitle: string;
      subtitle: string;
      titlesCount: string;
      backToCategories: string;
      specialCollectionsTitle: string;
      specialCollectionsSubtitle: string;
      genresTitle: string;
      allTab: string;
      genresTab: string;
      collectionsTab: string;
      filterAll: string;
      filterMovies: string;
      filterSeries: string;
      sortTrending: string;
      sortNewest: string;
      sortTopRated: string;
      trendingInCategory: string;
      newestInCategory: string;
      loadMore: string;
      showingOf: string;
      emptyCategory: string;
    };
    clips: {
      pageTitle: string;
      feeds: {
        forYou: string;
        trending: string;
        movies: string;
        series: string;
        newClips: string;
      };
      kinds: {
        scene: string;
        trailer: string;
        highlight: string;
        interview: string;
        promo: string;
      };
      like: string;
      favorite: string;
      saved: string;
      share: string;
      shareCopied: string;
      details: string;
      watchFull: string;
      openSeries: string;
      mute: string;
      unmute: string;
      paused: string;
      tapHint: string;
      swipeHint: string;
      demoLabel: string;
      tapForSound: string;
      prevClip: string;
      nextClip: string;
      typeMovie: string;
      typeSeries: string;
      comments: string;
      playVideo: string;
      pauseVideo: string;
      loadingClip: string;
      videoError: string;
      retryVideo: string;
    };
    watchlist: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptySubtitle: string;
      exploreCinema: string;
      remove: string;
    };
    player: {
      playingTrailer: string;
      nextEpisode: string;
      subtitles: string;
      audio: string;
      quality: string;
      speed: string;
      off: string;
      english: string;
      arabic: string;
      french: string;
      original: string;
      close: string;
      fullscreen: string;
      exitFullscreen: string;
      mute: string;
      unmute: string;
      back10: string;
      forward10: string;
    };
    profile: {
      memberSince: string;
      tier: string;
      watchlistTab: string;
      continueTab: string;
      historyTab: string;
      quickPrefs: string;
      openSettings: string;
      clearHistory: string;
      emptyHistory: string;
      emptyContinue: string;
      languageLabel: string;
      subtitlesLabel: string;
      notificationsLabel: string;
      enabled: string;
      disabled: string;
    };
    settings: {
      title: string;
      subtitle: string;
      languageSection: string;
      interfaceLanguage: string;
      interfaceLanguageDesc: string;
      playbackSection: string;
      defaultQuality: string;
      autoplayNext: string;
      autoplayNextDesc: string;
      defaultSpeed: string;
      subtitlesAudioSection: string;
      defaultSubtitles: string;
      subtitleSize: string;
      preferredAudio: string;
      notificationsSection: string;
      newReleases: string;
      newReleasesDesc: string;
      continueReminders: string;
      continueRemindersDesc: string;
      recommendations: string;
      recommendationsDesc: string;
      experienceSection: string;
      replaySplash: string;
      replaySplashDesc: string;
      clearAllHistory: string;
      clearAllHistoryDesc: string;
      clearedToast: string;
      small: string;
      medium: string;
      large: string;
    };
    auth: {
      signInTab: string;
      registerTab: string;
      welcomeBack: string;
      createAccountTitle: string;
      subtitleSignIn: string;
      subtitleRegister: string;
      fullName: string;
      fullNamePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      password: string;
      passwordPlaceholder: string;
      signInCta: string;
      registerCta: string;
      signOut: string;
      switchAccount: string;
      signInButton: string;
      guestLabel: string;
      errorMissing: string;
      signedInToast: string;
      registeredToast: string;
    };
    notifications: {
      title: string;
      subtitle: string;
      markAllRead: string;
      empty: string;
      unreadLabel: string;
      watchTitle: string;
    };
    premiumPage: {
      brandName: string;
      tagline: string;
      heroKicker: string;
      heroHeadline: string;
      heroSubtitle: string;
      explorePlansCta: string;
      discoverBenefitsCta: string;
      plansKicker: string;
      plansTitle: string;
      plansSubtitle: string;
      plansPricingNotice: string;
      selectPlanCta: string;
      currentActiveLabel: string;
      popularLabel: string;
      bestValueLabel: string;
      comparisonKicker: string;
      comparisonTitle: string;
      comparisonSubtitle: string;
      comparisonFeatureHeader: string;
      includedText: string;
      benefitsKicker: string;
      benefitsTitle: string;
      benefitsSubtitle: string;
      trustKicker: string;
      trustTitle: string;
      trustSubtitle: string;
      faqKicker: string;
      faqTitle: string;
      faqSubtitle: string;
      finalHeadline: string;
      finalSubtitle: string;
      finalCta: string;
      checkout: {
        title: string;
        subtitle: string;
        summaryTitle: string;
        planLabel: string;
        durationLabel: string;
        qualityLabel: string;
        screensLabel: string;
        configuredTotalLabel: string;
        emailLabel: string;
        emailPlaceholder: string;
        paymentMethodLabel: string;
        methods: {
          card_gateway: string;
          card_gateway_desc: string;
          digital_wallet: string;
          digital_wallet_desc: string;
          direct_billing: string;
          direct_billing_desc: string;
        };
        promoLabel: string;
        promoPlaceholder: string;
        promoApply: string;
        promoNotice: string;
        termsAgree: string;
        submitCta: string;
        processingCta: string;
        previewActivateCta: string;
        cancelCta: string;
        providerBannerTitle: string;
        confirmedTitle: string;
        confirmedSubtitle: string;
        previewConfirmedToast: string;
        doneCta: string;
      };
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      discovery: 'For You',
      releaseCalendar: 'Calendar',
      movies: 'Movies',
      series: 'TV Series',
      categories: 'Categories',
      clips: 'Explore',
      newReleases: 'New Releases',
      collections: 'Collections',
      search: 'Search',
      searchPlaceholder: 'Search movies, series, cast...',
      watchlist: 'My List',
      profile: 'Account',
      myAccount: 'My Account',
      myFavorites: 'My Favorites',
      continueWatching: 'Continue Watching',
      settings: 'Settings',
      signOut: 'Sign Out',
      login: 'Sign In',
      subscribe: 'Subscribe',
      menu: 'Menu',
    },
    splash: {
      tagline: 'Your Cinema. Your World.',
      enter: 'Enter FENZO',
    },
    home: {
      featuredLabel: 'FENZO Featured Selection',
      exclusiveLabel: 'FENZO Originals',
      exclusiveSubtitle: 'Original studio productions crafted for 4K Dolby Vision screens.',
      watchNow: 'Watch Now',
      watchTrailer: 'Watch Trailer',
      moreInfo: 'More Info',
      addWatchlist: 'Add to My List',
      inWatchlist: 'In My List',
      details: 'Details',
      quickCategoriesTitle: 'Quick Discovery',
      trendingNow: 'Trending Now',
      trendingTag: 'Trending',
      mostPopular: 'Most Popular',
      newReleases: 'New Releases',
      newTag: 'New',
      popularSeries: 'Popular TV Series',
      continueWatching: 'Continue Watching',
      internationalMovies: 'International Movies',
      arabicLocalContent: 'Iranian & Arabic Cinema',
      recommendedForYou: 'Recommended For You',
      genreCollectionsTitle: 'Curated Collections',
      genreCollectionsSubtitle: 'Hand-picked cinema collections organized by mood and craft.',
      finalDiscoveryTitle: 'Explore the Complete FENZO Library',
      finalDiscoverySubtitle: 'Recommended films, original series, and curated cinema ready to stream in 4K HDR.',
      exploreFullLibrary: 'Browse Full Library',
      allGenres: 'All',
      resumeAt: 'left',
      film: 'Film',
      series: 'Series',
      seasonsCount: 'Seasons',
      episodesCount: 'Episodes',
      viewAll: 'View All',
    },
    subscription: {
      kicker: 'FENZO Membership',
      title: 'FENZO Premium 4K Cinema',
      subtitle: 'Stream original films, international series, and regional premieres with studio audio and bilingual subtitles.',
      benefits: [
        '4K Dolby Vision & HDR10+ mastering across every premiere',
        'Simultaneous playback on up to 4 screens across TV, web, and mobile',
        'Offline cinema downloads with bilingual Arabic & English subtitles',
        'Early access to FENZO Exclusive series and festival selections',
      ],
      plans: [
        {
          id: 'standard',
          name: 'Monthly Essential',
          cadence: '/ month',
          price: '$9.99',
          detail: 'Full 1080p HD catalog · 2 concurrent screens',
        },
        {
          id: 'cinema',
          name: 'Signature 4K',
          cadence: '/ month',
          price: '$14.99',
          detail: '4K Dolby Vision + Atmos · 4 concurrent screens',
          recommended: true,
        },
        {
          id: 'signature',
          name: 'Annual Archive',
          cadence: '/ year',
          price: '$129.00',
          detail: 'Full Signature 4K access · Save 28% annually',
        },
      ],
      cta: 'Start FENZO Membership',
      activePlanLabel: 'Active Plan',
      activatedToast: 'FENZO membership updated',
    },
    footer: {
      brandDesc: 'FENZO is an international cinematic streaming platform presenting acclaimed films, original series, and Arabic storytelling in 4K HDR.',
      exploreTitle: 'Explore',
      supportTitle: 'Support',
      appsTitle: 'Applications',
      exploreLinks: {
        movies: 'Movies',
        series: 'TV Series',
        genres: 'Genres',
        newReleases: 'New Releases',
        collections: 'Collections',
      },
      supportLinks: {
        faq: 'FAQ',
        contact: 'Contact Us',
        help: 'Help Center',
        terms: 'Terms & Conditions',
        privacy: 'Privacy Policy',
      },
      appLinks: {
        android: 'Android App',
        ios: 'iOS App',
        tv: 'Smart TV',
        desktop: 'Desktop',
      },
      copyright: '© 2026 FENZO. All rights reserved.',
      terms: 'Terms',
      privacy: 'Privacy',
      supportModalDesc: {
        faq: {
          title: 'Frequently Asked Questions',
          body: 'FENZO streams in up to 4K Dolby Vision with Dolby Atmos audio, bilingual Arabic/English interfaces, and offline downloads across mobile and smart TV devices.',
        },
        contact: {
          title: 'Contact FENZO Concierge',
          body: 'Reach our international viewer support team 24/7 at concierge@fenzocinema.com or through the Help Center.',
        },
        help: {
          title: 'FENZO Help Center',
          body: 'Manage playback fidelity, subtitle sizing, device pairing, and account security directly inside your FENZO Account & Settings pages.',
        },
        terms: {
          title: 'Terms & Conditions',
          body: 'FENZO streaming memberships grant personal, non-commercial access to our curated film and television library across authorized devices.',
        },
        privacy: {
          title: 'Privacy Policy',
          body: 'Your viewing history, watchlist, and playback preferences stay private to your FENZO profile and can be cleared at any time in Settings.',
        },
        android: {
          title: 'FENZO for Android',
          body: 'Stream in 4K HDR and download episodes for offline travel on Android phones and tablets running Android 10 or newer.',
        },
        ios: {
          title: 'FENZO for iOS & iPadOS',
          body: 'Native Dolby Vision playback, AirPlay, and Spatial Audio support designed for iPhone and iPad.',
        },
        tv: {
          title: 'FENZO for Smart TV',
          body: 'Dedicated theater interface for Apple TV, Android TV, LG webOS, and Samsung Tizen televisions.',
        },
        desktop: {
          title: 'FENZO Desktop Experience',
          body: 'Full 1440p/4K web and desktop cinema playback with keyboard shortcuts, multi-language subtitles, and instant resume.',
        },
      },
    },
    details: {
      back: 'Back',
      originalTitleLabel: 'Original Title',
      watchMovie: 'Watch Movie',
      watchEpisode: 'Watch Episode 1',
      resumeEpisode: 'Resume',
      trailerPreview: 'Watch Trailer',
      trailerSectionTitle: 'Official Trailer & Preview',
      trailerSectionDesc: 'Experience the full theatrical preview mastered in 4K HDR.',
      readMore: 'Read more',
      showLess: 'Show less',
      castAndCrew: 'Cast & Crew',
      director: 'Directed by',
      seasons: 'Seasons',
      season: 'Season',
      episodes: 'Episodes',
      episodePrefix: 'E',
      similarMovies: 'Similar Movies',
      similarSeries: 'Similar Series',
      relatedContent: 'Related Titles on FENZO',
      min: 'm',
    },
    search: {
      title: 'Search FENZO',
      placeholder: 'Search films, series, directors, or genres...',
      suggestions: 'Suggestions',
      popularSearches: 'Popular Searches',
      trendingTitles: 'Trending Titles',
      searchHistory: 'Search History',
      clearHistory: 'Clear',
      filterType: 'Type',
      filterYear: 'Release Year',
      filterGenre: 'Genre',
      allTypes: 'All Formats',
      moviesOnly: 'Movies',
      seriesOnly: 'Series',
      allYears: 'All Years',
      olderYears: 'Before 2018',
      resultsCount: 'results',
      noResultsTitle: 'No matching titles found',
      noResultsSubtitle: 'Try another title, cast member, or clear your filters.',
      resetFilters: 'Reset Filters',
    },
    categories: {
      title: 'Cinematic Categories',
      moviesTitle: 'Movies on FENZO',
      moviesSubtitle: 'Feature films curated from international directors and regional cinema.',
      seriesTitle: 'TV Series on FENZO',
      seriesSubtitle: 'Original episodic storytelling and multi-season dramas.',
      subtitle: 'Explore curated worlds, regional spotlights, and signature cinema genres.',
      titlesCount: 'titles',
      backToCategories: 'All Categories',
      specialCollectionsTitle: 'Curated Collections',
      specialCollectionsSubtitle: 'Regional cinema spotlights, festival laureates, and FENZO Originals.',
      genresTitle: 'Explore by Genre',
      allTab: 'All Discovery',
      genresTab: 'Genres',
      collectionsTab: 'Collections',
      filterAll: 'All',
      filterMovies: 'Movies',
      filterSeries: 'TV Series',
      sortTrending: 'Trending',
      sortNewest: 'Newest',
      sortTopRated: 'Top Rated',
      trendingInCategory: 'Trending in this Category',
      newestInCategory: 'Newest Arrivals',
      loadMore: 'Load More Titles',
      showingOf: 'Showing',
      emptyCategory: 'No titles match the current filter.',
    },
    clips: {
      pageTitle: 'FENZO Clips',
      feeds: {
        forYou: 'For You',
        trending: 'Trending',
        movies: 'Movies',
        series: 'Series',
        newClips: 'New Clips',
      },
      kinds: {
        scene: 'Scene',
        trailer: 'Trailer',
        highlight: 'Highlight',
        interview: 'Interview',
        promo: 'Promo',
      },
      like: 'Like',
      favorite: 'My List',
      saved: 'Saved',
      share: 'Share',
      shareCopied: 'Clip link copied to clipboard',
      details: 'Details',
      watchFull: 'Watch Full',
      openSeries: 'Series',
      mute: 'Mute',
      unmute: 'Unmute',
      paused: 'Paused',
      tapHint: 'Tap video to pause or resume',
      swipeHint: 'Swipe or scroll ↑ ↓',
      demoLabel: 'Demo Preview Reel',
      tapForSound: 'Tap for sound',
      prevClip: 'Previous clip',
      nextClip: 'Next clip',
      typeMovie: 'Film',
      typeSeries: 'Series',
      comments: 'Comments',
      playVideo: 'Play',
      pauseVideo: 'Pause',
      loadingClip: 'Loading clip…',
      videoError: 'Video stream unavailable — showing preview reel',
      retryVideo: 'Retry',
    },
    watchlist: {
      title: 'My Watchlist',
      subtitle: 'Your personal queue of films and series saved for viewing.',
      emptyTitle: 'Your watchlist is quiet',
      emptySubtitle: 'Save films and series from any screen to build your personal cinema queue.',
      exploreCinema: 'Explore Home',
      remove: 'Remove',
    },
    player: {
      playingTrailer: 'Trailer Preview',
      nextEpisode: 'Next Episode',
      subtitles: 'Subtitles',
      audio: 'Audio',
      quality: 'Quality',
      speed: 'Speed',
      off: 'Off',
      english: 'English',
      arabic: 'Arabic',
      french: 'French',
      original: 'Original',
      close: 'Close Player',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      mute: 'Mute',
      unmute: 'Unmute',
      back10: 'Back 10s',
      forward10: 'Forward 10s',
    },
    profile: {
      memberSince: 'Member since 2024',
      tier: 'FENZO Signature 4K',
      watchlistTab: 'Watchlist',
      continueTab: 'Continue Watching',
      historyTab: 'Watch History',
      quickPrefs: 'Preferences Snapshot',
      openSettings: 'Open Settings',
      clearHistory: 'Clear History',
      emptyHistory: 'No titles in your watch history yet.',
      emptyContinue: 'Nothing currently in progress.',
      languageLabel: 'Language',
      subtitlesLabel: 'Subtitles',
      notificationsLabel: 'Alerts',
      enabled: 'Enabled',
      disabled: 'Paused',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Tailor playback fidelity, bilingual interface, subtitles, and notifications.',
      languageSection: 'Language & Direction',
      interfaceLanguage: 'Interface Language',
      interfaceLanguageDesc: 'Switch between English (LTR) and Arabic (RTL) across the entire platform.',
      playbackSection: 'Playback & Quality',
      defaultQuality: 'Streaming Quality',
      autoplayNext: 'Autoplay Next Episode',
      autoplayNextDesc: 'Automatically queue the next episode when credits roll.',
      defaultSpeed: 'Default Playback Speed',
      subtitlesAudioSection: 'Subtitles & Audio',
      defaultSubtitles: 'Default Subtitles',
      subtitleSize: 'Subtitle Size',
      preferredAudio: 'Preferred Audio Language',
      notificationsSection: 'Notifications',
      newReleases: 'New Releases',
      newReleasesDesc: 'Premieres and curated weekly drops.',
      continueReminders: 'Continue Watching',
      continueRemindersDesc: 'Subtle reminders for unfinished films and series.',
      recommendations: 'Personalized Picks',
      recommendationsDesc: 'Editorial recommendations matched to your taste.',
      experienceSection: 'Experience & Data',
      replaySplash: 'Replay Opening Splash',
      replaySplashDesc: 'View the FENZO atmospheric opening sequence.',
      clearAllHistory: 'Clear Watch & Search History',
      clearAllHistoryDesc: 'Remove saved progress and recent search terms.',
      clearedToast: 'History cleared',
      small: 'Compact',
      medium: 'Standard',
      large: 'Large',
    },
    auth: {
      signInTab: 'Sign In',
      registerTab: 'Create Account',
      welcomeBack: 'Sign in to FENZO',
      createAccountTitle: 'Join FENZO',
      subtitleSignIn: 'Access your watchlist, synced playback progress, and 4K preferences.',
      subtitleRegister: 'Create your international FENZO cinema profile in seconds.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Layla Al-Mansoor',
      email: 'Email Address',
      emailPlaceholder: 'name@fenzocinema.com',
      password: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      signInCta: 'Sign In to FENZO',
      registerCta: 'Create FENZO Account',
      signOut: 'Sign Out',
      switchAccount: 'Switch Account',
      signInButton: 'Sign In / Register',
      guestLabel: 'Guest Viewer',
      errorMissing: 'Please enter a valid email address and password (6+ characters).',
      signedInToast: 'Welcome back to FENZO',
      registeredToast: 'FENZO account created',
    },
    notifications: {
      title: 'Notifications',
      subtitle: 'Premiere alerts and playback reminders from FENZO.',
      markAllRead: 'Mark all read',
      empty: 'You are all caught up.',
      unreadLabel: 'unread',
      watchTitle: 'Open title',
    },
    premiumPage: {
      brandName: 'FENZO PREMIUM',
      tagline: 'Unlock Your Cinema Experience.',
      heroKicker: 'FENZO Membership',
      heroHeadline: 'MORE THAN STREAMING.',
      heroSubtitle:
        'Experience movies and series with a premium entertainment experience designed around you.',
      explorePlansCta: 'Explore Premium Plans',
      discoverBenefitsCta: 'Discover Benefits',
      plansKicker: 'Membership Plans',
      plansTitle: 'Choose Your Cinema Duration',
      plansSubtitle:
        'Select the membership cadence that fits how you watch across web, mobile, and smart screens.',
      plansPricingNotice:
        'Displayed plan amounts are configurable catalog pricing placeholders ready to sync with your live payment provider.',
      selectPlanCta: 'Continue with Plan',
      currentActiveLabel: 'Current Plan',
      popularLabel: 'Featured 4K',
      bestValueLabel: 'Annual Pass',
      comparisonKicker: 'Plan Comparison',
      comparisonTitle: 'Compare Every Membership Tier',
      comparisonSubtitle:
        'A transparent overview of streaming resolution, screen concurrency, and platform support.',
      comparisonFeatureHeader: 'Feature',
      includedText: 'Included',
      benefitsKicker: 'Member Experience',
      benefitsTitle: 'Crafted for Discerning Viewers',
      benefitsSubtitle:
        'Every detail of FENZO is engineered around picture clarity, regional and global cinema, and effortless playback.',
      trustKicker: 'Trust & Transparency',
      trustTitle: 'Clear Terms Before You Subscribe',
      trustSubtitle:
        'Straightforward renewal cycles, self-service cancellation, and provider-hosted payment handling.',
      faqKicker: 'Questions & Answers',
      faqTitle: 'Frequently Asked Questions',
      faqSubtitle:
        'Everything you need to know about FENZO Premium plans, devices, playback quality, and checkout.',
      finalHeadline: 'YOUR NEXT CINEMATIC EXPERIENCE STARTS HERE.',
      finalSubtitle:
        'Step into curated international films, regional masterpieces, and FENZO Originals without clutter.',
      finalCta: 'GET PREMIUM',
      checkout: {
        title: 'FENZO Premium Checkout',
        subtitle: 'Review your membership summary and connect through your chosen billing method.',
        summaryTitle: 'Payment Summary',
        planLabel: 'Selected Plan',
        durationLabel: 'Billing Cycle',
        qualityLabel: 'Max Resolution',
        screensLabel: 'Concurrent Screens',
        configuredTotalLabel: 'Configured Amount',
        emailLabel: 'Member Account Email',
        emailPlaceholder: 'name@fenzocinema.com',
        paymentMethodLabel: 'Payment Method',
        methods: {
          card_gateway: 'Hosted Card Checkout',
          card_gateway_desc: 'Redirects to encrypted payment provider session (no card numbers stored locally)',
          digital_wallet: 'Digital Wallet',
          digital_wallet_desc: 'Apple Pay / Google Pay via provider session',
          direct_billing: 'Partner Voucher / Gateway',
          direct_billing_desc: 'Regional payment partner authorization',
        },
        promoLabel: 'Promo Code (Optional)',
        promoPlaceholder: 'Enter code if provided by billing partner',
        promoApply: 'Check',
        promoNotice: 'Promotional adjustments are validated directly by your connected billing provider.',
        termsAgree:
          'I understand the selected billing cycle, renewal notice, and cancellation terms.',
        submitCta: 'Proceed to Checkout',
        processingCta: 'Connecting to Checkout...',
        previewActivateCta: 'Apply Plan for In-App Preview',
        cancelCta: 'Cancel',
        providerBannerTitle: 'Payment Gateway Integration Status',
        confirmedTitle: 'Membership Plan Applied',
        confirmedSubtitle: 'Your FENZO profile membership tier has been updated for this session.',
        previewConfirmedToast: 'FENZO Premium preview tier activated',
        doneCta: 'Return to FENZO',
      },
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      discovery: 'اكتشف لك',
      releaseCalendar: 'التقويم',
      movies: 'الأفلام',
      series: 'المسلسلات',
      categories: 'التصنيفات',
      clips: 'استكشاف',
      newReleases: 'الأحدث',
      collections: 'المجموعات',
      search: 'البحث',
      searchPlaceholder: 'ابحث عن فيلم، مسلسل، ممثل...',
      watchlist: 'قائمتي',
      profile: 'الحساب',
      myAccount: 'حسابي',
      myFavorites: 'المفضلة',
      continueWatching: 'متابعة المشاهدة',
      settings: 'الإعدادات',
      signOut: 'تسجيل الخروج',
      login: 'دخول',
      subscribe: 'اشتراك',
      menu: 'القائمة',
    },
    splash: {
      tagline: 'سينماك. عالمك.',
      enter: 'دخول إلى FENZO',
    },
    home: {
      featuredLabel: 'اختيار FENZO المميز',
      exclusiveLabel: 'إنتاجات FENZO الأصلية',
      exclusiveSubtitle: 'إنتاجات أصلية متقنة بأعلى معايير 4K Dolby Vision.',
      watchNow: 'شاهد الآن',
      watchTrailer: 'مشاهدة الإعلان',
      moreInfo: 'مزيد من التفاصيل',
      addWatchlist: 'أضف إلى قائمتي',
      inWatchlist: 'في قائمتي',
      details: 'التفاصيل',
      quickCategoriesTitle: 'اكتشاف سريع',
      trendingNow: 'الأكثر مشاهدة الآن',
      trendingTag: 'رائج',
      mostPopular: 'الأكثر شعبية',
      newReleases: 'أحدث الإضافات',
      newTag: 'جديد',
      popularSeries: 'مسلسلات تستحق المشاهدة',
      continueWatching: 'تابع المشاهدة',
      internationalMovies: 'أفلام عالمية',
      arabicLocalContent: 'أفلام وأعمال عربية',
      recommendedForYou: 'مقترحة لك',
      genreCollectionsTitle: 'مجموعات سينمائية مختارة',
      genreCollectionsSubtitle: 'تشكيلة منتقاة حسب المزاج السينمائي والنوع الفني.',
      finalDiscoveryTitle: 'استكشف مكتبة FENZO الكاملة',
      finalDiscoverySubtitle: 'مئات الساعات من الأفلام المختارة والمسلسلات الحصرية بجودة 4K HDR.',
      exploreFullLibrary: 'تصفح المكتبة الكاملة',
      allGenres: 'الكل',
      resumeAt: 'متبقي',
      film: 'فيلم',
      series: 'مسلسل',
      seasonsCount: 'مواسم',
      episodesCount: 'حلقات',
      viewAll: 'عرض الكل',
    },
    subscription: {
      kicker: 'عضوية FENZO',
      title: 'اشترك في تجربة FENZO السينمائية',
      subtitle: 'مشاهدة بلا حدود لأحدث الأفلام العالمية والمسلسلات الحصرية والإنتاجات العربية بجودة فائقة.',
      benefits: [
        'جودة بث فائقة 4K Dolby Vision وصوت محيطي Dolby Atmos',
        'مشاهدة متزامنة على ٤ أجهزة في وقت واحد دون انقطاع',
        'تنزيل الأعمال للمشاهدة دون إنترنت مع ترجمة عربية وإنجليزية',
        'وصول مبكر لإنتاجات FENZO الحصرية وعروض المهرجانات',
      ],
      plans: [
        {
          id: 'standard',
          name: 'الباقة الشهرية',
          cadence: '/ شهرياً',
          price: '$9.99',
          detail: 'مكتبة كاملة بجودة 1080p HD · جهازان',
        },
        {
          id: 'cinema',
          name: 'Signature 4K',
          cadence: '/ شهرياً',
          price: '$14.99',
          detail: 'جودة 4K Dolby Vision · ٤ أجهزة متزامنة',
          recommended: true,
        },
        {
          id: 'signature',
          name: 'الباقة السنوية',
          cadence: '/ سنوياً',
          price: '$129.00',
          detail: 'كامل مزايا 4K طوال العام · وفر ٢٨٪',
        },
      ],
      cta: 'فعّل عضوية FENZO الآن',
      activePlanLabel: 'الباقة الحالية',
      activatedToast: 'تم تحديث عضوية FENZO بنجاح',
    },
    footer: {
      brandDesc: 'منصة FENZO السينمائية العالمية لتقديم أرقى الأفلام الدولية والمسلسلات الحصرية والأعمال العربية بجودة 4K HDR.',
      exploreTitle: 'استكشف',
      supportTitle: 'الدعم',
      appsTitle: 'التطبيقات',
      exploreLinks: {
        movies: 'الأفلام',
        series: 'المسلسلات',
        genres: 'التصنيفات',
        newReleases: 'أحدث الإضافات',
        collections: 'المجموعات',
      },
      supportLinks: {
        faq: 'الأسئلة الشائعة',
        contact: 'تواصل معنا',
        help: 'مركز المساعدة',
        terms: 'الشروط والأحكام',
        privacy: 'سياسة الخصوصية',
      },
      appLinks: {
        android: 'تطبيق أندرويد',
        ios: 'تطبيق iOS',
        tv: 'الشاشات الذكية',
        desktop: 'تطبيق سطح المكتب',
      },
      copyright: '© ٢٠٢٦ FENZO. جميع الحقوق محفوظة.',
      terms: 'الشروط',
      privacy: 'الخصوصية',
      supportModalDesc: {
        faq: {
          title: 'الأسئلة الشائعة',
          body: 'تقدم FENZO بثاً بجودة 4K Dolby Vision مع دعم ثنائي اللغة للواجهة والترجمة وإمكانية التنزيل للمشاهدة لاحقاً.',
        },
        contact: {
          title: 'تواصل مع فريق FENZO',
          body: 'فريق دعم المشاهدين متاح على مدار الساعة عبر البريد الإلكتروني concierge@fenzocinema.com.',
        },
        help: {
          title: 'مركز مساعدة FENZO',
          body: 'يمكنك التحكم الكامل في جودة العرض وحجم الترجمة وإدارة حسابك مباشرة من صفحة الإعدادات والحساب.',
        },
        terms: {
          title: 'الشروط والأحكام',
          body: 'تمنحك عضوية FENZO حق المشاهدة الشخصية للمكتبة السينمائية عبر الأجهزة المصرح بها.',
        },
        privacy: {
          title: 'سياسة الخصوصية',
          body: 'سجل المشاهدة وقائمتك وتفضيلاتك تبقى محفوظة بخصوصية تامة ويمكنك مسحها في أي وقت من الإعدادات.',
        },
        android: {
          title: 'FENZO لأجهزة أندرويد',
          body: 'استمتع بالبث بدقة عالية وتنزيل الحلقات على هواتف وأجهزة أندرويد اللوحية.',
        },
        ios: {
          title: 'FENZO لأجهزة iPhone و iPad',
          body: 'تجربة مشاهدة أصلية بدعم Dolby Vision وAirPlay والصوت المكاني.',
        },
        tv: {
          title: 'FENZO للشاشات الذكية',
          body: 'واجهة سينمائية مخصصة لشاشات Apple TV وAndroid TV وLG وSamsung.',
        },
        desktop: {
          title: 'تجربة FENZO لسطح المكتب',
          body: 'تشغيل فائق الدقة عبر المتصفح وسطح المكتب مع اختصارات لوحة المفاتيح واستئناف فوري.',
        },
      },
    },
    details: {
      back: 'رجوع',
      originalTitleLabel: 'العنوان الأصلي',
      watchMovie: 'مشاهدة الفيلم',
      watchEpisode: 'مشاهدة الحلقة الأولى',
      resumeEpisode: 'متابعة',
      trailerPreview: 'مشاهدة الإعلان',
      trailerSectionTitle: 'الإعلان الرسمي والمعاينة',
      trailerSectionDesc: 'شاهد المعاينة السينمائية الرسمية بجودة 4K HDR.',
      readMore: 'اقرأ المزيد',
      showLess: 'عرض أقل',
      castAndCrew: 'طاقم العمل',
      director: 'إخراج',
      seasons: 'المواسم',
      season: 'الموسم',
      episodes: 'الحلقات',
      episodePrefix: 'ح',
      similarMovies: 'أفلام مشابهة',
      similarSeries: 'مسلسلات مشابهة',
      relatedContent: 'أعمال ذات صلة على FENZO',
      min: 'د',
    },
    search: {
      title: 'ابحث في FENZO',
      placeholder: 'ابحث عن فيلم، مسلسل، مخرج أو تصنيف...',
      suggestions: 'اقتراحات',
      popularSearches: 'الأكثر بحثاً',
      trendingTitles: 'عناوين رائجة',
      searchHistory: 'سجل البحث',
      clearHistory: 'مسح',
      filterType: 'النوع',
      filterYear: 'سنة الإصدار',
      filterGenre: 'التصنيف',
      allTypes: 'جميع الأعمال',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      allYears: 'كل السنوات',
      olderYears: 'قبل ٢٠١٨',
      resultsCount: 'نتيجة',
      noResultsTitle: 'لم يتم العثور على نتائج مطابقة',
      noResultsSubtitle: 'جرّب عنواناً آخر أو قم بإعادة ضبط الفلاتر.',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    categories: {
      title: 'التصنيفات السينمائية',
      moviesTitle: 'الأفلام على FENZO',
      moviesSubtitle: 'أفلام روائية ووثائقية مختارة من أبرز المخرجين حول العالم.',
      seriesTitle: 'المسلسلات على FENZO',
      seriesSubtitle: 'دراما متسلسلة وإنتاجات أصلية متعددة المواسم.',
      subtitle: 'استكشف العوالم السينمائية والمجموعات الإقليمية والأنواع المختارة.',
      titlesCount: 'عمل',
      backToCategories: 'جميع التصنيفات',
      specialCollectionsTitle: 'مجموعات مختارة',
      specialCollectionsSubtitle: 'إضاءات على السينما الإيرانية والعربية والعالمية وأعمال FENZO الحصرية.',
      genresTitle: 'تصفح حسب النوع',
      allTab: 'الكل',
      genresTab: 'التصنيفات',
      collectionsTab: 'المجموعات',
      filterAll: 'الكل',
      filterMovies: 'أفلام',
      filterSeries: 'مسلسلات',
      sortTrending: 'الأكثر رواجاً',
      sortNewest: 'الأحدث',
      sortTopRated: 'الأعلى تقييماً',
      trendingInCategory: 'الرائج في هذا التصنيف',
      newestInCategory: 'أحدث الإضافات',
      loadMore: 'عرض المزيد',
      showingOf: 'عرض',
      emptyCategory: 'لا توجد عناوين مطابقة للتصفية الحالية.',
    },
    clips: {
      pageTitle: 'مقاطع FENZO',
      feeds: {
        forYou: 'لك',
        trending: 'الرائجة',
        movies: 'الأفلام',
        series: 'المسلسلات',
        newClips: 'مقاطع جديدة',
      },
      kinds: {
        scene: 'مشهد',
        trailer: 'إعلان',
        highlight: 'مقتطف',
        interview: 'حوار',
        promo: 'ترويجي',
      },
      like: 'إعجاب',
      favorite: 'قائمتي',
      saved: 'محفوظ',
      share: 'مشاركة',
      shareCopied: 'تم نسخ رابط المقطع',
      details: 'التفاصيل',
      watchFull: 'مشاهدة العمل',
      openSeries: 'المسلسل',
      mute: 'كتم',
      unmute: 'تشغيل الصوت',
      paused: 'متوقف مؤقتاً',
      tapHint: 'انقر لإيقاف أو استئناف التشغيل',
      swipeHint: 'اسحب للأعلى أو الأسفل',
      demoLabel: 'معاينة تجريبية',
      tapForSound: 'انقر لتشغيل الصوت',
      prevClip: 'المقطع السابق',
      nextClip: 'المقطع التالي',
      typeMovie: 'فيلم',
      typeSeries: 'مسلسل',
      comments: 'التعليقات',
      playVideo: 'تشغيل',
      pauseVideo: 'إيقاف مؤقت',
      loadingClip: 'جاري تحميل المقطع…',
      videoError: 'تعذر تشغيل الفيديو — يتم عرض المعاينة',
      retryVideo: 'إعادة المحاولة',
    },
    watchlist: {
      title: 'قائمة المشاهدة',
      subtitle: 'مجموعتك الشخصية من الأفلام والمسلسلات المحفوظة للمشاهدة لاحقاً.',
      emptyTitle: 'قائمتك فارغة حالياً',
      emptySubtitle: 'احفظ الأفلام والمسلسلات من أي صفحة لبناء مكتبتك الخاصة.',
      exploreCinema: 'استكشف الرئيسية',
      remove: 'إزالة',
    },
    player: {
      playingTrailer: 'معاينة الإعلان',
      nextEpisode: 'الحلقة التالية',
      subtitles: 'الترجمة',
      audio: 'الصوت',
      quality: 'الجودة',
      speed: 'السرعة',
      off: 'إيقاف',
      english: 'الإنجليزية',
      arabic: 'العربية',
      french: 'الفرنسية',
      original: 'اللغة الأصلية',
      close: 'إغلاق المشغل',
      fullscreen: 'ملء الشاشة',
      exitFullscreen: 'إنهاء ملء الشاشة',
      mute: 'كتم الصوت',
      unmute: 'إلغاء الكتم',
      back10: 'تراجع ١٠ ثوانٍ',
      forward10: 'تقديم ١٠ ثوانٍ',
    },
    profile: {
      memberSince: 'عضو منذ ٢٠٢٤',
      tier: 'FENZO Signature 4K',
      watchlistTab: 'قائمتي',
      continueTab: 'أكمل المشاهدة',
      historyTab: 'سجل المشاهدة',
      quickPrefs: 'ملخص التفضيلات',
      openSettings: 'فتح الإعدادات',
      clearHistory: 'مسح السجل',
      emptyHistory: 'لا توجد أعمال في سجل المشاهدة بعد.',
      emptyContinue: 'لا توجد مشاهدات غير مكتملة حالياً.',
      languageLabel: 'اللغة',
      subtitlesLabel: 'الترجمة',
      notificationsLabel: 'التنبيهات',
      enabled: 'مفعّلة',
      disabled: 'متوقفة',
    },
    settings: {
      title: 'الإعدادات',
      subtitle: 'تخصيص جودة العرض، لغة الواجهة، الترجمة، والتنبيهات.',
      languageSection: 'اللغة والاتجاه',
      interfaceLanguage: 'لغة الواجهة',
      interfaceLanguageDesc: 'التبديل الفوري بين العربية (من اليمين لليسار) والإنجليزية.',
      playbackSection: 'التشغيل والجودة',
      defaultQuality: 'جودة البث الافتراضية',
      autoplayNext: 'تشغيل الحلقة التالية تلقائياً',
      autoplayNextDesc: 'بدء الحلقة التالية مباشرة عند انتهاء المشهد الختامي.',
      defaultSpeed: 'سرعة التشغيل الافتراضية',
      subtitlesAudioSection: 'الترجمة والصوت',
      defaultSubtitles: 'لغة الترجمة الافتراضية',
      subtitleSize: 'حجم خط الترجمة',
      preferredAudio: 'لغة الصوت المفضلة',
      notificationsSection: 'الإشعارات',
      newReleases: 'الإصدارات الجديدة',
      newReleasesDesc: 'إشعارات العروض الأولى والمختارات الأسبوعية.',
      continueReminders: 'تذكيرات إكمال المشاهدة',
      continueRemindersDesc: 'تنبيهات لطيفة للأعمال التي لم تكملها بعد.',
      recommendations: 'توصيات مخصصة',
      recommendationsDesc: 'ترشيحات سينمائية تناسب ذوقك.',
      experienceSection: 'التجربة والبيانات',
      replaySplash: 'إعادة عرض شاشة البداية',
      replaySplashDesc: 'مشاهدة العرض الافتتاحي السينمائي لهوية FENZO.',
      clearAllHistory: 'مسح سجل المشاهدة والبحث',
      clearAllHistoryDesc: 'إزالة التقدم المحفوظ وعمليات البحث السابقة.',
      clearedToast: 'تم مسح السجل بنجاح',
      small: 'صغير',
      medium: 'متوسط',
      large: 'كبير',
    },
    auth: {
      signInTab: 'تسجيل الدخول',
      registerTab: 'إنشاء حساب',
      welcomeBack: 'تسجيل الدخول إلى FENZO',
      createAccountTitle: 'انضم إلى FENZO',
      subtitleSignIn: 'الوصول إلى قائمتك، تقدم المشاهدة المتزامن، وتفضيلات 4K.',
      subtitleRegister: 'أنشئ حسابك السينمائي الدولي على منصة FENZO خلال ثوانٍ.',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'ليلى المنصور',
      email: 'البريد الإلكتروني',
      emailPlaceholder: 'name@fenzocinema.com',
      password: 'كلمة المرور',
      passwordPlaceholder: '٦ أحرف على الأقل',
      signInCta: 'دخول إلى FENZO',
      registerCta: 'إنشاء حساب FENZO',
      signOut: 'تسجيل الخروج',
      switchAccount: 'تبديل الحساب',
      signInButton: 'تسجيل الدخول / إنشاء حساب',
      guestLabel: 'مشاهد زائر',
      errorMissing: 'يرجى إدخال بريد إلكتروني صحيح وكلمة مرور من ٦ أحرف على الأقل.',
      signedInToast: 'مرحباً بعودتك إلى FENZO',
      registeredToast: 'تم إنشاء حساب FENZO بنجاح',
    },
    notifications: {
      title: 'الإشعارات',
      subtitle: 'تنبيهات العروض الأولى وتذكيرات المشاهدة من FENZO.',
      markAllRead: 'تحديد الكل كمقروء',
      empty: 'لا توجد تنبيهات غير مقروءة.',
      unreadLabel: 'غير مقروء',
      watchTitle: 'فتح العمل',
    },
    premiumPage: {
      brandName: 'FENZO PREMIUM',
      tagline: 'افتح باب تجربتك السينمائية.',
      heroKicker: 'عضوية FENZO المميزة',
      heroHeadline: 'أكثر من مجرد مشاهدة.',
      heroSubtitle:
        'استمتع بالأفلام والمسلسلات ضمن تجربة ترفيهية فاخرة مصممة خصيصاً لذوقك.',
      explorePlansCta: 'استكشف باقات الاشتراك',
      discoverBenefitsCta: 'اكتشف المزايا',
      plansKicker: 'باقات العضوية',
      plansTitle: 'اختر مدة عضويتك السينمائية',
      plansSubtitle:
        'انتقِ دورة الاشتراك المناسبة لمشاهدتك عبر الويب والهواتف والشاشات الذكية.',
      plansPricingNotice:
        'الأسعار المعروضة قابلة للتعديل وجاهزة للربط مباشرةً مع مزود الدفع الفعلي عند الإطلاق.',
      selectPlanCta: 'المتابعة بهذه الباقة',
      currentActiveLabel: 'الباقة الحالية',
      popularLabel: 'باقة 4K المميزة',
      bestValueLabel: 'العضوية السنوية',
      comparisonKicker: 'مقارنة الباقات',
      comparisonTitle: 'قارن جميع باقات FENZO',
      comparisonSubtitle:
        'نظرة شفافة على دقة العرض وعدد الشاشات المتزامنة ودعم الأجهزة.',
      comparisonFeatureHeader: 'الميزة',
      includedText: 'مشمولة',
      benefitsKicker: 'مزايا العضوية',
      benefitsTitle: 'مصممة لعشاق السينما الحقيقيين',
      benefitsSubtitle:
        'كل تفصيل في FENZO مبني حول صفاء الصورة والأعمال العربية والإيرانية والعالمية وسلاسة المشاهدة.',
      trustKicker: 'الثقة والشفافية',
      trustTitle: 'شروط واضحة قبل الاشتراك',
      trustSubtitle:
        'دورات تجديد محددة وإلغاء مرن دون التزامات مخفية ومعالجة دفع عبر المزود المعتمد.',
      faqKicker: 'الأسئلة الشائعة',
      faqTitle: 'إجابات حول عضوية FENZO',
      faqSubtitle:
        'كل ما تحتاج معرفته حول الباقات والأجهزة المدعومة وجودة البث والدفع.',
      finalHeadline: 'تجربتك السينمائية القادمة تبدأ من هنا.',
      finalSubtitle:
        'ادخل عالم الأفلام المختارة والإنتاجات الإقليمية وأعمال FENZO الأصلية بجودة استثنائية.',
      finalCta: 'احصل على بريميوم',
      checkout: {
        title: 'إتمام اشتراك FENZO Premium',
        subtitle: 'راجع ملخص باقتك وأكمل عبر وسيلة الدفع المختارة.',
        summaryTitle: 'ملخص الدفع',
        planLabel: 'الباقة المختارة',
        durationLabel: 'مدة الاشتراك',
        qualityLabel: 'أقصى جودة',
        screensLabel: 'الشاشات المتزامنة',
        configuredTotalLabel: 'المبلغ المحدد',
        emailLabel: 'البريد الإلكتروني للحساب',
        emailPlaceholder: 'name@fenzocinema.com',
        paymentMethodLabel: 'وسيلة الدفع',
        methods: {
          card_gateway: 'الدفع الآمن بالبطاقة عبر المزود',
          card_gateway_desc: 'انتقال إلى جلسة دفع مشفرة لدى المزود دون حفظ بيانات البطاقة محلياً',
          digital_wallet: 'المحفظة الرقمية',
          digital_wallet_desc: 'الدفع السريع عبر جلسة المحفظة الرقمية للمزود',
          direct_billing: 'بوابة الشركاء / قسيمة',
          direct_billing_desc: 'التفعيل عبر مزود الدفع الإقليمي المعتمد',
        },
        promoLabel: 'رمز ترويجي (اختياري)',
        promoPlaceholder: 'أدخل الرمز المعتمد من شريك الدفع',
        promoApply: 'تحقق',
        promoNotice: 'يتم التحقق من الرموز الترويجية مباشرة عبر مزود الفوترة المربوط.',
        termsAgree: 'أؤكد اطلاعي على دورة الفوترة وشروط التجديد وإمكانية الإلغاء.',
        submitCta: 'المتابعة للدفع',
        processingCta: 'جارٍ الاتصال بجلسة الدفع...',
        previewActivateCta: 'تطبيق الباقة لمعاينة العضوية',
        cancelCta: 'إلغاء',
        providerBannerTitle: 'حالة ربط بوابة الدفع',
        confirmedTitle: 'تم تطبيق الباقة',
        confirmedSubtitle: 'تم تحديث مستوى عضويتك في حساب FENZO لهذه الجلسة.',
        previewConfirmedToast: 'تم تفعيل معاينة باقة FENZO Premium',
        doneCta: 'العودة إلى FENZO',
      },
    },
  },
  fa: {
    nav: {
      home: 'خانه',
      discovery: 'پیشنهاد هوشمند',
      releaseCalendar: 'تقویم پخش',
      movies: 'فیلم‌ها',
      series: 'سریال‌ها',
      categories: 'دسته‌بندی‌ها',
      clips: 'اکسپلور',
      newReleases: 'تازه‌ترین‌ها',
      collections: 'مجموعه‌ها',
      search: 'جستجو',
      searchPlaceholder: 'جستجوی فیلم، سریال، بازیگر...',
      watchlist: 'لیست من',
      profile: 'حساب کاربری',
      myAccount: 'حساب کاربری من',
      myFavorites: 'علاقه‌مندی‌ها',
      continueWatching: 'ادامه تماشا',
      settings: 'تنظیمات',
      signOut: 'خروج از حساب',
      login: 'ورود',
      subscribe: 'اشتراک ویژه',
      menu: 'منو',
    },
    splash: {
      tagline: 'سینمای شما. دنیای شما.',
      enter: 'ورود به FENZO',
    },
    home: {
      featuredLabel: 'انتخاب ویژه FENZO',
      exclusiveLabel: 'تولیدات اختصاصی FENZO',
      exclusiveSubtitle: 'آثار اختصاصی استودیویی با کیفیت 4K Dolby Vision.',
      watchNow: 'تماشا کنید',
      watchTrailer: 'تماشای پیش‌نمایش',
      moreInfo: 'جزئیات بیشتر',
      addWatchlist: 'افزودن به لیست من',
      inWatchlist: 'در لیست من',
      details: 'جزئیات',
      quickCategoriesTitle: 'کاوش سریع ژانرها',
      trendingNow: 'داغ‌ترین‌های امروز',
      trendingTag: 'پرطرفدار',
      mostPopular: 'محبوب‌ترین‌ها',
      newReleases: 'جدیدترین آثار',
      newTag: 'جدید',
      popularSeries: 'سریال‌های محبوب',
      continueWatching: 'ادامه تماشا',
      internationalMovies: 'فیلم‌های بین‌المللی',
      arabicLocalContent: 'آثار منطقه‌ای و عربی',
      recommendedForYou: 'پیشنهاد ویژه برای شما',
      genreCollectionsTitle: 'مجموعه‌های برگزیده',
      genreCollectionsSubtitle: 'آرشیوهای سینمایی دست‌چین‌شده بر اساس حال‌وهوا و ژانر.',
      finalDiscoveryTitle: 'کاوش در کتابخانه کامل FENZO',
      finalDiscoverySubtitle: 'فیلم‌های تحسین‌شده و سریال‌های اختصاصی با پخش 4K HDR.',
      exploreFullLibrary: 'مشاهده کل کتابخانه',
      allGenres: 'همه',
      resumeAt: 'مانده',
      film: 'فیلم',
      series: 'سریال',
      seasonsCount: 'فصل',
      episodesCount: 'قسمت',
      viewAll: 'مشاهده همه',
    },
    subscription: {
      kicker: 'عضویت ویژه FENZO',
      title: 'تجربه سینمای 4K در FENZO',
      subtitle: 'تماشای نامحدود فیلم‌های بین‌المللی، سریال‌های اختصاصی و آثار منطقه‌ای با صدای استودیویی و زیرنویس چندزبانه.',
      benefits: [
        'کیفیت تصویر 4K Dolby Vision و HDR10+ در تمامی آثار جدید',
        'پخش هم‌زمان تا ۴ دستگاه روی تلویزیون هوشمند، وب و موبایل',
        'دانلود آفلاین فیلم‌ها و قسمت‌ها همراه با زیرنویس فارسی، عربی و انگلیسی',
        'دسترسی زودهنگام به آثار اختصاصی FENZO و فیلم‌های جشنواره‌ای',
      ],
      plans: [
        {
          id: 'standard',
          name: 'اشتراک ماهانه پایه',
          cadence: '/ ماهانه',
          price: '$9.99',
          detail: 'دسترسی کامل 1080p HD · ۲ دستگاه هم‌زمان',
        },
        {
          id: 'cinema',
          name: 'Signature 4K',
          cadence: '/ ماهانه',
          price: '$14.99',
          detail: 'کیفیت 4K Dolby Vision + Atmos · ۴ دستگاه هم‌زمان',
          recommended: true,
        },
        {
          id: 'signature',
          name: 'آرشیو سالانه',
          cadence: '/ سالانه',
          price: '$129.00',
          detail: 'دسترسی کامل Signature 4K · ۲۸٪ صرفه‌جویی سالانه',
        },
      ],
      cta: 'فعال‌سازی اشتراک FENZO',
      activePlanLabel: 'طرح فعال',
      activatedToast: 'اشتراک FENZO شما به‌روزرسانی شد',
    },
    footer: {
      brandDesc: 'پلتفرم بین‌المللی استریم سینمایی FENZO؛ ارائه‌دهنده فیلم‌های برگزیده، سریال‌های اختصاصی و آثار هنری با کیفیت 4K HDR.',
      exploreTitle: 'کاوش',
      supportTitle: 'پشتیبانی',
      appsTitle: 'اپلیکیشن‌ها',
      exploreLinks: {
        movies: 'فیلم‌ها',
        series: 'سریال‌ها',
        genres: 'ژانرها',
        newReleases: 'جدیدترین‌ها',
        collections: 'مجموعه‌ها',
      },
      supportLinks: {
        faq: 'سوالات متداول',
        contact: 'تماس با ما',
        help: 'مرکز راهنما',
        terms: 'قوانین و مقررات',
        privacy: 'حریم خصوصی',
      },
      appLinks: {
        android: 'نسخه اندروید',
        ios: 'نسخه iOS',
        tv: 'تلویزیون هوشمند',
        desktop: 'نسخه دسکتاپ',
      },
      copyright: '© ۲۰۲۶ FENZO. تمامی حقوق محفوظ است.',
      terms: 'قوانین استفاده',
      privacy: 'حریم خصوصی',
      supportModalDesc: {
        faq: {
          title: 'سوالات متداول',
          body: 'پلتفرم FENZO با کیفیت 4K Dolby Vision، صدای Dolby Atmos و پشتیبانی کامل از رابط کاربری فارسی، عربی و انگلیسی ارائه می‌شود.',
        },
        contact: {
          title: 'تماس با پشتیبانی FENZO',
          body: 'تیم پشتیبانی ۲۴ ساعته ما از طریق concierge@fenzocinema.com در دسترس است.',
        },
        help: {
          title: 'مرکز راهنمای FENZO',
          body: 'تنظیمات کیفیت پخش، زیرنویس و حساب کاربری مستقیماً در صفحه تنظیمات قابل مدیریت است.',
        },
        terms: {
          title: 'قوانین و مقررات',
          body: 'عضویت FENZO دسترسی شخصی به آرشیو فیلم‌ها و سریال‌ها را در دستگاه‌های مجاز فراهم می‌کند.',
        },
        privacy: {
          title: 'حریم خصوصی',
          body: 'سابقه تماشا و لیست علاقه‌مندی‌های شما به‌صورت خصوصی ذخیره شده و در هر زمان قابل پاک‌سازی است.',
        },
        android: {
          title: 'FENZO برای اندروید',
          body: 'پخش 4K HDR و دانلود آفلاین در گوشی‌ها و تبلت‌های اندرویدی.',
        },
        ios: {
          title: 'FENZO برای iOS و iPadOS',
          body: 'پشتیبانی بومی از Dolby Vision و AirPlay برای آیفون و آیپد.',
        },
        tv: {
          title: 'FENZO برای تلویزیون‌های هوشمند',
          body: 'رابط سینمایی اختصاصی برای Apple TV، Android TV، LG و Samsung.',
        },
        desktop: {
          title: 'تجربه دسکتاپ FENZO',
          body: 'پخش تحت وب و دسکتاپ با میانبرهای صفحه‌کلید و ادامه پخش آنی.',
        },
      },
    },
    details: {
      back: 'بازگشت',
      originalTitleLabel: 'عنوان اصلی',
      watchMovie: 'تماشای فیلم',
      watchEpisode: 'تماشای قسمت اول',
      resumeEpisode: 'ادامه پخش',
      trailerPreview: 'تماشای پیش‌نمایش',
      trailerSectionTitle: 'پیش‌نمایش رسمی',
      trailerSectionDesc: 'پیش‌نمایش سینمایی اثر را با کیفیت 4K HDR تماشا کنید.',
      readMore: 'بیشتر بخوانید',
      showLess: 'بستن',
      castAndCrew: 'بازیگران و عوامل',
      director: 'کارگردان:',
      seasons: 'فصل‌ها',
      season: 'فصل',
      episodes: 'قسمت‌ها',
      episodePrefix: 'قسمت ',
      similarMovies: 'فیلم‌های مشابه',
      similarSeries: 'سریال‌های مشابه',
      relatedContent: 'آثار مرتبط در FENZO',
      min: ' دقیقه',
    },
    search: {
      title: 'جستجو در FENZO',
      placeholder: 'نام فیلم، سریال، کارگردان یا ژانر را بنویسید...',
      suggestions: 'پیشنهادها',
      popularSearches: 'جستجوهای محبوب',
      trendingTitles: 'عناوین پرطرفدار',
      searchHistory: 'تاریخچه جستجو',
      clearHistory: 'پاک کردن',
      filterType: 'نوع',
      filterYear: 'سال انتشار',
      filterGenre: 'ژانر',
      allTypes: 'همه آثار',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      allYears: 'همه سال‌ها',
      olderYears: 'قبل از ۲۰۱۸',
      resultsCount: 'نتیجه',
      noResultsTitle: 'موردی یافت نشد',
      noResultsSubtitle: 'عبارت دیگری جستجو کنید یا فیلترها را بازنشانی نمایید.',
      resetFilters: 'بازنشانی فیلترها',
    },
    categories: {
      title: 'دسته‌بندی‌های سینمایی',
      moviesTitle: 'فیلم‌ها در FENZO',
      moviesSubtitle: 'فیلم‌های بلند برگزیده از کارگردانان بین‌المللی و سینمای منطقه.',
      seriesTitle: 'سریال‌ها در FENZO',
      seriesSubtitle: 'مجموعه‌های داستانی اختصاصی و درام‌های چندفصلی.',
      subtitle: 'کاوش در ژانرهای سینمایی، آثار اختصاصی و مجموعه‌های ویژه.',
      titlesCount: 'عنوان',
      backToCategories: 'همه دسته‌بندی‌ها',
      specialCollectionsTitle: 'مجموعه‌های ویژه',
      specialCollectionsSubtitle: 'سینمای ایران، سینمای عربی و جهان، آثار برنده جایزه و تولیدات FENZO.',
      genresTitle: 'کاوش بر اساس ژانر',
      allTab: 'همه بخش‌ها',
      genresTab: 'ژانرها',
      collectionsTab: 'مجموعه‌ها',
      filterAll: 'همه',
      filterMovies: 'فیلم‌ها',
      filterSeries: 'سریال‌ها',
      sortTrending: 'پرطرفدار',
      sortNewest: 'جدیدترین',
      sortTopRated: 'برترین امتیاز',
      trendingInCategory: 'پرطرفدار در این دسته',
      newestInCategory: 'تازه‌ترین آثار',
      loadMore: 'نمایش عناوین بیشتر',
      showingOf: 'نمایش',
      emptyCategory: 'عنوانی با فیلتر انتخاب‌شده یافت نشد.',
    },
    clips: {
      pageTitle: 'کلیپ‌های FENZO',
      feeds: {
        forYou: 'برای شما',
        trending: 'داغ‌ترین‌ها',
        movies: 'فیلم‌ها',
        series: 'سریال‌ها',
        newClips: 'کلیپ‌های تازه',
      },
      kinds: {
        scene: 'سکانس',
        trailer: 'تریلر',
        highlight: 'گزیده',
        interview: 'مصاحبه',
        promo: 'تیزر',
      },
      like: 'پسندیدن',
      favorite: 'لیست من',
      saved: 'ذخیره شد',
      share: 'اشتراک‌گذاری',
      shareCopied: 'لینک کلیپ کپی شد',
      details: 'جزئیات اثر',
      watchFull: 'تماشای کامل',
      openSeries: 'صفحه سریال',
      mute: 'بی‌صدا',
      unmute: 'پخش صدا',
      paused: 'متوقف شد',
      tapHint: 'برای توقف یا ادامه ضربه بزنید',
      swipeHint: 'بکشید یا از ↑ ↓ استفاده کنید',
      demoLabel: 'پیش‌نمایش آزمایشی',
      tapForSound: 'برای صدا ضربه بزنید',
      prevClip: 'کلیپ قبلی',
      nextClip: 'کلیپ بعدی',
      typeMovie: 'فیلم',
      typeSeries: 'سریال',
      comments: 'نظرات',
      playVideo: 'پخش',
      pauseVideo: 'توقف',
      loadingClip: 'در حال بارگذاری کلیپ…',
      videoError: 'پخش ویدیو با خطا مواجه شد — نمایش پیش‌نمایش',
      retryVideo: 'تلاش مجدد',
    },
    watchlist: {
      title: 'لیست تماشای من',
      subtitle: 'فهرست شخصی فیلم‌ها و سریال‌هایی که ذخیره کرده‌اید.',
      emptyTitle: 'لیست شما هنوز خالی است',
      emptySubtitle: 'فیلم‌ها و سریال‌های مورد علاقه خود را ذخیره کنید تا همیشه در دسترس باشند.',
      exploreCinema: 'بازگشت به خانه',
      remove: 'حذف',
    },
    player: {
      playingTrailer: 'پیش‌نمایش',
      nextEpisode: 'قسمت بعدی',
      subtitles: 'زیرنویس',
      audio: 'صدا',
      quality: 'کیفیت',
      speed: 'سرعت',
      off: 'خاموش',
      english: 'انگلیسی',
      arabic: 'عربی',
      french: 'فرانسوی',
      original: 'زبان اصلی',
      close: 'بستن پخش‌کننده',
      fullscreen: 'تمام‌صفحه',
      exitFullscreen: 'خروج از تمام‌صفحه',
      mute: 'بی‌صدا',
      unmute: 'پخش صدا',
      back10: '۱۰ ثانیه عقب',
      forward10: '۱۰ ثانیه جلو',
    },
    profile: {
      memberSince: 'عضویت از ۲۰۲۴',
      tier: 'FENZO Signature 4K',
      watchlistTab: 'لیست من',
      continueTab: 'ادامه تماشا',
      historyTab: 'تاریخچه تماشا',
      quickPrefs: 'خلاصه تنظیمات',
      openSettings: 'تنظیمات کامل',
      clearHistory: 'پاک کردن تاریخچه',
      emptyHistory: 'هنوز اثری در تاریخچه تماشای شما نیست.',
      emptyContinue: 'در حال حاضر اثر نیمه‌تمامی وجود ندارد.',
      languageLabel: 'زبان',
      subtitlesLabel: 'زیرنویس',
      notificationsLabel: 'اعلان‌ها',
      enabled: 'فعال',
      disabled: 'غیرفعال',
    },
    settings: {
      title: 'تنظیمات',
      subtitle: 'کیفیت پخش، زبان رابط کاربری، زیرنویس و اعلان‌ها را شخصی‌سازی کنید.',
      languageSection: 'زبان و جهت نمایش',
      interfaceLanguage: 'زبان رابط کاربری',
      interfaceLanguageDesc: 'تغییر فوری بین فارسی، عربی (راست‌به‌چپ) و انگلیسی.',
      playbackSection: 'پخش و کیفیت تصویر',
      defaultQuality: 'کیفیت پیش‌فرض پخش',
      autoplayNext: 'پخش خودکار قسمت بعدی',
      autoplayNextDesc: 'شروع خودکار قسمت بعدی پس از پایان تیتراژ.',
      defaultSpeed: 'سرعت پیش‌فرض پخش',
      subtitlesAudioSection: 'زیرنویس و صدا',
      defaultSubtitles: 'زبان پیش‌فرض زیرنویس',
      subtitleSize: 'اندازه زیرنویس',
      preferredAudio: 'زبان صوتی ترجیحی',
      notificationsSection: 'اعلان‌ها',
      newReleases: 'انتشارهای جدید',
      newReleasesDesc: 'اطلاع‌رسانی آثار تازه و اکران‌های اختصاصی.',
      continueReminders: 'یادآور ادامه تماشا',
      continueRemindersDesc: 'یادآوری ملایم برای فیلم‌ها و سریال‌های ناتمام.',
      recommendations: 'پیشنهادهای شخصی',
      recommendationsDesc: 'آثار منتخب متناسب با سلیقه سینمایی شما.',
      experienceSection: 'تجربه کاربری و داده‌ها',
      replaySplash: 'نمایش مجدد انیمیشن ورود',
      replaySplashDesc: 'مشاهده سکانس آغازین برند FENZO.',
      clearAllHistory: 'پاک‌سازی تاریخچه تماشا و جستجو',
      clearAllHistoryDesc: 'حذف پیشرفت پخش و جستجوهای ذخیره شده.',
      clearedToast: 'تاریخچه پاک شد',
      small: 'کوچک',
      medium: 'متوسط',
      large: 'بزرگ',
    },
    auth: {
      signInTab: 'ورود',
      registerTab: 'ثبت‌نام',
      welcomeBack: 'ورود به FENZO',
      createAccountTitle: 'عضویت در FENZO',
      subtitleSignIn: 'دسترسی به لیست تماشا، ادامه پخش همگام و تنظیمات 4K.',
      subtitleRegister: 'پروفایل بین‌المللی سینمای FENZO خود را در چند ثانیه بسازید.',
      fullName: 'نام و نام خانوادگی',
      fullNamePlaceholder: 'لیلا منصوری',
      email: 'ایمیل',
      emailPlaceholder: 'name@fenzocinema.com',
      password: 'رمز عبور',
      passwordPlaceholder: 'حداقل ۶ کاراکتر',
      signInCta: 'ورود به FENZO',
      registerCta: 'ساخت حساب FENZO',
      signOut: 'خروج از حساب',
      switchAccount: 'تغییر حساب',
      signInButton: 'ورود / ثبت‌نام',
      guestLabel: 'کاربر مهمان',
      errorMissing: 'لطفاً ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری وارد کنید.',
      signedInToast: 'به FENZO خوش آمدید',
      registeredToast: 'حساب FENZO با موفقیت ساخته شد',
    },
    notifications: {
      title: 'اعلان‌ها',
      subtitle: 'اطلاعیه‌های اکران‌های تازه و یادآورهای پخش FENZO.',
      markAllRead: 'خواندن همه',
      empty: 'اعلان خوانده‌نشده‌ای وجود ندارد.',
      unreadLabel: 'خوانده‌نشده',
      watchTitle: 'مشاهده اثر',
    },
    premiumPage: {
      brandName: 'FENZO PREMIUM',
      tagline: 'دروازه تجربه سینمایی خود را بگشایید.',
      heroKicker: 'عضویت ویژه FENZO',
      heroHeadline: 'فراتر از یک تماشای ساده.',
      heroSubtitle:
        'فیلم‌ها و سریال‌ها را در یک تجربه سرگرمی لوکس و سینمایی که پیرامون سلیقه شما طراحی شده تجربه کنید.',
      explorePlansCta: 'مشاهده طرح‌های ویژه',
      discoverBenefitsCta: 'کشف مزایای عضویت',
      plansKicker: 'طرح‌های اشتراک',
      plansTitle: 'دوره اشتراک سینمایی خود را انتخاب کنید',
      plansSubtitle:
        'طرح متناسب با سبک تماشای خود را در وب، موبایل و تلویزیون هوشمند انتخاب کنید.',
      plansPricingNotice:
        'مبالغ نمایش‌داده‌شده تعرفه‌های قابل تنظیم کاتالوگ هستند و آماده اتصال به درگاه پرداخت واقعی شما می‌باشند.',
      selectPlanCta: 'انتخاب و ادامه',
      currentActiveLabel: 'طرح فعلی',
      popularLabel: 'پیشنهاد ویژه 4K',
      bestValueLabel: 'اشتراک یک‌ساله',
      comparisonKicker: 'مقایسه طرح‌ها',
      comparisonTitle: 'مقایسه دقیق امکانات هر اشتراک',
      comparisonSubtitle:
        'نمای شفاف از حداکثر کیفیت تصویر، تعداد دستگاه‌های هم‌زمان و پشتیبانی پلتفرم‌ها.',
      comparisonFeatureHeader: 'امکانات',
      includedText: 'شامل می‌شود',
      benefitsKicker: 'تجربه اختصاصی اعضا',
      benefitsTitle: 'طراحی‌شده برای مخاطبان حرفه‌ای سینما',
      benefitsSubtitle:
        'تمامی بخش‌های FENZO با تمرکز بر وضوح تصویر، سینمای ایران و جهان و پخش روان ساخته شده‌اند.',
      trustKicker: 'اعتماد و شفافیت',
      trustTitle: 'شرایط شفاف پیش از خرید اشتراک',
      trustSubtitle:
        'چرخه تمدید روشن، لغو آسان بدون قید پنهان و انتقال امن پرداخت به درگاه رسمی.',
      faqKicker: 'پرسش‌های متداول',
      faqTitle: 'سوالات رایج درباره FENZO Premium',
      faqSubtitle:
        'همه نکات درباره طرح‌ها، کیفیت پخش، دستگاه‌های پشتیبانی‌شده و فرآیند پرداخت.',
      finalHeadline: 'تجربه سینمایی بعدی شما از اینجا آغاز می‌شود.',
      finalSubtitle:
        'وارد دنیای فیلم‌های برگزیده جهان، آثار ماندگار ایرانی و عربی و تولیدات اختصاصی FENZO شوید.',
      finalCta: 'دریافت اشتراک ویژه',
      checkout: {
        title: 'تکمیل اشتراک FENZO Premium',
        subtitle: 'خلاصه سفارش خود را بررسی کرده و از طریق روش پرداخت دلخواه ادامه دهید.',
        summaryTitle: 'خلاصه پرداخت',
        planLabel: 'طرح انتخاب‌شده',
        durationLabel: 'دوره اشتراک',
        qualityLabel: 'حداکثر کیفیت',
        screensLabel: 'دستگاه هم‌زمان',
        configuredTotalLabel: 'مبلغ پیکربندی‌شده',
        emailLabel: 'ایمیل حساب کاربری',
        emailPlaceholder: 'name@fenzocinema.com',
        paymentMethodLabel: 'روش پرداخت',
        methods: {
          card_gateway: 'درگاه امن پرداخت بانکی',
          card_gateway_desc: 'انتقال به نشست رمزگذاری‌شده درگاه رسمی (بدون ذخیره اطلاعات کارت)',
          digital_wallet: 'کیف پول دیجیتال',
          digital_wallet_desc: 'پرداخت سریع از طریق نشست کیف پول درگاه',
          direct_billing: 'درگاه شریک / کد اعتبار',
          direct_billing_desc: 'تایید پرداخت از طریق شریک پرداخت منطقه‌ای',
        },
        promoLabel: 'کد تخفیف (اختیاری)',
        promoPlaceholder: 'در صورت داشتن کد معتبر وارد کنید',
        promoApply: 'بررسی',
        promoNotice: 'اعتبار کدهای تخفیف مستقیماً توسط درگاه پرداخت متصل‌شده بررسی می‌شود.',
        termsAgree: 'شرایط دوره پرداخت، تمدید و امکان لغو اشتراک را مطالعه و تایید می‌کنم.',
        submitCta: 'ادامه به درگاه پرداخت',
        processingCta: 'در حال اتصال به درگاه...',
        previewActivateCta: 'اعمال طرح برای پیش‌نمایش در برنامه',
        cancelCta: 'انصراف',
        providerBannerTitle: 'وضعیت اتصال درگاه پرداخت',
        confirmedTitle: 'طرح اشتراک اعمال شد',
        confirmedSubtitle: 'سطح اشتراک پروفایل FENZO شما برای این نشست به‌روزرسانی شد.',
        previewConfirmedToast: 'پیش‌نمایش اشتراک ویژه FENZO فعال شد',
        doneCta: 'بازگشت به FENZO',
      },
    },
  },
};
