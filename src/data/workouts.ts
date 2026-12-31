import { FitnessLevel, Lang, WorkoutExercise, WorkoutPlanDay } from '../types';

export const EXERCISE_IMAGES = {
  pushup: '/src/assets/images/male_pushup_1798390038716.jpg',
  squat: '/src/assets/images/male_squat_1798390040413.jpg',
  plank: '/src/assets/images/male_plank_1798390041346.jpg',
  lunge: '/src/assets/images/male_lunge_1798390041680.jpg',
  warmup: '/src/assets/images/male_warmup_1798390041630.jpg',
};

export const WARMUP_EXERCISES: WorkoutExercise[] = [
  {
    id: 'wu-1',
    name: { ar: 'دوران الكتفين والذراعين', en: 'Dynamic Arm Circles', fr: 'Cercles de bras dynamiques' },
    tip: {
      ar: 'دوائر واسعة للأمام ثم للخلف مع تنفّس هادئ لتهيئة المفاصل.',
      en: 'Wide controlled circles forward and backward to warm the shoulder joints.',
      fr: 'Grands cercles contrôlés vers l’avant puis l’arrière pour échauffer les épaules.',
    },
    steps: {
      ar: ['قف منتصبًا وافتح ذراعيك على جانبيك.', 'ارسم دوائر واسعة للأمام لنصف المدة، ثم للخلف.', 'تنفّس بهدوء ولا ترفع كتفيك نحو أذنيك.'],
      en: ['Stand tall with arms out to the sides.', 'Draw big circles forward for half the time, then backward.', 'Breathe calmly and keep shoulders away from your ears.'],
      fr: ['Debout, bras écartés sur les côtés.', 'Faites de grands cercles vers l’avant la moitié du temps, puis vers l’arrière.', 'Respirez calmement, épaules loin des oreilles.'],
    },
    mistake: {
      ar: 'دوائر صغيرة وسريعة بلا فائدة. اجعلها واسعة وبطيئة.',
      en: 'Tiny fast circles do nothing. Go big and slow.',
      fr: 'De petits cercles rapides ne servent à rien. Grands et lents.',
    },
    image: EXERCISE_IMAGES.warmup,
    sets: { beginner: 1, intermediate: 1, advanced: 1 },
    mode: 'time',
    durationSec: { beginner: 45, intermediate: 45, advanced: 45 },
    restSec: 15,
    muscleGroup: { ar: 'إحماء · الأكتاف', en: 'Warm-up · Shoulders', fr: 'Échauffement · Épaules' },
  },
  {
    id: 'wu-2',
    name: { ar: 'قرفصاء خفيفة للحركة', en: 'Easy Mobility Squats', fr: 'Squats de mobilité' },
    tip: {
      ar: 'نزول بطيء ومريح لتنشيط الدورة الدموية في الساقين والوركين.',
      en: 'Slow, comfortable depth to activate hips, knees, and circulation.',
      fr: 'Descente lente et confortable pour activer les hanches et la circulation.',
    },
    steps: {
      ar: ['قف والقدمان بعرض الكتفين.', 'انزل ببطء كأنك تجلس على كرسي خلفك.', 'ارجع للأعلى بدفع الأرض بقدميك.'],
      en: ['Feet shoulder-width apart.', 'Lower slowly as if sitting on a chair behind you.', 'Stand back up by pushing the floor away.'],
      fr: ['Pieds écartés à la largeur des épaules.', 'Descendez lentement comme pour vous asseoir sur une chaise.', 'Remontez en poussant le sol.'],
    },
    mistake: {
      ar: 'رفع الكعبين عن الأرض.',
      en: 'Heels lifting off the floor.',
      fr: 'Les talons qui décollent du sol.',
    },
    image: EXERCISE_IMAGES.squat,
    sets: { beginner: 1, intermediate: 1, advanced: 1 },
    mode: 'reps',
    reps: { beginner: [10, 10], intermediate: [12, 12], advanced: [15, 15] },
    durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
    restSec: 15,
    muscleGroup: { ar: 'إحماء · الساقان', en: 'Warm-up · Legs', fr: 'Échauffement · Jambes' },
  },
];

const EX_PUSHUP: WorkoutExercise = {
  id: 'pushup',
  name: { ar: 'تمرين الضغط', en: 'Push-Ups', fr: 'Pompes' },
  tip: {
    ar: 'حافظ على استقامة الظهر وشدّ الجذع. للمبتدئين يمكن النزول على الركبتين أو على طاولة ثابتة.',
    en: 'Keep a straight line from head to heels. Beginners can elevate hands or use knees.',
    fr: 'Gardez le dos droit et la sangle abdominale gainée. Option sur les genoux pour débuter.',
  },
  steps: {
    ar: [
      'ضع يديك على الأرض أوسع قليلًا من كتفيك، وجسمك خط مستقيم من الرأس إلى الكعبين.',
      'انزل حتى يقترب صدرك من الأرض والمرفقان مائلان نحو 45° عن جسمك.',
      'ادفع الأرض حتى تمدّ ذراعيك. ازفر وأنت تصعد.',
    ],
    en: [
      'Hands just wider than your shoulders, body in one line from head to heels.',
      'Lower until your chest nearly touches the floor, elbows about 45° from your body.',
      'Push the floor away until your arms are straight. Exhale on the way up.',
    ],
    fr: [
      'Mains un peu plus larges que les épaules, corps aligné de la tête aux talons.',
      'Descendez jusqu’à frôler le sol avec la poitrine, coudes à environ 45° du corps.',
      'Poussez le sol jusqu’à tendre les bras. Expirez en montant.',
    ],
  },
  mistake: {
    ar: 'سقوط الورك أو تقوّس أسفل الظهر. شدّ البطن والأرداف، وانتقل للركبتين إن لم تستطع.',
    en: 'Sagging hips or an arched lower back. Brace your abs and glutes, or switch to knees.',
    fr: 'Bassin qui s’affaisse ou dos cambré. Gainez abdos et fessiers, ou passez sur les genoux.',
  },
  image: EXERCISE_IMAGES.pushup,
  sets: { beginner: 3, intermediate: 3, advanced: 4 },
  mode: 'reps',
  reps: { beginner: [6, 8], intermediate: [10, 14], advanced: [16, 20] },
  durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
  restSec: 60,
  muscleGroup: { ar: 'الصدر والكتفان', en: 'Chest & Shoulders', fr: 'Poitrine & Épaules' },
};

const EX_PUSHUP_DECLINE: WorkoutExercise = {
  id: 'pushup-slow',
  name: { ar: 'ضغط بتحكّم بطيء', en: 'Tempo Push-Ups', fr: 'Pompes tempo lent' },
  tip: {
    ar: 'انزل خلال 3 ثوانٍ واصعد بثبات لزيادة القوة دون أي معدات.',
    en: 'Lower smoothly for 3 seconds and press back up with control.',
    fr: 'Descendez en 3 secondes contrôlées puis remontez fermement.',
  },
  steps: {
    ar: [
      'خذ وضع الضغط العادي: يداك أوسع قليلًا من الكتفين وجسمك مستقيم.',
      'انزل ببطء وعدّ حتى 3 ثوانٍ كاملة.',
      'اصعد بثبات خلال ثانية واحدة. التحكم أهم من عدد التكرارات.',
    ],
    en: [
      'Start in a normal push-up position: hands just wider than shoulders, body straight.',
      'Lower slowly and count a full 3 seconds.',
      'Press up steadily in about 1 second. Control matters more than the count.',
    ],
    fr: [
      'Position de pompe classique : mains un peu plus larges que les épaules, corps droit.',
      'Descendez lentement en comptant 3 secondes.',
      'Remontez fermement en 1 seconde. Le contrôle compte plus que le nombre.',
    ],
  },
  mistake: {
    ar: 'النزول السريع ثم الصعود البطيء. اعكس ذلك: بطيء نزولًا.',
    en: 'Dropping fast. The slow part is the way DOWN.',
    fr: 'Descendre vite. La partie lente, c’est la descente.',
  },
  image: EXERCISE_IMAGES.pushup,
  sets: { beginner: 3, intermediate: 3, advanced: 4 },
  mode: 'reps',
  reps: { beginner: [5, 8], intermediate: [8, 12], advanced: [12, 16] },
  durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
  restSec: 60,
  muscleGroup: { ar: 'الصدر والذراعان', en: 'Chest & Triceps', fr: 'Poitrine & Triceps' },
};

const EX_PLANK: WorkoutExercise = {
  id: 'plank',
  name: { ar: 'تمرين اللوح (البلانك)', en: 'Forearm Plank', fr: 'Planche gainage' },
  tip: {
    ar: 'المرفقان تحت الكتفين مباشرة، وتنفّس بانتظام دون حبس النفس.',
    en: 'Elbows directly under shoulders; keep hips level and breathe steadily.',
    fr: 'Coudes sous les épaules, bassin aligné et respiration régulière.',
  },
  steps: {
    ar: ['استند على ساعديك والمرفقان تحت الكتفين مباشرة.', 'ارفع جسمك في خط مستقيم من الرأس إلى الكعبين وشدّ البطن.', 'ثبّت وتنفّس بانتظام حتى ينتهي العدّاد.'],
    en: ['Rest on your forearms with elbows right under your shoulders.', 'Lift into one straight line from head to heels and brace your abs.', 'Hold and keep breathing until the timer ends.'],
    fr: ['Appuyez-vous sur les avant-bras, coudes sous les épaules.', 'Soulevez-vous en ligne droite de la tête aux talons, abdos serrés.', 'Tenez en respirant jusqu’à la fin du chrono.'],
  },
  mistake: {
    ar: 'رفع الورك للأعلى أو إنزاله. إن لم تستطع، قلّل المدة لا الشكل.',
    en: 'Hips piking up or sagging. If you can’t hold form, shorten the time, not the form.',
    fr: 'Bassin trop haut ou qui s’affaisse. Mieux vaut raccourcir le temps que la posture.',
  },
  image: EXERCISE_IMAGES.plank,
  sets: { beginner: 3, intermediate: 3, advanced: 4 },
  mode: 'time',
  durationSec: { beginner: 25, intermediate: 40, advanced: 55 },
  restSec: 35,
  muscleGroup: { ar: 'عضلات الجذع', en: 'Core', fr: 'Gainage / Abdos' },
};

const EX_SQUAT: WorkoutExercise = {
  id: 'squat',
  name: { ar: 'تمرين القرفصاء', en: 'Bodyweight Squats', fr: 'Squats au poids du corps' },
  tip: {
    ar: 'الصدر مرفوع والكعبان ثابتان على الأرض مع دفع الورك للخلف.',
    en: 'Chest upright, heels planted, hips sit back smoothly.',
    fr: 'Buste droit, talons au sol, hanches poussées vers l’arrière.',
  },
  steps: {
    ar: ['قف والقدمان بعرض الكتفين وأصابع القدم للخارج قليلًا.', 'ادفع الورك للخلف وانزل حتى تصير فخذاك موازيتين للأرض تقريبًا.', 'اصعد بدفع الأرض بكعبيك وشدّ الأرداف في الأعلى.'],
    en: ['Feet shoulder-width apart, toes slightly out.', 'Push hips back and lower until thighs are about parallel to the floor.', 'Drive through your heels to stand and squeeze your glutes at the top.'],
    fr: ['Pieds à la largeur des épaules, pointes légèrement vers l’extérieur.', 'Poussez les hanches en arrière et descendez jusqu’à des cuisses presque parallèles au sol.', 'Remontez en poussant sur les talons et serrez les fessiers en haut.'],
  },
  mistake: {
    ar: 'انهيار الركبتين للداخل. ادفعهما للخارج باتجاه أصابع القدم.',
    en: 'Knees caving inward. Push them out in line with your toes.',
    fr: 'Genoux qui rentrent vers l’intérieur. Poussez-les dans l’axe des orteils.',
  },
  image: EXERCISE_IMAGES.squat,
  sets: { beginner: 3, intermediate: 4, advanced: 4 },
  mode: 'reps',
  reps: { beginner: [10, 12], intermediate: [15, 20], advanced: [22, 28] },
  durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
  restSec: 45,
  muscleGroup: { ar: 'الفخذان والأرداف', en: 'Quads & Glutes', fr: 'Quadriceps & Fessiers' },
};

const EX_LUNGE: WorkoutExercise = {
  id: 'lunge',
  name: { ar: 'الطعن الخلفي بالتناوب', en: 'Reverse Lunges', fr: 'Fentes arrière alternées' },
  tip: {
    ar: 'ارجع خطوة مريحة للخلف وحافظ على توازنك مع استقامة الجذع.',
    en: 'Step back smoothly into 90-degree bends while keeping torso tall.',
    fr: 'Faites un pas en arrière à 90 degrés tout en gardant le buste droit.',
  },
  steps: {
    ar: ['قف منتصبًا والقدمان متقاربتان.', 'خذ خطوة واسعة للخلف وانزل حتى تصير الركبتان قرابة 90°.', 'ادفع بالقدم الأمامية لتعود، ثم بدّل الرجل.'],
    en: ['Stand tall with feet together.', 'Step one foot far back and lower until both knees are near 90°.', 'Push through the front foot to return, then switch legs.'],
    fr: ['Debout, pieds joints.', 'Reculez un pied loin derrière et descendez jusqu’à environ 90° aux deux genoux.', 'Poussez sur le pied avant pour revenir, puis changez de jambe.'],
  },
  mistake: {
    ar: 'ميل الجذع للأمام وتجاوز الركبة الأمامية أصابع القدم كثيرًا.',
    en: 'Leaning forward and letting the front knee shoot far past your toes.',
    fr: 'Pencher le buste et laisser le genou avant dépasser trop les orteils.',
  },
  image: EXERCISE_IMAGES.lunge,
  sets: { beginner: 3, intermediate: 3, advanced: 4 },
  mode: 'reps',
  reps: { beginner: [6, 6], intermediate: [10, 10], advanced: [12, 12] },
  perSide: true,
  durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
  restSec: 40,
  muscleGroup: { ar: 'الساقان والتوازن', en: 'Legs & Balance', fr: 'Jambes & Équilibre' },
};

const EX_MOBILITY: WorkoutExercise = {
  id: 'shoulder-mob',
  name: { ar: 'فتح الكتفين والظهر (سحب بدون عقلة)', en: 'Towel / Posture Pulls', fr: 'Tirage postural sans barre' },
  tip: {
    ar: 'تنبيه لتوازن الظهر: بدون عقلة، اسحب مرفقيك للخلف وشدّ لوحي الكتف لتعويض عضلات السحب.',
    en: 'Back balance cue: squeeze shoulder blades back hard to balance pushing work without a bar.',
    fr: 'Équilibre du dos : serrez les omoplates en arrière pour compenser l’absence de barre.',
  },
  steps: {
    ar: ['قف أو اجلس بظهر مستقيم والمرفقان مثنيان أمامك.', 'اسحب مرفقيك للخلف بقوة كأنك تضغط ورقة بين لوحي الكتف.', 'ثبّت ثانيتين، ثم عد ببطء.'],
    en: ['Stand or sit tall with elbows bent in front of you.', 'Pull your elbows back hard as if pinching a sheet of paper between your shoulder blades.', 'Hold 2 seconds, then return slowly.'],
    fr: ['Debout ou assis, dos droit, coudes fléchis devant vous.', 'Tirez les coudes en arrière comme pour pincer une feuille entre les omoplates.', 'Tenez 2 secondes puis revenez lentement.'],
  },
  mistake: {
    ar: 'رفع الكتفين نحو الأذنين. أبقِهما منخفضتين بعيدًا عن الأذنين.',
    en: 'Shrugging shoulders up. Keep them low, away from your ears.',
    fr: 'Hausser les épaules. Gardez-les basses, loin des oreilles.',
  },
  image: EXERCISE_IMAGES.warmup,
  sets: { beginner: 2, intermediate: 3, advanced: 3 },
  mode: 'reps',
  reps: { beginner: [10, 10], intermediate: [12, 12], advanced: [15, 15] },
  durationSec: { beginner: 0, intermediate: 0, advanced: 0 },
  restSec: 30,
  muscleGroup: { ar: 'أعلى الظهر والكتف', en: 'Upper Back', fr: 'Haut du dos' },
};

/** "6–8 reps", "10 per leg", "40 s" — in the user's language. */
export function targetLabel(ex: WorkoutExercise, level: FitnessLevel, lang: Lang): string {
  if (ex.mode === 'time') {
    const sec = ex.durationSec[level];
    return lang === 'ar' ? `${sec} ثانية` : `${sec} s`;
  }
  const [lo, hi] = ex.reps?.[level] ?? [0, 0];
  const n = lo === hi ? `${lo}` : `${lo}–${hi}`;
  const unit =
    lang === 'ar'
      ? ex.perSide ? 'لكل رجل' : 'تكرارًا'
      : lang === 'fr'
        ? ex.perSide ? 'par jambe' : 'répétitions'
        : ex.perSide ? 'per leg' : 'reps';
  return `${n} ${unit}`;
}

export const WORKOUT_PLAN: WorkoutPlanDay[] = [
  {
    id: 'upper-a',
    dayIndex: 0,
    type: 'upperA',
    title: { ar: 'الجزء العلوي A', en: 'Upper Body A', fr: 'Haut du corps A' },
    subtitle: { ar: 'دفع، جذع، وتوازن ظهر', en: 'Push, core & posture', fr: 'Poussée, gainage & dos' },
    durationMin: 22,
    xpReward: 50,
    exercises: [EX_PUSHUP, EX_MOBILITY, EX_PLANK],
  },
  {
    id: 'lower-a',
    dayIndex: 1,
    type: 'lowerA',
    title: { ar: 'الساقان A', en: 'Lower Body A', fr: 'Bas du corps A' },
    subtitle: { ar: 'قوة وثبات للساقين', en: 'Strength & stability', fr: 'Force & stabilité' },
    durationMin: 20,
    xpReward: 50,
    exercises: [EX_SQUAT, EX_LUNGE, EX_PLANK],
  },
  {
    id: 'rest-1',
    dayIndex: 2,
    type: 'rest1',
    title: { ar: 'راحة نشطة', en: 'Active Recovery', fr: 'Récupération active' },
    subtitle: { ar: 'مشي 30 دقيقة بهدوء', en: '30 min brisk walk', fr: 'Marche rapide 30 min' },
    durationMin: 30,
    xpReward: 30,
    exercises: [],
  },
  {
    id: 'upper-b',
    dayIndex: 3,
    type: 'upperB',
    title: { ar: 'الجزء العلوي B', en: 'Upper Body B', fr: 'Haut du corps B' },
    subtitle: { ar: 'تحكّم بطيء وقوة جذع', en: 'Tempo control & core', fr: 'Tempo lent & gainage' },
    durationMin: 24,
    xpReward: 55,
    exercises: [EX_PUSHUP_DECLINE, EX_MOBILITY, EX_PLANK],
  },
  {
    id: 'lower-b',
    dayIndex: 4,
    type: 'lowerB',
    title: { ar: 'الساقان B', en: 'Lower Body B', fr: 'Bas du corps B' },
    subtitle: { ar: 'تحمّل عضلي وتوازن', en: 'Endurance & balance', fr: 'Endurance & équilibre' },
    durationMin: 22,
    xpReward: 55,
    exercises: [EX_LUNGE, EX_SQUAT, EX_PLANK],
  },
  {
    id: 'rest-2',
    dayIndex: 5,
    type: 'rest2',
    title: { ar: 'راحة نشطة', en: 'Active Recovery', fr: 'Récupération active' },
    subtitle: { ar: 'مشي 30 دقيقة + إطالة', en: '30 min walk & stretch', fr: 'Marche 30 min & étirements' },
    durationMin: 30,
    xpReward: 30,
    exercises: [],
  },
];
