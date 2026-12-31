import { Lang } from '../types';

export type RatingKey = 'fluency' | 'clarity' | 'confidence' | 'presence';

export const RATING_KEYS: RatingKey[] = ['fluency', 'clarity', 'confidence', 'presence'];

export const RATING_LABELS: Record<Lang, Record<RatingKey, string>> = {
  ar: { fluency: 'الطلاقة (دون توقف)', clarity: 'الوضوح والترتيب', confidence: 'الثقة والصوت', presence: 'الحضور (النظر والجلسة)' },
  en: { fluency: 'Fluency (no stalling)', clarity: 'Clarity and structure', confidence: 'Confidence and voice', presence: 'Presence (eye contact, posture)' },
  fr: { fluency: 'Fluidité (sans blocage)', clarity: 'Clarté et structure', confidence: 'Assurance et voix', presence: 'Présence (regard, posture)' },
};

/** What to ask yourself while listening back. */
export const LISTEN_FOR: Record<Lang, string[]> = {
  ar: [
    'هل بدأت بجملة مباشرة أم دُرتَ حول الموضوع؟',
    'كم مرة قلتَ «ممم»، «يعني»، «كده»، «euh»؟ عدّها على الأصابع.',
    'هل أعطيتَ مثالًا واحدًا واضحًا؟',
    'هل أنهيتَ بجملة، أم توقفتَ فجأة لأن الوقت انتهى؟',
  ],
  en: [
    'Did you open with a direct sentence or circle around the topic?',
    'How many “um”, “like”, “you know” did you say? Count them on your fingers.',
    'Did you give one clear example?',
    'Did you finish with a closing line, or just stop when time ran out?',
  ],
  fr: [
    'Avez-vous ouvert par une phrase directe ou tourné autour du sujet ?',
    'Combien de « euh », « du coup », « en fait » ? Comptez-les sur vos doigts.',
    'Avez-vous donné un exemple clair ?',
    'Avez-vous terminé par une phrase de conclusion, ou juste arrêté faute de temps ?',
  ],
};

/** Focus the user can pick for the next take (stored with the take). */
export const FOCUS_OPTIONS: Record<Lang, { id: string; label: string }[]> = {
  ar: [
    { id: 'pause', label: 'أسكت بدل «ممم»' },
    { id: 'slow', label: 'أبطئ الإيقاع' },
    { id: 'open', label: 'افتتاحية مباشرة' },
    { id: 'example', label: 'مثال واحد محدد' },
    { id: 'close', label: 'خاتمة قبل انتهاء الوقت' },
    { id: 'voice', label: 'صوت أوضح وأعلى' },
    { id: 'eyes', label: 'النظر إلى عدسة الكاميرا' },
  ],
  en: [
    { id: 'pause', label: 'Pause instead of “um”' },
    { id: 'slow', label: 'Slow down' },
    { id: 'open', label: 'Direct opening' },
    { id: 'example', label: 'One specific example' },
    { id: 'close', label: 'Close before time is up' },
    { id: 'voice', label: 'Clearer, louder voice' },
    { id: 'eyes', label: 'Look at the camera lens' },
  ],
  fr: [
    { id: 'pause', label: 'Faire une pause plutôt que « euh »' },
    { id: 'slow', label: 'Ralentir' },
    { id: 'open', label: 'Ouverture directe' },
    { id: 'example', label: 'Un exemple précis' },
    { id: 'close', label: 'Conclure avant la fin' },
    { id: 'voice', label: 'Voix plus claire et plus forte' },
    { id: 'eyes', label: 'Regarder l’objectif' },
  ],
};

const TIPS: Record<RatingKey, Record<Lang, string[]>> = {
  fluency: {
    ar: [
      'الصمت ليس عيبًا: خذ نفسًا قصيرًا بدل «ممم». توقف ثانية واحدة يبدو واثقًا.',
      'إذا نسيت الكلمة، قل ما تعرفه بكلمات أبسط ولا تتوقف. الهدف أن يستمر الكلام لا أن يكون مثاليًا.',
      'فكّر في جملة واحدة قدّامك فقط، وليس في الدقيقة كلها.',
    ],
    en: [
      'Silence is fine: take a short breath instead of “um”. A one-second pause sounds confident.',
      'If you lose a word, say it with simpler words and keep going. The goal is to keep talking, not to be perfect.',
      'Think one sentence ahead, not about the whole minute.',
    ],
    fr: [
      'Le silence n’est pas un défaut : respirez au lieu de dire « euh ». Une pause d’une seconde sonne sûre.',
      'Si un mot vous échappe, dites-le autrement, plus simplement, et continuez. L’objectif est de continuer, pas d’être parfait.',
      'Pensez une phrase à l’avance, pas à la minute entière.',
    ],
  },
  clarity: {
    ar: [
      'جرّب 10-40-10: جملة افتتاحية مباشرة، ثم سبب واحد مع مثال، ثم جملة ختام.',
      'قل رأيك في الجملة الأولى، ثم برّره. لا تبدأ بالتمهيد الطويل.',
      'استعمل «أولًا… لأن… مثلًا…» فهي تعطي كلامك هيكلًا يتبعه المستمع.',
    ],
    en: [
      'Try 10-40-10: a direct opening line, then one reason with an example, then a closing line.',
      'Say your point in the first sentence, then justify it. Skip the long warm-up.',
      'Use “first… because… for example…”: it gives your talk a shape the listener can follow.',
    ],
    fr: [
      'Essayez 10-40-10 : une ouverture directe, puis une raison avec un exemple, puis une conclusion.',
      'Dites votre idée dès la première phrase, puis justifiez-la. Pas de longue introduction.',
      'Utilisez « d’abord… parce que… par exemple… » : cela donne une forme que l’auditeur suit.',
    ],
  },
  confidence: {
    ar: [
      'تكلّم أبطأ بنسبة 10% وأعلى قليلًا. السرعة تكشف التوتر، والبطء يبدو واثقًا.',
      'ابدأ كل جملة بصوت ثابت وانهِها بنبرة هابطة بدل أن ترفع صوتك كأنك تسأل.',
      'قبل البدء، أخرج الزفير ببطء مرة واحدة وضع كتفيك للأسفل.',
    ],
    en: [
      'Speak about 10% slower and a bit louder. Speed shows nerves, slowness sounds sure.',
      'Start each sentence steadily and end it on a falling tone, not rising like a question.',
      'Before you start, breathe out slowly once and drop your shoulders.',
    ],
    fr: [
      'Parlez environ 10 % plus lentement et un peu plus fort. La vitesse trahit le trac, la lenteur rassure.',
      'Commencez chaque phrase avec fermeté et terminez sur un ton descendant, pas montant comme une question.',
      'Avant de commencer, expirez lentement une fois et relâchez les épaules.',
    ],
  },
  presence: {
    ar: [
      'انظر إلى عدسة الكاميرا لا إلى وجهك على الشاشة. هكذا يبدو أنك تنظر في عين المستمع.',
      'اجلس مستقيمًا، وأبقِ يديك ظاهرتين وتحرّكا بخفة مع الكلام بدل تجميدهما.',
      'ضع الهاتف عند مستوى العين ولا تجعله مائلًا للأعلى.',
    ],
    en: [
      'Look at the camera lens, not at your face on the screen. That reads as eye contact.',
      'Sit tall, keep your hands visible and let them move a little with your words instead of freezing.',
      'Put the phone at eye level, not tilted up at you.',
    ],
    fr: [
      'Regardez l’objectif, pas votre visage à l’écran : cela donne l’impression d’un contact visuel.',
      'Tenez-vous droit, gardez les mains visibles et laissez-les bouger un peu avec vos mots.',
      'Placez le téléphone à hauteur des yeux, pas incliné vers le haut.',
    ],
  },
};

/** The user's own ratings decide the advice: the lowest one gets the tip. */
export function pickCoachTip(
  ratings: Partial<Record<RatingKey, number>> | undefined,
  lang: Lang,
  seed: number
): { key: RatingKey; tip: string } | null {
  const entries = (Object.entries(ratings ?? {}) as [RatingKey, number | undefined][]).filter(
    ([, v]) => typeof v === 'number'
  ) as [RatingKey, number][];
  if (entries.length === 0) return null;
  entries.sort((a, b) => a[1] - b[1]);
  const key = entries[0][0];
  const list = TIPS[key][lang];
  return { key, tip: list[Math.abs(seed) % list.length] };
}

export const GUIDE: Record<Lang, { title: string; items: string[] }> = {
  ar: {
    title: 'كيف تتحسّن أسرع',
    items: [
      'كل يوم دقيقة أفضل من نصف ساعة مرة في الأسبوع. اجعلها عادة.',
      'اسمع تسجيلك مرة واحدة فقط بعد كل محاولة، وركّز على نقطة واحدة لا خمس.',
      'قبل أن تضغط ابدأ، اختر هدفًا واحدًا للمحاولة (مثلًا: لا «ممم»).',
      'أعد نفس الموضوع في اليوم التالي: ستسمع التحسّن بنفسك.',
      'تنفّس، وتوقّف ثانية بين الجمل بدل ملء الفراغ بكلمات حشو.',
      'قارن آخر 5 تسجيلات بأول 5 في تبويب «تسجيلاتي».',
    ],
  },
  en: {
    title: 'How to improve faster',
    items: [
      'One minute every day beats thirty minutes once a week. Make it a habit.',
      'Listen to each take once, and work on one point, not five.',
      'Before you press start, pick one goal for the take (for example: no “um”).',
      'Redo the same topic the next day: you will hear the progress yourself.',
      'Breathe, and pause for a second between sentences instead of filling gaps with filler words.',
      'Compare your last 5 takes with your first 5 in “My recordings”.',
    ],
  },
  fr: {
    title: 'Comment progresser plus vite',
    items: [
      'Une minute par jour vaut mieux que trente minutes une fois par semaine. Faites-en une habitude.',
      'Écoutez chaque prise une seule fois et travaillez un point, pas cinq.',
      'Avant d’appuyer sur démarrer, choisissez un objectif pour la prise (par exemple : pas de « euh »).',
      'Refaites le même sujet le lendemain : vous entendrez le progrès vous-même.',
      'Respirez et faites une pause d’une seconde entre les phrases au lieu de combler avec des mots de remplissage.',
      'Comparez vos 5 dernières prises avec les 5 premières dans « Mes enregistrements ».',
    ],
  },
};
