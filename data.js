/* ==========================================================================
   Portfolio Data — Verified CV Facts + Editable Placeholders
   Khánh Chi can edit any field right in the UI (via "Studio Edit Mode")
   or directly in this file. No unverified facts are invented here.
   ========================================================================== */

window.PORTFOLIO_DEFAULTS = {
  profile: {
    siteTitle: "MY LIFE, MY SOUNDTRACK",
    heroHeadline: "THIS IS MY FREQUENCY.",
    fullName: "Phan Thị Khánh Chi",
    shortName: "Khánh Chi",
    title: "Digital Marketing Student",
    university: "Foreign Trade University",
    location: "Hanoi",
    email: "khanhchiuni24@gmail.com",
    phone: "+84 47924106",
    linkedinUrl: "",
    linkedinPlaceholder: "[Editable: Add your LinkedIn URL]",
    heroIntro:
      "Digital Marketing student at Foreign Trade University in Hanoi — turning audience insights into meaningful brand stories, guided by empathy, creativity, and a lifelong love for singing.",
    portraitUrl: "", // Upload in UI or place assets/portrait.jpg
    cvPdfUrl: "" // Upload in UI or generate printable CV from verified profile
  },

  about: {
    leadQuote:
      "As an ISFP, I bring empathy, adaptability, and initiative to every team I join.",
    bio:
      "I enjoy understanding people's needs — whether they're users, clients, or partners — and turning those insights into meaningful action. I'm open to challenges and see every experience as a chance to grow, communicate better, and deliver value.",
    singingStory:
      "[Editable: Share how singing and music shape your creative voice, stage confidence, and approach to storytelling.]",
    educationDetails: "Foreign Trade University — Digital Marketing",
    educationNote: "[Editable: Expected graduation year, GPA, or notable coursework]",
    personality: "ISFP · Empathy · Adaptability · Initiative",
    interests: ["Singing", "Learning", "Vlogging"],
    strengths: ["Communication", "Creativity", "Teamwork", "Adaptability", "Content Creation"]
  },

  journey: [
    {
      id: "track-01",
      trackNumber: "01",
      category: "Internship",
      title: "Marketing Staff",
      organization: "SUT — A SaaS Start-up",
      period: "04/2025 – Present",
      tasks: [
        "Product Development",
        "Marketing",
        "Business Development"
      ],
      note: "[Editable: Add key campaigns, product launches, or measurable outcomes from SUT.]",
      isPlaceholder: false
    },
    {
      id: "track-02",
      trackNumber: "02",
      category: "Internship",
      title: "Account Intern",
      organization: "Công ty TNHH SX KD Giày Việt Đức",
      period: "07/2024 – Present",
      tasks: [
        "KOL / KOC Booking"
      ],
      note: "[Editable: Add number of KOL/KOC collaborations, campaign scope, or performance highlights.]",
      isPlaceholder: false
    },
    {
      id: "track-03",
      trackNumber: "03",
      category: "Internship",
      title: "UAE Embassy Intern",
      organization: "Embassy of the United Arab Emirates",
      period: "12/2025 – 01/2026",
      tasks: [
        "Files organizing"
      ],
      note: "[Editable: Add key takeaways from working in a diplomatic environment.]",
      isPlaceholder: false
    },
    {
      id: "track-04",
      trackNumber: "04",
      category: "Exchange",
      title: "International Exchange in South Korea",
      organization: "[Editable: Host University & City, South Korea]",
      period: "[Editable: Semester / Year]",
      tasks: [
        "[Editable: Key marketing or cultural courses taken in Korea]",
        "[Editable: Cross-cultural collaboration & Korean language immersion]"
      ],
      note: "[Editable: Describe how living and studying in South Korea broadened your global perspective.]",
      isPlaceholder: true
    },
    {
      id: "track-05",
      trackNumber: "05",
      category: "Leadership",
      title: "Finalist — Speak To Lead",
      organization: "Supported by the U.S. Embassy",
      period: "09/2022 – 05/2024",
      tasks: [
        "Public speaking and leadership training program for Vietnamese students."
      ],
      note: "[Editable: Add your speech topic, team experience, or leadership takeaway.]",
      isPlaceholder: false
    },
    {
      id: "track-06",
      trackNumber: "06",
      category: "Extracurricular",
      title: "Finalist — Talk Green Future",
      organization: "Organized by Vingroup",
      period: "09/2022 – 05/2024",
      tasks: [
        "Public speaking and debate contest focused on green innovation."
      ],
      note: "[Editable: Add the debate motion or green innovation idea you championed.]",
      isPlaceholder: false
    },
    {
      id: "track-07",
      trackNumber: "07",
      category: "Extracurricular",
      title: "[Editable: Student Club / Extracurricular Leadership Role]",
      organization: "[Editable: FTU Club or Organization Name]",
      period: "[Editable: Dates]",
      tasks: [
        "[Editable: Leadership responsibilities, events organized, or team size led]"
      ],
      note: "[Editable: Share what this extracurricular experience taught you about community and leadership.]",
      isPlaceholder: true
    }
  ],

  projects: [
    {
      id: "fami",
      catalog: "SIDE A · #KC-01",
      name: "Fami",
      coverStyle: "fami",
      tagline: "[Editable: Campaign or brand strategy subtitle]",
      role: "[Editable: Add your role in Fami project]",
      timeline: "[Editable: Month / Year]",
      contributions: "[Editable: Describe your research, creative concept, content, or media plan contributions.]",
      results: "[Editable: Add measurable results, competition placement, or key learnings.]"
    },
    {
      id: "pnj",
      catalog: "SIDE A · #KC-02",
      name: "PNJ",
      coverStyle: "pnj",
      tagline: "[Editable: Campaign or brand strategy subtitle]",
      role: "[Editable: Add your role in PNJ project]",
      timeline: "[Editable: Month / Year]",
      contributions: "[Editable: Describe your target insight, storytelling, or activation contributions.]",
      results: "[Editable: Add measurable results, pitch feedback, or key learnings.]"
    },
    {
      id: "datadude",
      catalog: "SIDE A · #KC-03",
      name: "DataDude",
      coverStyle: "datadude",
      tagline: "[Editable: Data / marketing project subtitle]",
      role: "[Editable: Add your role in DataDude project]",
      timeline: "[Editable: Month / Year]",
      contributions: "[Editable: Describe your analytical, marketing, or product communication work.]",
      results: "[Editable: Add measurable results or impact metrics.]"
    },
    {
      id: "gom-but",
      catalog: "SIDE B · #KC-04",
      name: "Gốm Bụt",
      coverStyle: "gombut",
      tagline: "[Editable: Craft / branding project subtitle]",
      role: "[Editable: Add your role in Gốm Bụt project]",
      timeline: "[Editable: Month / Year]",
      contributions: "[Editable: Describe your brand storytelling, content creation, or campaign execution.]",
      results: "[Editable: Add measurable results, reach, or community response.]"
    },
    {
      id: "tedxyouth-namha",
      catalog: "SIDE B · #KC-05",
      name: "TEDxYouth@NamHa",
      coverStyle: "tedx",
      tagline: "[Editable: Event / communication subtitle]",
      role: "[Editable: Add your role in TEDxYouth@NamHa]",
      timeline: "[Editable: Month / Year]",
      contributions: "[Editable: Describe your speaker curation, marketing, or stage/communications work.]",
      results: "[Editable: Add attendance, engagement, or event milestones.]"
    }
  ],

  skills: {
    channels: [
      {
        name: "Marketing",
        tag: "[Editable: Focus area, e.g. Brand & Digital]",
        level: 4,
        maxLevel: 5
      },
      {
        name: "Communication",
        tag: "Public Speaking · Stakeholder Empathy",
        level: 5,
        maxLevel: 5
      },
      {
        name: "Content Creation",
        tag: "Storytelling · Vlogging · Visuals",
        level: 4,
        maxLevel: 5
      },
      {
        name: "Research",
        tag: "[Editable: Consumer & Market Insights]",
        level: 4,
        maxLevel: 5
      },
      {
        name: "Presentation",
        tag: "Speak To Lead & Talk Green Future Finalist",
        level: 5,
        maxLevel: 5
      }
    ],
    languages: [
      {
        name: "English",
        level: "C2",
        note: "Proficient — Verified from CV (Public speaking & debate finalist)",
        accent: "burgundy"
      },
      {
        name: "Korean",
        level: "Beginner",
        note: "Verified from CV · [Editable: Add TOPIK or exchange practice note]",
        accent: "pink"
      }
    ],
    studioTraits: ["Teamwork", "Adaptability", "Creativity", "ISFP Empathy", "Singing"]
  },

  tracks: [
    {
      id: "freq-01",
      title: "This Is My Frequency",
      subtitle: "Side A · Intro Acoustic Pad",
      durationLabel: "0:48",
      bpm: 84,
      chords: [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 349.23]  // G6
      ]
    },
    {
      id: "freq-02",
      title: "Seoul Reverie",
      subtitle: "Side A · Exchange Interlude",
      durationLabel: "0:56",
      bpm: 76,
      chords: [
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [196.0, 246.94, 293.66, 392.0],  // G
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 440.0]   // Am
      ]
    },
    {
      id: "freq-03",
      title: "Stage & Voice",
      subtitle: "Side B · Vocal Warmup Instrumental",
      durationLabel: "0:52",
      bpm: 90,
      chords: [
        [246.94, 293.66, 369.99, 440.0], // Bm7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [220.0, 277.18, 329.63, 392.0],  // A7
        [146.83, 220.0, 293.66, 369.99]  // Dmaj7
      ]
    }
  ]
};
