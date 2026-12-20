/**
 * wedding.config.ts — the ONE file you edit to personalize the card.
 *
 * Everything here is strongly typed. The page, motion engine and metadata
 * all read from this object. Change a value and the site updates on save.
 *
 * Bengali numerals: the countdown converts Arabic digits (0-9) to Bengali
 * digits (০-৯) automatically via the toBengaliDigits() helper. You can write
 * dates/times in either script in the string fields below.
 */

export type EventItem = {
  n: string;             // ordinal, e.g. "১"
  title: string;         // "আইবুড়োভাত"
  date: string;          // "১০ ডিসেম্বর"
  bengaliDate?: string;  // Optional Bengali calendar date, e.g. "২৫ অগ্রহায়ণ"
  time: string;          // "বিকেল ৫টা"
  image: string;         // "/assets/ev-bhaat.webp"
  main?: boolean;        // highlight the wedding ceremony card
  decoration?: "notes" | "twinkle";
};

export type WeddingConfig = {
  // Core identity
  locale: "bn" | "en";
  coupleNames: { groom: string; bride: string };
  coupleNamesScript: string;       // "অর্ণব ও মেঘলা" for hero display line
  titleArtwork: string;            // path to the big title PNG/WEBP (optional, defaults ship)
  mantra: string;                  // "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥"
  heroSubtitle: string;            // "সপরিবারে সাদর আমন্ত্রণ"
  sanskritCouplet?: string;        // optional romantic couplet below mantra

  // Dates
  weddingDateISO: string;          // used by countdown — must be a Date-parseable ISO string
  dateDisplay: {
    day: string;                   // "১২"
    monthYear: string;             // "ডিসেম্বর ২০২৬"
    weekday: string;               // "শনিবার"
    auspicious: string;            // "শুভ লগ্ন · সন্ধ্যা ৭:৩০"
    bengaliDate?: string;          // optional: "২৫ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ"
  };

  // Section labels (all Bengali in the default)
  labels: {
    envTop: string;                // "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥"
    envHint: string;               // "খামটি খুলতে ছুঁয়ে দিন"
    openEnvAria: string;
    musicOnAria: string;
    musicOffAria: string;
    scrollCue: string;             // "নিচে নামুন"

    familiesEyebrow: string;       // "দুই পরিবারের মিলন"
    familiesTitle: string;         // "পাত্র ও পাত্রী"
    familiesIntro?: string;        // "যাদের নিয়ে আয়োজন"
    knotLabel: string;             // "গাঁটছড়া"
    roleGroom: string;             // "পাত্র"
    roleBride: string;             // "পাত্রী"
    father: string;                // "পিতা"
    mother: string;                // "মাতা"
    address: string;               // "ঠিকানা"

    dateEyebrow: string;           // "বিবাহের তারিখ"
    dateTitle: string;             // "শুভ দিনটি"
    dateSub: string;               // "শুভদৃষ্টির মতো, পান পাতা সরিয়ে দেখুন"
    revealBtnPre: string;          // "Don't want to scratch? "
    revealBtnLink: string;         // "Press here"
    countdownUnits: [string, string, string, string]; // দিন/ঘণ্টা/মিনিট/সেকেন্ড

    letterEyebrow: string;         // "সবিনয় নিবেদন"
    letterTitle: string;           // "আমাদের মনের কথা"
    letterRibbon: string;          // "সপরিবারে সাদর আমন্ত্রণ।"
    polaroid1: string;             // "দুটি মন"
    polaroid2: string;             // "সিঁদুরদান"

    scheduleEyebrow: string;       // "অনুষ্ঠানের সময়সূচি"
    scheduleTitle: string;         // "পাঁচটি শুভ মুহূর্ত"

    venueTitle: string;            // "বিবাহের স্থান"
    contactLabel: string;          // "যোগাযোগ:"
    mapDirCta: string;             // "ম্যাপে পথ দেখুন"
    phoneCta: string;              // "ফোন করুন"
    mapBadge: string;              // "পথ নির্দেশ দেখুন ↗"
    mapRiver: string;              // "হুগলি নদী"
    mapPark: string;               // "উদ্যান"
    mapVenueBadge: string;         // "শুভ বিবাহ ভবন"

    closingEyebrow: string;        // "শেষের মিষ্টি কথাটি"
    closingSign: string;           // "আপনাদের অপেক্ষায়,"
    closingFamily: string;         // "অর্ণব ও মেঘলার পরিবার"
    footerLine: string;            // "॥ শুভ বিবাহ ॥  ১২ · ১২ · ২০২৬"
  };

  // Families
  groom: {
    name: string;                  // "অর্ণব মুখোপাধ্যায়"
    father: string;
    mother: string;
    address: string;
    portrait: string;              // "/assets/groom.webp"
    portraitAlt: string;
  };
  bride: {
    name: string;
    father: string;
    mother: string;
    address: string;
    portrait: string;
    portraitAlt: string;
  };

  // Letter / about
  letter: {
    paragraphs: string[];          // each paragraph animates word-by-word
    attribution?: string;          // optional small italic line (e.g. "— রবীন্দ্রনাথ ঠাকুর")
    photoSelfie: string;           // "/assets/couple-selfie.webp"
    photoSelfieAlt: string;
    photoSindoor: string;
    photoSindoorAlt: string;
  };

  // Schedule — the 5 ceremony cards
  schedule: EventItem[];

  // Venue — primary (groom-side invitation → this is the reception).
  venue: {
    subtitle?: string;             // "প্রীতিভোজের স্থান"
    name: string;                  // "পাত্রের আবাসভবন"
    address: string[];
    phone: string;
    phoneDisplay: string;
    mapsDestination: string;
  };

  // Optional second venue — the biye (wedding ceremony) held at the
  // bride's house. When set, venue section shows two cards side by side.
  biyeVenue?: {
    subtitle: string;              // "বিয়ের স্থান"
    name: string;                  // "পাত্রীর আবাসভবন"
    address: string[];
    phone?: string;
    phoneDisplay?: string;
    mapsDestination: string;
  };

  // Closing
  closing: {
    archPhoto: string;
    archPhotoAlt: string;
    quote: string;
  };

  // Music
  music: {
    enabled: boolean;
    src: string;                   // "/assets/music.m4a"
    volume: number;                // 0..1
  };

  // RSVP (optional — enable to show a simple form link)
  rsvp: {
    enabled: boolean;
    submitUrl?: string;            // Formspree / Google Forms / your endpoint
  };

  // WhatsApp share — floating button that opens wa.me with prefilled text
  share: {
    enabled: boolean;
    message: string;               // sent as the WhatsApp text (URL auto-appended)
  };

  // Add-to-Calendar — generates a .ics download inline
  calendar: {
    enabled: boolean;
    title: string;                 // "সাধন ও প্রিয়াঙ্কার বিয়ে"
    description: string;
  };

  // Post-wedding state — after weddingDateISO passes the countdown is
  // replaced with this thank-you line so the page still reads right.
  postWedding: {
    enabled: boolean;
    message: string;               // "আপনাদের উপস্থিতিই আমাদের এই দিনটিকে পূর্ণ করেছে।"
  };

  // Standalone reception (বিবাহোত্তর প্রীতিভোজ) callout — separate from
  // the schedule card, lets you write a longer father's-voice invitation
  // in the classic Bengali wedding-card style.
  reception: {
    enabled: boolean;
    eyebrow: string;               // "বিবাহোত্তর প্রীতিভোজে"
    title: string;                 // "আনন্দ আয়োজন"
    body: string;                  // formal invitation text
    signedBy?: string;             // "ইতি, শ্রী বাবলু সরকার"
    date: string;                  // for inline display, e.g. "১ ফেব্রুয়ারি ২০২৭ · সন্ধ্যা ৭টা"
    bengaliDate?: string;          // "১৮ মাঘ ১৪৩৩ বঙ্গাব্দ"
    venueName: string;             // "পাত্রের বাড়ি"
    venueAddress: string[];        // ["শুকদেবপুর, দক্ষিণ দিনাজপুর", "– ৭৩৩১২৪"]
    image?: string;                // optional decorative image (e.g. couple-reception.webp)
  };

  // Theme accents — override any colour token here
  theme: Partial<{
    maroon: string; deep: string; sindoor: string; holud: string;
    gold: string; goldLt: string; ivory: string; ink: string; inkSoft: string; paan: string;
  }>;

  // Motion
  motion: {
    pointerTrailEnabled: boolean;
    petalsHero: number;             // default 30
    petalsClosing: number;          // default 40
  };
};

export const config: WeddingConfig = {
  locale: "bn",
  coupleNames: { groom: "সাধন", bride: "প্রিয়াঙ্কা" },
  coupleNamesScript: "সাধন ও প্রিয়াঙ্কা",
  // Generic "শুভ পরিণয়" blessing calligraphy — shareable by any family
  // member since it's not tied to a specific voice. Set to "" to hide.
  titleArtwork: "/assets/shubho-parinoy.webp",
  mantra: "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥",
  heroSubtitle: "সপরিবারে সাদর আমন্ত্রণ",
  sanskritCouplet: "যদিদং হৃদয়ং মম, তদিদং হৃদয়ং তব।",

  weddingDateISO: "2027-01-29T19:30:00+05:30",
  dateDisplay: {
    day: "২৯",
    monthYear: "জানুয়ারি ২০২৭",
    weekday: "শুক্রবার",
    auspicious: "শুভ লগ্ন · সন্ধ্যা ৭:৩০",
    bengaliDate: "১৫ মাঘ ১৪৩৩ বঙ্গাব্দ",
  },

  labels: {
    envTop: "॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥",
    envHint: "খামটি খুলতে ছুঁয়ে দিন",
    openEnvAria: "খামটি খুলুন",
    musicOnAria: "গান বন্ধ করুন",
    musicOffAria: "গান চালু করুন",
    scrollCue: "নিচে নামুন",

    familiesEyebrow: "দুই পরিবারের মিলন",
    familiesTitle: "পাত্র ও পাত্রী",
    familiesIntro: "যাদের নিয়ে আয়োজন",
    knotLabel: "গাঁটছড়া",
    roleGroom: "পাত্রের পরিবার",
    roleBride: "পাত্রীর পরিবার",
    father: "পিতা",
    mother: "মাতা",
    address: "ঠিকানা",

    dateEyebrow: "বিবাহের তারিখ",
    dateTitle: "শুভ দিনটি",
    dateSub: "শুভদৃষ্টির মতো, পান পাতা সরিয়ে দেখুন",
    revealBtnPre: "Don't want to scratch? ",
    revealBtnLink: "Press here",
    countdownUnits: ["দিন", "ঘণ্টা", "মিনিট", "সেকেন্ড"],

    letterEyebrow: "",
    letterTitle: "শুভ পরিণয়ে",
    letterRibbon: "— রবীন্দ্রনাথ ঠাকুর",
    polaroid1: "দুটি মন",
    polaroid2: "সিঁদুরদান",

    scheduleEyebrow: "অনুষ্ঠানের সময়সূচি",
    scheduleTitle: "দুটি শুভ মুহূর্ত",

    venueTitle: "অনুষ্ঠানের স্থান",
    contactLabel: "যোগাযোগ:",
    mapDirCta: "ম্যাপে পথ দেখুন",
    phoneCta: "ফোন করুন",
    mapBadge: "পথ নির্দেশ দেখুন ↗",
    mapRiver: "পুনর্ভবা নদী",
    mapPark: "উদ্যান",
    mapVenueBadge: "পাত্রের বাড়ি",

    closingEyebrow: "শেষের মিষ্টি কথাটি",
    closingSign: "আপনাদের অপেক্ষায়,",
    closingFamily: "সাধন ও প্রিয়াঙ্কার পরিবার",
    footerLine: "॥ শুভ বিবাহ ॥  ২৯ · ০১ · ২০২৭",
  },

  groom: {
    name: "সাধন সরকার",
    father: "শ্রী বাবলু সরকার",
    mother: "স্বর্গীয়া তাপসী সরকার",
    address: "শুকদেবপুর, দক্ষিণ দিনাজপুর",
    portrait: "/assets/groom.webp",
    portraitAlt: "বরের সাজে সাধন",
  },
  bride: {
    name: "প্রিয়াঙ্কা সন্ন্যাসী",
    father: "স্বর্গীয় রতন সন্ন্যাসী",
    mother: "শ্রীমতী লক্ষী সন্ন্যাসী",
    address: "গঙ্গারামপুর, দক্ষিণ দিনাজপুর",
    portrait: "/assets/bride.webp",
    portraitAlt: "কনের সাজে প্রিয়াঙ্কা",
  },

  letter: {
    paragraphs: [
      "নূতন পথের যাত্রী দুটি পৌঁছেছে বাহির প্রাঙ্গণে,",
      "যোগ করে দাও, এক করে দাও, হৃদয়ে সূতোর বন্ধনে।",
    ],
    photoSelfie: "/assets/couple-selfie.webp",
    photoSelfieAlt: "অর্ণব ও মেঘলা, হাসিমুখে",
    photoSindoor: "/assets/couple-sindoor.webp",
    photoSindoorAlt: "সিঁদুরদানের মুহূর্ত",
  },

  // Groom-side invite — only the two ceremonies the groom's family hosts:
  // the main wedding (বিয়ে ও শুভদৃষ্টি) and the reception (বৌভাত) the
  // day after. To add/remove more, just push/splice entries here.
  schedule: [
    { n: "১", title: "বিয়ে ও শুভদৃষ্টি", date: "২৯ জানুয়ারি", bengaliDate: "১৫ মাঘ ১৪৩৩", time: "সন্ধ্যা ৭:৩০", image: "/assets/ev-biye.webp", main: true },
    { n: "২", title: "প্রীতিভোজ",        date: "১ ফেব্রুয়ারি", bengaliDate: "১৮ মাঘ ১৪৩৩", time: "সন্ধ্যা ৭টা",  image: "/assets/couple-reception.webp" },
  ],

  venue: {
    subtitle: "প্রীতিভোজের স্থান",
    name: "পাত্রের আবাসভবন",
    address: ["শুকদেবপুর, দক্ষিণ দিনাজপুর"],
    phone: "+919563666974",
    phoneDisplay: "95636 66974",
    mapsDestination: "Sukhdebpur, Dakshin Dinajpur, West Bengal 733124",
  },
  // biyeVenue removed — groom-side invite shows only the reception venue.
  // To re-enable, restore the biyeVenue object here with subtitle/name/
  // address/mapsDestination fields.

  closing: {
    archPhoto: "/assets/couple-full.webp",
    archPhotoAlt: "বর-কনের সাজে অর্ণব ও মেঘলা",
    quote: "“দুটি মনের এক বন্ধনে, দুটি পরিবারের এক মিলনে—শুরু হোক ভালোবাসার এক নতুন গল্প।”",
  },

  music:  { enabled: true, src: "/assets/music.m4a", volume: 0.55 },
  rsvp:   { enabled: false, submitUrl: "#PLEASE-SET-YOUR-GOOGLE-FORM-OR-FORMSPREE-URL" },
  share: {
    enabled: false,
    message: "সাধন ও প্রিয়াঙ্কার বিয়ের নিমন্ত্রণ — ২৯ জানুয়ারি ২০২৭, শুকদেবপুর, দক্ষিণ দিনাজপুর।",
  },
  calendar: {
    enabled: false,
    title: "সাধন ও প্রিয়াঙ্কার বিয়ে",
    description: "শুভ লগ্ন · সন্ধ্যা ৭:৩০ · পাত্রের বাড়ি, শুকদেবপুর",
  },
  postWedding: {
    enabled: true,
    message: "আপনাদের উপস্থিতিই আমাদের এই দিনটিকে পূর্ণ করেছে। ❤️",
  },
  reception: {
    enabled: true,
    eyebrow: "বিবাহোত্তর প্রীতিভোজে",
    title: "আনন্দ আয়োজন",
    body: "আগামী ১ ফেব্রুয়ারি ২০২৭ (১৮ মাঘ ১৪৩৩ বঙ্গাব্দ) তারিখে আমার জ্যেষ্ঠ পুত্র সাধন-এর বিবাহোত্তর প্রীতিভোজে আপনার সবান্ধব উপস্থিতি একান্তভাবে কামনা করি।",
    signedBy: "ইতি, শ্রী বাবলু সরকার",
    date: "১ ফেব্রুয়ারি ২০২৭ · সন্ধ্যা ৭টা",
    bengaliDate: "১৮ মাঘ ১৪৩৩ বঙ্গাব্দ",
    venueName: "পাত্রের আবাসভবন",
    venueAddress: ["শুকদেবপুর, দক্ষিণ দিনাজপুর", "– ৭৩৩১২৪"],
    image: "/assets/couple-full.webp",
  },
  theme:  {},   // override any colour here, e.g. { sindoor: "#a50e18" }

  motion: { pointerTrailEnabled: true, petalsHero: 30, petalsClosing: 40 },
};

export default config;
