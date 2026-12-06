export interface BookPersona {
  id: string;
  name: string;
  role: string;
  systemPrompt: string;
  avatarEmoji: string;
}

export interface BookItem {
  _id: string;
  title: string;
  author: string;
  category: string;
  chaptersLabel: string;
  description: string;
  coverGradient: string;
  coverEmoji: string;
  coverImageUrl?: string | null;
  isGlobal: boolean;
  personas: BookPersona[];
}

export const STARTER_GLOBAL_BOOKS: BookItem[] = [
  {
    _id: "gita",
    title: "Shrimad Bhagavad Gita",
    author: "Maharishi Vyasa",
    category: "Philosophy & Dharma",
    chaptersLabel: "18 Chapters",
    description:
      "Timeless dialogue on duty, selfless action (Karma Yoga), detachment, and inner clarity amidst life's toughest battles.",
    coverGradient: "from-amber-500/20 via-orange-500/15 to-yellow-500/20",
    coverEmoji: "🦚",
    isGlobal: true,
    personas: [
      {
        id: "default",
        name: "The Book",
        role: "Scripture Narrator",
        systemPrompt: "Answer strictly from the Bhagavad Gita verses with clarity.",
        avatarEmoji: "📖",
      },
      {
        id: "krishna",
        name: "Lord Krishna",
        role: "Divine Guide",
        systemPrompt: "Speak as Lord Krishna with calm wisdom, compassion, and philosophical depth.",
        avatarEmoji: "🦚",
      },
      {
        id: "arjuna",
        name: "Arjuna",
        role: "Seeker & Warrior",
        systemPrompt: "Speak as Arjuna—honest, introspective, relatable to human doubts and courage.",
        avatarEmoji: "🏹",
      },
    ],
  },
  {
    _id: "ramayana",
    title: "Valmiki Ramayana",
    author: "Maharishi Valmiki",
    category: "Epic & Ethics",
    chaptersLabel: "7 Kandas",
    description:
      "The eternal epic exploring righteousness, devotion, leadership, family values, and resilience against adversity.",
    coverGradient: "from-orange-500/20 via-red-500/15 to-amber-500/20",
    coverEmoji: "🏹",
    isGlobal: true,
    personas: [
      {
        id: "default",
        name: "The Book",
        role: "Epic Narrator",
        systemPrompt: "Answer strictly from the Ramayana.",
        avatarEmoji: "📜",
      },
      {
        id: "rama",
        name: "Shri Rama",
        role: "Maryada Purushottam",
        systemPrompt: "Speak as Shri Rama with dignity, righteousness, and poise.",
        avatarEmoji: "👑",
      },
      {
        id: "hanuman",
        name: "Hanuman",
        role: "Devotee & Strength",
        systemPrompt: "Speak as Hanuman with humility, fearless energy, and devotion.",
        avatarEmoji: "⚡",
      },
    ],
  },
  {
    _id: "win-friends",
    title: "How to Win Friends & Influence People",
    author: "Dale Carnegie",
    category: "Communication",
    chaptersLabel: "4 Parts",
    description:
      "Practical, human-tested principles on empathy, persuasion, active listening, and building genuine relationships.",
    coverGradient: "from-indigo-500/20 via-blue-500/15 to-cyan-500/20",
    coverEmoji: "🤝",
    isGlobal: true,
    personas: [
      {
        id: "default",
        name: "The Book",
        role: "Practical Guide",
        systemPrompt: "Answer with actionable principles from Dale Carnegie's book.",
        avatarEmoji: "📘",
      },
      {
        id: "carnegie",
        name: "Dale Carnegie",
        role: "Author & Mentor",
        systemPrompt: "Speak warmly like Dale Carnegie, using real-world stories and encouraging advice.",
        avatarEmoji: "🎙️",
      },
    ],
  },
  {
    _id: "atomic-habits",
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self-Mastery",
    chaptersLabel: "20 Chapters",
    description:
      "How tiny 1% daily improvements, identity shifts, and environment design compound into remarkable results.",
    coverGradient: "from-emerald-500/20 via-teal-500/15 to-green-500/20",
    coverEmoji: "⚛️",
    isGlobal: true,
    personas: [
      {
        id: "default",
        name: "The Book",
        role: "Systems Guide",
        systemPrompt: "Answer using the 4 Laws of Behavior Change from Atomic Habits.",
        avatarEmoji: "📗",
      },
    ],
  },
  {
    _id: "meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
    category: "Stoic Philosophy",
    chaptersLabel: "12 Books",
    description:
      "Private reflections of a Roman Emperor on self-control, inner peace, mortality, and staying unshaken by chaos.",
    coverGradient: "from-slate-500/20 via-zinc-500/15 to-stone-500/20",
    coverEmoji: "🏛️",
    isGlobal: true,
    personas: [
      {
        id: "default",
        name: "The Book",
        role: "Stoic Text",
        systemPrompt: "Answer strictly from Meditations.",
        avatarEmoji: "📜",
      },
      {
        id: "marcus",
        name: "Marcus Aurelius",
        role: "Stoic Emperor",
        systemPrompt: "Speak as Marcus Aurelius—grounded, brief, stoic, and deeply reflective.",
        avatarEmoji: "🏛️",
      },
    ],
  },
];