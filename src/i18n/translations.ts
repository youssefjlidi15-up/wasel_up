import { FitnessLevel, Lang } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    today: string;
    workouts: string;
    speaking: string;
    habits: string;
    profile: string;
  };
  common: {
    save: string;
    cancel: string;
    confirm: string;
    delete: string;
    edit: string;
    close: string;
    back: string;
    next: string;
    skip: string;
    start: string;
    resume: string;
    pause: string;
    restart: string;
    done: string;
    later: string;
    addAnyway: string;
    days: string;
    min: string;
    sec: string;
    xp: string;
    level: string;
    week: string;
    month: string;
    year: string;
    optional: string;
    enabled: string;
    disabled: string;
    today: string;
    yes: string;
    no: string;
  };
  levels: Record<FitnessLevel, string>;
  weekdays: string[];
  stateMessages: {
    dayCounted60: string;
    dayCountedSub: string;
    streakResetTitle: (best: number) => string;
    streakResetBody: string;
    moreThan7Title: string;
    moreThan7Body: string;
    missedTwiceTitle: (day: string) => string;
    missedTwiceBody: string;
    missedTwiceCta: string;
    pausedSessionTitle: string;
    pausedSessionBody: (name: string) => string;
    resumeWorkout: string;
    restartWorkout: string;
    guestNudgeTitle: string;
    guestNudgeBody: string;
    createAccount: string;
    eveningReminderOneLeft: string;
    eveningReminderManyLeft: (n: number) => string;
  };
  today: {
    greetingMorning: string;
    greetingAfternoon: string;
    greetingEvening: string;
    dailyProgress: string;
    habitsCompleted: (done: number, total: number) => string;
    streakLabel: string;
    bestLabel: string;
    graceDayLabel: string;
    graceDayAvail: string;
    graceDayUsed: string;
    useGraceDay: string;
    graceDayHelp: string;
    thresholdLabel: string;
    dayQualified: string;
    remainingToCount: (n: number) => string;
    noteLabel: string;
    notePlaceholder: string;
    allDoneTitle: string;
    allDoneBody: string;
    allDoneXp: (xp: number) => string;
    reviewHabits: string;
    quickWorkoutLink: string;
    workoutLoggedAuto: string;
    last7Days: string;
    noActiveHabits: string;
    goManageHabits: string;
    sleepSingleNote: string;
  };
  habits: {
    title: string;
    subtitle: string;
    tabAnalytics: string;
    tabManage: string;
    monthlyRate: string;
    consistencyNote: string;
    last27Days: string;
    tapDayHint: string;
    dayBreakdown: (date: string, done: number, total: number, pct: number) => string;
    byHabit: string;
    annualSummary: string;
    annualToggleShow: string;
    annualToggleHide: string;
    annualDaysCounted: string;
    annualWorkoutsDone: string;
    annualTopHabit: string;
    graceDaysThisWeek: string;
    changeWorkoutDay: string;
    workoutDayChanged: (day: string) => string;
    addHabit: string;
    addHabitTitle: string;
    habitTitlePlaceholder: string;
    habitSubPlaceholder: string;
    habitTimePlaceholder: string;
    createdFromNotice: string;
    suggestedHabits: string;
    statusActive: string;
    statusPaused: string;
    pauseHabit: string;
    resumeHabit: string;
    pauseKeepsHistory: string;
    deleteWithHistory: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: (name: string) => string;
    activeCount: (n: number) => string;
    pausedSection: string;
    sinceDate: (date: string) => string;
    editHabitTitle: string;
  };
  workouts: {
    title: string;
    subtitle: string;
    currentLevel: string;
    retakeTest: string;
    weeklyPlan: string;
    completedCount: (done: number, total: number) => string;
    startSession: string;
    repeatSession: string;
    completeWalk: string;
    walkCompleted: string;
    durationLabel: (min: number) => string;
    setsLabel: (n: number) => string;
    backWarningTitle: string;
    backWarningBody: string;
    medicalDisclaimer: string;
    sourcesTitle: string;
    sourcesBody: string;
    biweeklyTitle: string;
    biweeklyBody: string;
    biweeklyStay: string;
    biweeklyUp: string;
    biweeklyDone: string;
    playerWarmup: string;
    playerMain: string;
    playerRest: string;
    skipWarmup: string;
    skipExercise: string;
    finishNow: string;
    setOf: (curr: number, total: number) => string;
    exerciseOf: (curr: number, total: number) => string;
    soundOn: string;
    soundOff: string;
    autoCheckNotice: string;
    restTip: string;
    bravoTitle: string;
    bravoBody: string;
    bravoMinutes: string;
    bravoSets: string;
    bravoXp: string;
    backToToday: string;
    leaveSessionConfirm: string;
    keepGoing: string;
    pauseAndExit: string;
    discardSession: string;
    pausedDateNote: (date: string) => string;
  };
  onboarding: {
    stepOf: (curr: number, total: number) => string;
    langTitle: string;
    langSubtitle: string;
    accountTitle: string;
    accountSubtitle: string;
    modeSignup: string;
    modeLogin: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    continueGuest: string;
    submitSignup: string;
    submitLogin: string;
    otpTitle: string;
    otpSubtitle: (email: string) => string;
    otpHint: string;
    otpVerify: string;
    otpResend: string;
    otpResendIn: (sec: number) => string;
    otpResent: string;
    otpError: string;
    habitsTitle: string;
    habitsSubtitle: string;
    addCustomPlaceholder: string;
    addCustomBtn: string;
    coreLabel: string;
    optionalLabel: string;
    testTitle: string;
    testSubtitle: string;
    q1: string;
    q1Opts: [string, string, string];
    q2: string;
    q2Opts: [string, string, string];
    q3: string;
    q3Opts: [string, string, string];
    q4: string;
    q4Yes: string;
    q4No: string;
    q4Warning: string;
    resultTitle: string;
    resultBody: (level: string) => string;
    startJourney: string;
    runOnboardingAgain: string;
  };
  profile: {
    title: string;
    subtitle: string;
    guestBadge: string;
    verifiedBadge: string;
    unverifiedBadge: string;
    verifyEmailNow: string;
    createAccountNow: string;
    xpTotal: string;
    fitnessLevel: string;
    appearance: string;
    lightMode: string;
    darkMode: string;
    language: string;
    remindersTitle: string;
    remindersDesc: string;
    morningTime: string;
    eveningTime: string;
    soundTitle: string;
    soundDesc: string;
    graceRuleTitle: string;
    graceRuleBody: string;
    actionsTitle: string;
    openOnboarding: string;
    retakeFitnessTest: string;
    resetData: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    sourcesTitle: string;
    sourcesIntro: string;
    sourcesList: { title: string; author: string; note: string }[];
    localStorageNote: string;
  };
  habitPresets: {
    fajr: { title: string; subtitle: string; timeHint: string };
    read: { title: string; subtitle: string; timeHint: string };
    workout: { title: string; subtitle: string; timeHint: string };
    study: { title: string; subtitle: string; timeHint: string };
    sleep: { title: string; subtitle: string; timeHint: string };
    water: { title: string; subtitle: string; timeHint: string };
    noPhone: { title: string; subtitle: string; timeHint: string };
    speak: { title: string; subtitle: string; timeHint: string };
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  ar: {
    appName: 'واصل',
    tagline: 'عاداتك اليومية وتمارينك في مكان واحد هادئ',
    nav: {
      today: 'اليوم',
      workouts: 'الرياضة',
      speaking: 'الكلام',
      habits: 'العادات',
      profile: 'أنا',
    },
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      delete: 'حذف',
      edit: 'تعديل',
      close: 'إغلاق',
      back: 'رجوع',
      next: 'التالي',
      skip: 'تخطّي',
      start: 'ابدأ',
      resume: 'متابعة',
      pause: 'إيقاف مؤقت',
      restart: 'إعادة',
      done: 'تم',
      later: 'لاحقًا',
      addAnyway: 'أضف على أي حال',
      days: 'يوم',
      min: 'د',
      sec: 'ث',
      xp: 'XP',
      level: 'المستوى',
      week: 'أسبوع',
      month: 'شهر',
      year: 'سنة',
      optional: 'اختيارية',
      enabled: 'مفعّل',
      disabled: 'متوقف',
      today: 'اليوم',
      yes: 'نعم',
      no: 'لا',
    },
    levels: {
      beginner: 'مبتدئ',
      intermediate: 'متوسط',
      advanced: 'متقدم',
    },
    weekdays: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
    stateMessages: {
      dayCounted60: 'يومك محتسب ✓',
      dayCountedSub: 'بلغت 60% من عاداتك اليومية. كل ما تضيفه الآن رصيد إضافي.',
      streakResetTitle: (best) => `سلسلة جديدة تبدأ اليوم. أفضل سلسلة لك: ${best} يومًا`,
      streakResetBody: 'يوم واحد لا يمحو ما بنيته. ابدأ بهدوء بخطوة صغيرة اليوم.',
      moreThan7Title: 'ابدأ بالقليل وثبّته، ثم أضف المزيد',
      moreThan7Body: 'تثبيت 5 إلى 7 عادات أساسية يرفع فرص الاستمرار مقارنة بكثرة المهام في البداية.',
      missedTwiceTitle: (day) => `فاتتك حصة ${day} مرتين. هل تريد تغيير اليوم؟`,
      missedTwiceBody: 'تعديل وقت الحصة أو يومها أذكى من الشعور بالتقصير.',
      missedTwiceCta: 'اختر يومًا أنسب',
      pausedSessionTitle: 'لديك حصة لم تكتمل',
      pausedSessionBody: (name) => `حصة ${name} محفوظة حيث توقفت.`,
      resumeWorkout: 'متابعة الحصة',
      restartWorkout: 'البدء من جديد',
      guestNudgeTitle: 'أنشئ حسابًا حتى لا تضيع سلسلتك',
      guestNudgeBody: 'بياناتك محفوظة حاليًا على هذا الجهاز فقط. أضف حسابًا لحماية تقدمك.',
      createAccount: 'إنشاء حساب',
      eveningReminderOneLeft: 'بقيت لك عادة واحدة ليُحتسب يومك',
      eveningReminderManyLeft: (n) => `بقيت لك ${n} عادات ليُحتسب يومك (60%)`,
    },
    today: {
      greetingMorning: 'يوم جديد للالتزام',
      greetingAfternoon: 'حافظ على إيقاعك',
      greetingEvening: 'اختم يومك بإنجاز',
      dailyProgress: 'تقدّم اليوم',
      habitsCompleted: (done, total) => `${done} من ${total} عادات`,
      streakLabel: 'السلسلة الحالية',
      bestLabel: 'أفضل سلسلة',
      graceDayLabel: 'يوم السماح',
      graceDayAvail: 'متاح هذا الأسبوع',
      graceDayUsed: 'مُستخدم هذا الأسبوع',
      useGraceDay: 'استخدام يوم السماح',
      graceDayHelp: 'يسمح لك بيوم سماح واحد أسبوعيًا لحماية سلسلتك في الظروف الطارئة.',
      thresholdLabel: 'حد الاحتساب: 60%',
      dayQualified: 'يومك محتسب ✓',
      remainingToCount: (n) => (n === 1 ? 'عادة واحدة متبقية للاحتساب' : `${n} عادات متبقية للاحتساب`),
      noteLabel: 'ملاحظة اليوم',
      notePlaceholder: 'ماذا ساعدك اليوم على الالتزام، أو ما الذي أعاقك؟',
      allDoneTitle: 'أحسنت!',
      allDoneBody: 'أكملت جميع عاداتك لليوم. الاستمرار الهادئ يصنع الفارق.',
      allDoneXp: (xp) => `+${xp} نقطة خبرة`,
      reviewHabits: 'مراجعة العادات',
      quickWorkoutLink: 'بدء حصة الرياضة',
      workoutLoggedAuto: 'تُسجَّل تلقائيًا عند إنهاء الحصة',
      last7Days: 'آخر 7 أيام',
      noActiveHabits: 'لا توجد عادات نشطة اليوم.',
      goManageHabits: 'إضافة أو استئناف عادة',
      sleepSingleNote: 'تحديد واحد سريع دون تعقيد',
    },
    habits: {
      title: 'العادات والتحليلات',
      subtitle: 'قِس ثباتك بالأرقام وعدّل عاداتك دون أن تفقد سجلك.',
      tabAnalytics: 'الإحصائيات',
      tabManage: 'إدارة العادات',
      monthlyRate: 'نسبة الالتزام الشهرية',
      consistencyNote: 'أيام الاستمرار هي الأهم، لا الكمال اليومي.',
      last27Days: 'سجل آخر 27 يومًا',
      tapDayHint: 'المس أو مرّر على أي عمود لرؤية تفاصيل اليوم.',
      dayBreakdown: (date, done, total, pct) => `${date}: ${done}/${total} (${pct}%)`,
      byHabit: 'نسبة الالتزام حسب العادة',
      annualSummary: 'حصيلة العام',
      annualToggleShow: 'عرض حصيلة العام',
      annualToggleHide: 'إخفاء حصيلة العام',
      annualDaysCounted: 'أيام محتسبة (≥60%)',
      annualWorkoutsDone: 'حصص مكتملة',
      annualTopHabit: 'أكثر عادة ثباتًا',
      graceDaysThisWeek: 'أيام السماح المستخدمة',
      changeWorkoutDay: 'تغيير يوم الحصة',
      workoutDayChanged: (day) => `تم نقل حصة الرياضة المفضلة إلى يوم ${day}.`,
      addHabit: 'إضافة عادة',
      addHabitTitle: 'عادة جديدة',
      habitTitlePlaceholder: 'اسم العادة (مثال: مراجعة المفردات)',
      habitSubPlaceholder: 'خطوة صغيرة واضحة (مثال: 5 دقائق)',
      habitTimePlaceholder: 'الوقت المقترح (مثال: بعد العصر)',
      createdFromNotice: 'العادة الجديدة تُحتسب في نسب الالتزام والتنبيهات بدءًا من اليوم التالي، ولا تؤثر على الأيام السابقة.',
      suggestedHabits: 'اقتراحات سريعة',
      statusActive: 'نشطة',
      statusPaused: 'موقوفة',
      pauseHabit: 'إيقاف العادة',
      resumeHabit: 'استئناف',
      pauseKeepsHistory: 'الإيقاف المؤقت يحفظ كامل سجلك السابق.',
      deleteWithHistory: 'حذف مع السجل',
      deleteConfirmTitle: 'حذف العادة نهائيًا مع سجلها؟',
      deleteConfirmBody: (name) => `سيتم حذف "${name}" وكامل تاريخ إنجازها نهائيًا ولا يمكن التراجع. إن كنت تريد استراحة فقط، اختر "إيقاف العادة".`,
      activeCount: (n) => `${n} عادات نشطة`,
      pausedSection: 'عادات موقوفة (السجل محفوظ)',
      sinceDate: (date) => `تُحتسب منذ ${date}`,
      editHabitTitle: 'تعديل العادة',
    },
    workouts: {
      title: 'الرياضة المنزلية',
      subtitle: 'تمارين وزن الجسم بلا معدات، مبنية على مستواك الفعلي.',
      currentLevel: 'مستواك الحالي',
      retakeTest: 'إعادة اختبار المستوى',
      weeklyPlan: 'خطة الأسبوع',
      completedCount: (done, total) => `${done} من ${total} حصص مكتملة`,
      startSession: 'ابدأ الحصة',
      repeatSession: 'إعادة الحصة',
      completeWalk: 'تسجيل المشي (30 د)',
      walkCompleted: 'تم تسجيل الراحة النشطة',
      durationLabel: (min) => `${min} دقيقة`,
      setsLabel: (n) => `${n} جولات`,
      backWarningTitle: 'تنبيه: الظهر ناقص بدون عقلة',
      backWarningBody: 'بما أن الخطة منزلية بلا معدات، لا تشمل سحبًا عموديًا كاملًا. أدرجنا حركات توازن لفتح الكتفين، ويمكنك لاحقًا إضافة عقلة أو شريط مطاطي إن توفّر.',
      medicalDisclaimer: 'تنويه صحي: هذه التمارين إرشادية للأصحاء. إذا شعرت بألم غير طبيعي أو دوار، أو كنت تعاني حالة صحية، توقف فورًا واستشر طبيبًا مختصًا.',
      sourcesTitle: 'الأساس العلمي للبرنامج',
      sourcesBody: 'مبني على توصيات منظمة الصحة العالمية (WHO) وACSM وNHS: تدريب القوة يومين فأكثر أسبوعيًا مع إحماء ديناميكي 5–10 دقائق ومشي معتدل في أيام الراحة.',
      biweeklyTitle: 'تحقق الترقية (كل أسبوعين)',
      biweeklyBody: 'هل أصبحت الحصص الحالية سهلة مع أداء سليم للشكل والتنفّس؟',
      biweeklyStay: 'الاستمرار على مستواي',
      biweeklyUp: 'الترقية للمستوى التالي',
      biweeklyDone: 'تم التحديث — يمكنك مراجعة مستواك في أي وقت.',
      playerWarmup: 'مرحلة الإحماء',
      playerMain: 'التمرين الأساسي',
      playerRest: 'استراحة قصيرة',
      skipWarmup: 'تخطّي الإحماء',
      skipExercise: 'تخطّي',
      finishNow: 'إنهاء الحصة',
      setOf: (curr, total) => `الجولة ${curr} من ${total}`,
      exerciseOf: (curr, total) => `التمرين ${curr} من ${total}`,
      soundOn: 'الصوت مفعّل',
      soundOff: 'الصوت مكتوم',
      autoCheckNotice: 'ستُحتسب عادة "الرياضة" تلقائيًا فقط عند إنهاء الحصة.',
      restTip: 'التقط أنفاسك ببطء واشرب رشفة ماء إن احتجت.',
      bravoTitle: 'برافو!',
      bravoBody: 'أنهيت الحصة بنجاح وسُجّلت عادة الرياضة تلقائيًا.',
      bravoMinutes: 'المدة الفعلية',
      bravoSets: 'الجولات المنجزة',
      bravoXp: 'الخبرة المكتسبة',
      backToToday: 'العودة إلى اليوم',
      leaveSessionConfirm: 'ماذا تريد أن تفعل بهذه الحصة؟',
      keepGoing: 'متابعة التمرين',
      pauseAndExit: 'إيقاف وحفظ للمتابعة لاحقًا',
      discardSession: 'إنهاء دون حفظ',
      pausedDateNote: (date) => `تُحتسب لتاريخ البدء: ${date}`,
    },
    onboarding: {
      stepOf: (curr, total) => `الخطوة ${curr} من ${total}`,
      langTitle: 'اختر لغتك المفضّلة',
      langSubtitle: 'يمكنك تغييرها في أي وقت من صفحة "أنا".',
      accountTitle: 'حسابك الشخصي',
      accountSubtitle: 'احفظ سلسلتك وتقدّمك في مكان آمن.',
      modeSignup: 'إنشاء حساب',
      modeLogin: 'تسجيل الدخول',
      firstName: 'الاسم',
      lastName: 'اللقب',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      continueGuest: 'متابعة بدون حساب',
      submitSignup: 'المتابعة للتحقق من البريد',
      submitLogin: 'دخول',
      otpTitle: 'أدخل رمز التحقق',
      otpSubtitle: (email) => `أرسلنا رمزًا مكوّنًا من 6 أرقام إلى ${email}`,
      otpHint: 'معاينة تفاعلية: أدخل أي 6 أرقام (أو جرّب 123456). التحقق الفعلي عبر البريد يتطلب ربط الخادم.',
      otpVerify: 'تأكيد الرمز',
      otpResend: 'إعادة إرسال الرمز',
      otpResendIn: (sec) => `إعادة الإرسال بعد ${sec} ث`,
      otpResent: 'تم إرسال رمز جديد (تجريبي).',
      otpError: 'الرجاء إدخال الأرقام الستة كاملة.',
      habitsTitle: 'اختر عاداتك اليومية',
      habitsSubtitle: 'البدء بخمس عادات واضحة أفضل من قائمة طويلة تثقل يومك.',
      addCustomPlaceholder: 'عادة من عندي...',
      addCustomBtn: 'إضافة',
      coreLabel: 'العادات الأساسية الخمس',
      optionalLabel: 'إضافات اختيارية',
      testTitle: 'اختبار المستوى السريع',
      testSubtitle: '4 أسئلة بسيطة لتحديد خطة وزن الجسم الأنسب لك.',
      q1: 'كم تكرارًا متواصلًا من تمرين الضغط تستطيع أداءه بشكل صحيح؟',
      q1Opts: ['0 إلى 5', '6 إلى 15', '16 أو أكثر'],
      q2: 'كم تكرارًا متواصلًا من تمرين القرفصاء تستطيع أداءه؟',
      q2Opts: ['0 إلى 15', '16 إلى 30', '31 أو أكثر'],
      q3: 'كم ثانية تحافظ فيها على تمرين اللوح (البلانك)؟',
      q3Opts: ['أقل من 20 ثانية', '20 إلى 45 ثانية', 'أكثر من 45 ثانية'],
      q4: 'هل لديك ألم مزمن أو إصابة أو حالة صحية تؤثر على التمرين؟',
      q4Yes: 'نعم',
      q4No: 'لا',
      q4Warning: 'نوصي بالبدء برفق واستشارة طبيب قبل التمارين المكثفة.',
      resultTitle: 'خطتك جاهزة',
      resultBody: (level) => `مستواك المقترح الآن: ${level}. يمكنك تعديل المستوى أو إعادة الاختبار في أي وقت.`,
      startJourney: 'ابدأ يومك الآن',
      runOnboardingAgain: 'معاينة خطوات البداية (Onboarding)',
    },
    profile: {
      title: 'أنا والإعدادات',
      subtitle: 'إدارة حسابك، اللغة، والتذكيرات الهادئة.',
      guestBadge: 'وضع الضيف',
      verifiedBadge: 'بريد موثّق',
      unverifiedBadge: 'غير موثّق',
      verifyEmailNow: 'توثيق البريد الإلكتروني',
      createAccountNow: 'إنشاء حساب',
      xpTotal: 'مجموع XP',
      fitnessLevel: 'مستوى الرياضة',
      appearance: 'المظهر',
      lightMode: 'فاتح',
      darkMode: 'داكن',
      language: 'اللغة',
      remindersTitle: 'التذكيرات (قليلة وهادئة)',
      remindersDesc: 'تذكيران فقط عند الحاجة، دون إزعاج متكرر.',
      morningTime: 'تذكير الصباح',
      eveningTime: 'تذكير المساء',
      soundTitle: 'أصوات المؤقت الرياضي',
      soundDesc: 'نغمات خفيفة عند البدء والاستراحة ونهاية الحصة.',
      graceRuleTitle: 'سياسة يوم السماح الأسبوعي',
      graceRuleBody: 'تشير أبحاث العادات (Lally et al., UCL) إلى أن تفويت يوم واحد لا يهدم العادة؛ الخطر هو تفويت يومين متتاليين. لذلك نمنحك يوم سماح واحدًا أسبوعيًا ونحتسب يومك عند 60%.',
      actionsTitle: 'التحكم بالبرنامج',
      openOnboarding: 'فتح جولة البداية وإعداد الحساب',
      retakeFitnessTest: 'إعادة اختبار مستوى الرياضة',
      resetData: 'إعادة ضبط البيانات التجريبية',
      resetConfirmTitle: 'إعادة ضبط جميع البيانات؟',
      resetConfirmBody: 'سيتم مسح التغييرات المحلية وإعادة تحميل بيانات البداية الافتراضية.',
      sourcesTitle: 'الكتب والمصادر العلمية المعتمدة',
      sourcesIntro: 'صُمم منطق التطبيق بناءً على أبحاث موثّقة في بناء العادات والنشاط البدني:',
      sourcesList: [
        {
          title: 'Atomic Habits — العادات الذرية',
          author: 'James Clear',
          note: 'قاعدة "لا تفوّت يومين متتاليين" وقاعدة الدقيقتين للبدء السهل.',
        },
        {
          title: 'How are habits formed (UCL)',
          author: 'Lally et al., 2009/2010',
          note: 'تفويت يوم منفرد لا يضعف ترسيخ العادة تلقائيًا.',
        },
        {
          title: 'Self-Compassion & Resilience',
          author: 'Breines & Chen, 2012',
          note: 'الرسائل الهادئة غير المُعاتِبة تزيد احتمالية العودة بعد الانقطاع.',
        },
        {
          title: 'Physical Activity Guidelines',
          author: 'WHO / ACSM 2026 / NHS',
          note: 'تمارين القوة يومين+ أسبوعيًا، إحماء 5–10 دقائق، ومشي معتدل منتظم.',
        },
      ],
      localStorageNote: 'حفظ محلي نشط: بياناتك محفوظة تلقائيًا على هذا المتصفح. لمزامنتها بين الأجهزة يلزم تفعيل الخادم لاحقًا.',
    },
    habitPresets: {
      fajr: { title: 'صلاة الفجر والاستيقاظ باكرًا', subtitle: 'بداية هادئة ليومك', timeHint: 'الفجر' },
      read: { title: 'قراءة صفحة من كتاب', subtitle: 'صفحة واحدة تكفي للبداية', timeHint: 'المساء' },
      workout: { title: 'الرياضة', subtitle: 'حصة وزن الجسم أو 30 د مشي', timeHint: 'بعد العصر' },
      study: { title: 'المهارة والدراسة', subtitle: '25 دقيقة تركيز متصل', timeHint: 'الصباح' },
      sleep: { title: 'النوم في وقته', subtitle: 'تحديد واحد قبل النوم', timeHint: '23:00' },
      water: { title: 'شرب الماء', subtitle: '6 إلى 8 أكواب يوميًا', timeHint: 'طوال اليوم' },
      noPhone: { title: 'ساعة بلا هاتف', subtitle: 'قبل النوم أو أول الصباح', timeHint: 'قبل النوم' },
      speak: { title: 'موضوع عشوائي لمدة دقيقة', subtitle: 'تحدّث دقيقة واحدة وسجّل صوتك', timeHint: 'أي وقت' },
    },
  },
  en: {
    appName: 'Wasel',
    tagline: 'Your daily habits and bodyweight training in one calm space',
    nav: {
      today: 'Today',
      workouts: 'Workouts',
      speaking: 'Speak',
      habits: 'Habits',
      profile: 'Me',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      skip: 'Skip',
      start: 'Start',
      resume: 'Resume',
      pause: 'Pause',
      restart: 'Restart',
      done: 'Done',
      later: 'Later',
      addAnyway: 'Add anyway',
      days: 'days',
      min: 'm',
      sec: 's',
      xp: 'XP',
      level: 'Level',
      week: 'Week',
      month: 'Month',
      year: 'Year',
      optional: 'Optional',
      enabled: 'On',
      disabled: 'Off',
      today: 'Today',
      yes: 'Yes',
      no: 'No',
    },
    levels: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    stateMessages: {
      dayCounted60: 'Day counted ✓',
      dayCountedSub: 'You reached 60% of today’s habits. Everything else is a bonus.',
      streakResetTitle: (best) => `A new streak starts today. Your best streak: ${best} days`,
      streakResetBody: 'One missed day never erases your progress. Take one small step today.',
      moreThan7Title: 'Start small, lock it in, then add more',
      moreThan7Body: 'Sticking to 5–7 core habits builds far stronger consistency than overloading day one.',
      missedTwiceTitle: (day) => `You missed ${day}’s session twice. Want to switch days?`,
      missedTwiceBody: 'Adjusting your schedule beats feeling behind.',
      missedTwiceCta: 'Choose a better day',
      pausedSessionTitle: 'You have an unfinished workout',
      pausedSessionBody: (name) => `${name} is saved where you paused.`,
      resumeWorkout: 'Resume workout',
      restartWorkout: 'Start over',
      guestNudgeTitle: 'Create an account so your streak stays safe',
      guestNudgeBody: 'Your data is currently saved on this device only.',
      createAccount: 'Create account',
      eveningReminderOneLeft: '1 habit left for today to count',
      eveningReminderManyLeft: (n) => `${n} habits left for today to count (60%)`,
    },
    today: {
      greetingMorning: 'New day to stay consistent',
      greetingAfternoon: 'Keep your rhythm going',
      greetingEvening: 'Finish the day strong',
      dailyProgress: 'Today’s progress',
      habitsCompleted: (done, total) => `${done} of ${total} habits`,
      streakLabel: 'Current streak',
      bestLabel: 'Best streak',
      graceDayLabel: 'Grace day',
      graceDayAvail: '1 available this week',
      graceDayUsed: 'Used this week',
      useGraceDay: 'Use grace day',
      graceDayHelp: 'One weekly grace day protects your streak when life gets busy.',
      thresholdLabel: 'Qualification: 60%',
      dayQualified: 'Day counted ✓',
      remainingToCount: (n) => (n === 1 ? '1 habit left to qualify' : `${n} habits left to qualify`),
      noteLabel: 'Daily note',
      notePlaceholder: 'What helped you stay consistent today, or what got in the way?',
      allDoneTitle: 'Well done!',
      allDoneBody: 'You finished every habit for today. Steady beats intense.',
      allDoneXp: (xp) => `+${xp} XP earned`,
      reviewHabits: 'Review habits',
      quickWorkoutLink: 'Open workout',
      workoutLoggedAuto: 'Auto-checks when workout finishes',
      last7Days: 'Last 7 days',
      noActiveHabits: 'No active habits scheduled today.',
      goManageHabits: 'Add or resume a habit',
      sleepSingleNote: 'Simple single check-in',
    },
    habits: {
      title: 'Habits & Analytics',
      subtitle: 'Measure consistency with real numbers and edit habits without losing history.',
      tabAnalytics: 'Analytics',
      tabManage: 'Manage Habits',
      monthlyRate: 'Monthly completion rate',
      consistencyNote: 'Consistency over time matters more than perfection.',
      last27Days: 'Last 27 days',
      tapDayHint: 'Tap or hover any bar to inspect that day.',
      dayBreakdown: (date, done, total, pct) => `${date}: ${done}/${total} (${pct}%)`,
      byHabit: 'Completion by habit',
      annualSummary: 'Annual summary',
      annualToggleShow: 'View annual summary',
      annualToggleHide: 'Hide annual summary',
      annualDaysCounted: 'Counted days (≥60%)',
      annualWorkoutsDone: 'Workouts finished',
      annualTopHabit: 'Most consistent',
      graceDaysThisWeek: 'Grace days used',
      changeWorkoutDay: 'Change workout day',
      workoutDayChanged: (day) => `Preferred workout day updated to ${day}.`,
      addHabit: 'Add habit',
      addHabitTitle: 'New habit',
      habitTitlePlaceholder: 'Habit name (e.g., Practice vocabulary)',
      habitSubPlaceholder: 'Tiny clear version (e.g., 5 minutes)',
      habitTimePlaceholder: 'Suggested time (e.g., Afternoon)',
      createdFromNotice: 'New habits count toward analytics and alerts starting tomorrow—past days stay untouched.',
      suggestedHabits: 'Quick suggestions',
      statusActive: 'Active',
      statusPaused: 'Paused',
      pauseHabit: 'Pause habit',
      resumeHabit: 'Resume',
      pauseKeepsHistory: 'Pausing keeps all previous history intact.',
      deleteWithHistory: 'Delete with history',
      deleteConfirmTitle: 'Delete habit and its history permanently?',
      deleteConfirmBody: (name) => `"${name}" and its entire history will be permanently removed. If you just want a break, choose "Pause habit".`,
      activeCount: (n) => `${n} active habits`,
      pausedSection: 'Paused habits (history kept)',
      sinceDate: (date) => `Counts since ${date}`,
      editHabitTitle: 'Edit habit',
    },
    workouts: {
      title: 'Bodyweight Training',
      subtitle: 'Zero-equipment sessions adapted to your actual level.',
      currentLevel: 'Current level',
      retakeTest: 'Retake level test',
      weeklyPlan: 'Weekly split',
      completedCount: (done, total) => `${done} of ${total} completed`,
      startSession: 'Start session',
      repeatSession: 'Repeat session',
      completeWalk: 'Log 30m walk',
      walkCompleted: 'Active recovery logged',
      durationLabel: (min) => `${min} min`,
      setsLabel: (n) => `${n} sets`,
      backWarningTitle: 'Note: Back/pull work is limited without a bar',
      backWarningBody: 'Equipment-free training cannot provide heavy vertical pulling. We added posture squeezes, and you can add a pull-up bar or band later.',
      medicalDisclaimer: 'Health notice: These routines are general guidance. Stop and consult a doctor if you feel sharp pain, dizziness, or have a medical condition.',
      sourcesTitle: 'Guideline Basis',
      sourcesBody: 'Aligned with WHO, ACSM & NHS recommendations: strength training 2+ days/week, 5–10 min dynamic warm-up, and brisk walking on recovery days.',
      biweeklyTitle: 'Bi-weekly level check',
      biweeklyBody: 'Do current sessions feel comfortable with clean form and steady breathing?',
      biweeklyStay: 'Stay at this level',
      biweeklyUp: 'Level up',
      biweeklyDone: 'Updated—you can adjust your level anytime.',
      playerWarmup: 'Warm-up',
      playerMain: 'Main exercise',
      playerRest: 'Short rest',
      skipWarmup: 'Skip warm-up',
      skipExercise: 'Skip',
      finishNow: 'Finish session',
      setOf: (curr, total) => `Set ${curr} of ${total}`,
      exerciseOf: (curr, total) => `Exercise ${curr} of ${total}`,
      soundOn: 'Sound on',
      soundOff: 'Muted',
      autoCheckNotice: 'The Workout habit auto-checks only when you finish the session.',
      restTip: 'Breathe slowly and take a sip of water if needed.',
      bravoTitle: 'Bravo!',
      bravoBody: 'Session completed and your Workout habit is now checked.',
      bravoMinutes: 'Actual time',
      bravoSets: 'Sets done',
      bravoXp: 'XP earned',
      backToToday: 'Back to Today',
      leaveSessionConfirm: 'What would you like to do with this session?',
      keepGoing: 'Keep going',
      pauseAndExit: 'Pause & save to resume later',
      discardSession: 'Exit without saving',
      pausedDateNote: (date) => `Counts toward start date: ${date}`,
    },
    onboarding: {
      stepOf: (curr, total) => `Step ${curr} of ${total}`,
      langTitle: 'Choose your language',
      langSubtitle: 'You can change this anytime under Me.',
      accountTitle: 'Your account',
      accountSubtitle: 'Keep your streak and progress safe.',
      modeSignup: 'Sign up',
      modeLogin: 'Log in',
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email',
      password: 'Password',
      continueGuest: 'Continue without account',
      submitSignup: 'Continue to verification',
      submitLogin: 'Log in',
      otpTitle: 'Enter verification code',
      otpSubtitle: (email) => `We sent a 6-digit code to ${email}`,
      otpHint: 'Interactive preview: enter any 6 digits (e.g., 123456). Live email OTP requires backend integration.',
      otpVerify: 'Verify code',
      otpResend: 'Resend code',
      otpResendIn: (sec) => `Resend in ${sec}s`,
      otpResent: 'New demo code sent.',
      otpError: 'Please enter all 6 digits.',
      habitsTitle: 'Pick your daily habits',
      habitsSubtitle: 'Starting with 5 clear habits works far better than overloading day one.',
      addCustomPlaceholder: 'Custom habit...',
      addCustomBtn: 'Add',
      coreLabel: '5 Core Habits',
      optionalLabel: 'Optional extras',
      testTitle: 'Quick fitness test',
      testSubtitle: '4 short questions to set the right bodyweight plan.',
      q1: 'How many push-ups can you do continuously with good form?',
      q1Opts: ['0 to 5', '6 to 15', '16 or more'],
      q2: 'How many bodyweight squats can you do in a row?',
      q2Opts: ['0 to 15', '16 to 30', '31 or more'],
      q3: 'How long can you hold a forearm plank?',
      q3Opts: ['Under 20 sec', '20 to 45 sec', 'Over 45 sec'],
      q4: 'Do you have chronic pain, an injury, or a health condition affecting exercise?',
      q4Yes: 'Yes',
      q4No: 'No',
      q4Warning: 'Start gently and check with a doctor before intense training.',
      resultTitle: 'Your plan is ready',
      resultBody: (level) => `Suggested starting level: ${level}. You can adjust or retake the test anytime.`,
      startJourney: 'Start today',
      runOnboardingAgain: 'Preview Onboarding Flow',
    },
    profile: {
      title: 'Me & Settings',
      subtitle: 'Manage your account, language, and minimal reminders.',
      guestBadge: 'Guest mode',
      verifiedBadge: 'Verified',
      unverifiedBadge: 'Unverified',
      verifyEmailNow: 'Verify email',
      createAccountNow: 'Create account',
      xpTotal: 'Total XP',
      fitnessLevel: 'Workout level',
      appearance: 'Appearance',
      lightMode: 'Light',
      darkMode: 'Dark',
      language: 'Language',
      remindersTitle: 'Minimal Reminders',
      remindersDesc: 'Quiet, low-frequency nudges only when needed.',
      morningTime: 'Morning reminder',
      eveningTime: 'Evening reminder',
      soundTitle: 'Workout timer sounds',
      soundDesc: 'Subtle tones for start, rest, and finish.',
      graceRuleTitle: 'Weekly grace-day policy',
      graceRuleBody: 'Habit research (Lally et al., UCL) shows missing one day rarely breaks habit automaticity—missing two consecutive days does. One weekly grace day and a 60% threshold keep progress humane.',
      actionsTitle: 'Controls',
      openOnboarding: 'Open onboarding & account flow',
      retakeFitnessTest: 'Retake fitness level test',
      resetData: 'Reset demo data',
      resetConfirmTitle: 'Reset all local data?',
      resetConfirmBody: 'This clears local changes and restores default starting history.',
      sourcesTitle: 'Books & Scientific Sources',
      sourcesIntro: 'Core app rules are grounded in peer-reviewed habit and exercise research:',
      sourcesList: [
        {
          title: 'Atomic Habits',
          author: 'James Clear',
          note: '"Never Miss Twice" rule and the Two-Minute Rule for effortless starts.',
        },
        {
          title: 'How are habits formed (UCL)',
          author: 'Lally et al., 2009/2010',
          note: 'A single missed day does not meaningfully hurt habit formation.',
        },
        {
          title: 'Self-Compassion & Resilience',
          author: 'Breines & Chen, 2012',
          note: 'Non-shaming messaging boosts return rates after a streak break.',
        },
        {
          title: 'Physical Activity Guidelines',
          author: 'WHO / ACSM 2026 / NHS',
          note: 'Strength training 2+ days/week, 5–10 min warm-up, steady walking.',
        },
      ],
      localStorageNote: 'Local persistence active: data saves automatically in this browser. Cross-device sync requires a backend.',
    },
    habitPresets: {
      fajr: { title: 'Fajr prayer & early wake', subtitle: 'A calm start to your day', timeHint: 'Dawn' },
      read: { title: 'Read 1 page of a book', subtitle: 'Start tiny, keep momentum', timeHint: 'Evening' },
      workout: { title: 'Workout', subtitle: 'Bodyweight session or 30m walk', timeHint: 'Afternoon' },
      study: { title: 'Skill & study', subtitle: '25 min focused block', timeHint: 'Morning' },
      sleep: { title: 'Sleep on time', subtitle: 'Single quick check-in', timeHint: '23:00' },
      water: { title: 'Drink water', subtitle: '6–8 glasses daily', timeHint: 'All day' },
      noPhone: { title: '1 hour phone-free', subtitle: 'Before bed or after waking', timeHint: 'Bedtime' },
      speak: { title: 'One-minute random topic', subtitle: 'Speak for a minute and record yourself', timeHint: 'Anytime' },
    },
  },
  fr: {
    appName: 'Wasel',
    tagline: 'Vos habitudes quotidiennes et séances maison dans un espace calme',
    nav: {
      today: 'Aujourd’hui',
      workouts: 'Sport',
      speaking: 'Parler',
      habits: 'Habitudes',
      profile: 'Moi',
    },
    common: {
      save: 'Enregistrer',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      delete: 'Supprimer',
      edit: 'Modifier',
      close: 'Fermer',
      back: 'Retour',
      next: 'Suivant',
      skip: 'Passer',
      start: 'Démarrer',
      resume: 'Reprendre',
      pause: 'Pause',
      restart: 'Recommencer',
      done: 'Fait',
      later: 'Plus tard',
      addAnyway: 'Ajouter quand même',
      days: 'jours',
      min: 'm',
      sec: 's',
      xp: 'XP',
      level: 'Niveau',
      week: 'Semaine',
      month: 'Mois',
      year: 'Année',
      optional: 'Optionnelle',
      enabled: 'Activé',
      disabled: 'Désactivé',
      today: 'Aujourd’hui',
      yes: 'Oui',
      no: 'Non',
    },
    levels: {
      beginner: 'Débutant',
      intermediate: 'Intermédiaire',
      advanced: 'Avancé',
    },
    weekdays: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
    stateMessages: {
      dayCounted60: 'Journée validée ✓',
      dayCountedSub: 'Vous avez atteint 60 % de vos habitudes. Le reste est du bonus.',
      streakResetTitle: (best) => `Une nouvelle série commence aujourd’hui. Record : ${best} jours`,
      streakResetBody: 'Un jour manqué n’efface pas vos efforts. Reprenez simplement aujourd’hui.',
      moreThan7Title: 'Commencez petit, consolidez, puis ajoutez',
      moreThan7Body: '5 à 7 habitudes clés tiennent bien mieux sur la durée.',
      missedTwiceTitle: (day) => `Vous avez manqué la séance de ${day} deux fois. Changer de jour ?`,
      missedTwiceBody: 'Adapter l’horaire vaut mieux que culpabiliser.',
      missedTwiceCta: 'Choisir un autre jour',
      pausedSessionTitle: 'Vous avez une séance en pause',
      pausedSessionBody: (name) => `${name} est sauvegardée là où vous vous êtes arrêté.`,
      resumeWorkout: 'Reprendre la séance',
      restartWorkout: 'Recommencer',
      guestNudgeTitle: 'Créez un compte pour ne pas perdre votre série',
      guestNudgeBody: 'Vos données sont actuellement stockées sur cet appareil.',
      createAccount: 'Créer un compte',
      eveningReminderOneLeft: 'Il reste 1 habitude pour valider votre journée',
      eveningReminderManyLeft: (n) => `Il reste ${n} habitudes pour valider votre journée (60 %)`,
    },
    today: {
      greetingMorning: 'Nouveau jour pour tenir bon',
      greetingAfternoon: 'Gardez votre rythme',
      greetingEvening: 'Terminez la journée en force',
      dailyProgress: 'Progrès du jour',
      habitsCompleted: (done, total) => `${done} sur ${total} habitudes`,
      streakLabel: 'Série actuelle',
      bestLabel: 'Meilleure série',
      graceDayLabel: 'Jour joker',
      graceDayAvail: '1 disponible cette semaine',
      graceDayUsed: 'Utilisé cette semaine',
      useGraceDay: 'Utiliser le jour joker',
      graceDayHelp: 'Un jour joker par semaine protège votre série en cas d’imprévu.',
      thresholdLabel: 'Seuil : 60 %',
      dayQualified: 'Journée validée ✓',
      remainingToCount: (n) => (n === 1 ? '1 habitude restante' : `${n} habitudes restantes`),
      noteLabel: 'Note du jour',
      notePlaceholder: 'Qu’est-ce qui vous a aidé aujourd’hui ou freiné ?',
      allDoneTitle: 'Bravo !',
      allDoneBody: 'Toutes vos habitudes du jour sont cochées.',
      allDoneXp: (xp) => `+${xp} XP gagnés`,
      reviewHabits: 'Voir les habitudes',
      quickWorkoutLink: 'Ouvrir le sport',
      workoutLoggedAuto: 'Validée automatiquement à la fin de la séance',
      last7Days: '7 derniers jours',
      noActiveHabits: 'Aucune habitude active aujourd’hui.',
      goManageHabits: 'Ajouter ou reprendre une habitude',
      sleepSingleNote: 'Un seul geste simple',
    },
    habits: {
      title: 'Habitudes & Analyses',
      subtitle: 'Suivez votre régularité sans perdre votre historique.',
      tabAnalytics: 'Analyses',
      tabManage: 'Gérer',
      monthlyRate: 'Taux de réussite mensuel',
      consistencyNote: 'La régularité compte plus que la perfection.',
      last27Days: '27 derniers jours',
      tapDayHint: 'Touchez une barre pour voir le détail du jour.',
      dayBreakdown: (date, done, total, pct) => `${date} : ${done}/${total} (${pct}%)`,
      byHabit: 'Réussite par habitude',
      annualSummary: 'Bilan annuel',
      annualToggleShow: 'Voir le bilan annuel',
      annualToggleHide: 'Masquer le bilan annuel',
      annualDaysCounted: 'Jours validés (≥60 %)',
      annualWorkoutsDone: 'Séances terminées',
      annualTopHabit: 'Habitude la plus stable',
      graceDaysThisWeek: 'Jours joker utilisés',
      changeWorkoutDay: 'Changer le jour',
      workoutDayChanged: (day) => `Jour préféré déplacé au ${day}.`,
      addHabit: 'Ajouter',
      addHabitTitle: 'Nouvelle habitude',
      habitTitlePlaceholder: 'Nom (ex. Réviser le vocabulaire)',
      habitSubPlaceholder: 'Version simple (ex. 5 minutes)',
      habitTimePlaceholder: 'Moment (ex. Après-midi)',
      createdFromNotice: 'Une nouvelle habitude compte dans les statistiques dès le lendemain, sans toucher au passé.',
      suggestedHabits: 'Suggestions',
      statusActive: 'Active',
      statusPaused: 'En pause',
      pauseHabit: 'Mettre en pause',
      resumeHabit: 'Reprendre',
      pauseKeepsHistory: 'La pause conserve tout l’historique.',
      deleteWithHistory: 'Supprimer avec historique',
      deleteConfirmTitle: 'Supprimer définitivement avec l’historique ?',
      deleteConfirmBody: (name) => `« ${name} » et son historique seront supprimés. Pour une pause, choisissez « Mettre en pause ».`,
      activeCount: (n) => `${n} habitudes actives`,
      pausedSection: 'Habitudes en pause (historique conservé)',
      sinceDate: (date) => `Comptée depuis ${date}`,
      editHabitTitle: 'Modifier l’habitude',
    },
    workouts: {
      title: 'Sport à la maison',
      subtitle: 'Poids du corps sans matériel, adapté à votre niveau.',
      currentLevel: 'Niveau actuel',
      retakeTest: 'Refaire le test',
      weeklyPlan: 'Plan hebdomadaire',
      completedCount: (done, total) => `${done} sur ${total} complétées`,
      startSession: 'Démarrer',
      repeatSession: 'Refaire',
      completeWalk: 'Valider marche 30 min',
      walkCompleted: 'Récupération active validée',
      durationLabel: (min) => `${min} min`,
      setsLabel: (n) => `${n} séries`,
      backWarningTitle: 'Note : le dos manque de tirage sans barre',
      backWarningBody: 'Sans barre de traction, le tirage vertical reste limité. Des exercices posturaux sont inclus en attendant.',
      medicalDisclaimer: 'Avertissement : ces exercices sont indicatifs. Arrêtez et consultez un médecin en cas de douleur ou de condition médicale.',
      sourcesTitle: 'Base scientifique',
      sourcesBody: 'Inspiré des recommandations OMS, ACSM et NHS : renforcement 2+ jours/semaine, échauffement dynamique 5–10 min et marche active.',
      biweeklyTitle: 'Bilan de niveau (2 semaines)',
      biweeklyBody: 'Les séances actuelles sont-elles devenues fluides et confortables ?',
      biweeklyStay: 'Rester à ce niveau',
      biweeklyUp: 'Passer au niveau suivant',
      biweeklyDone: 'Mis à jour.',
      playerWarmup: 'Échauffement',
      playerMain: 'Exercice principal',
      playerRest: 'Repos court',
      skipWarmup: 'Passer l’échauffement',
      skipExercise: 'Passer',
      finishNow: 'Terminer',
      setOf: (curr, total) => `Série ${curr} sur ${total}`,
      exerciseOf: (curr, total) => `Exercice ${curr} sur ${total}`,
      soundOn: 'Son activé',
      soundOff: 'Son coupé',
      autoCheckNotice: 'L’habitude Sport est cochée automatiquement uniquement à la fin.',
      restTip: 'Respirez lentement et hydratez-vous si besoin.',
      bravoTitle: 'Bravo !',
      bravoBody: 'Séance terminée et habitude Sport validée.',
      bravoMinutes: 'Durée réelle',
      bravoSets: 'Séries faites',
      bravoXp: 'XP gagnés',
      backToToday: 'Retour à Aujourd’hui',
      leaveSessionConfirm: 'Que faire de cette séance ?',
      keepGoing: 'Continuer',
      pauseAndExit: 'Mettre en pause et sauvegarder',
      discardSession: 'Quitter sans sauvegarder',
      pausedDateNote: (date) => `Comptée au : ${date}`,
    },
    onboarding: {
      stepOf: (curr, total) => `Étape ${curr} sur ${total}`,
      langTitle: 'Choisissez votre langue',
      langSubtitle: 'Modifiable à tout moment dans Moi.',
      accountTitle: 'Votre compte',
      accountSubtitle: 'Protégez votre série et votre historique.',
      modeSignup: 'Inscription',
      modeLogin: 'Connexion',
      firstName: 'Prénom',
      lastName: 'Nom',
      email: 'E-mail',
      password: 'Mot de passe',
      continueGuest: 'Continuer sans compte',
      submitSignup: 'Vérifier l’e-mail',
      submitLogin: 'Se connecter',
      otpTitle: 'Code de vérification',
      otpSubtitle: (email) => `Nous avons envoyé un code à 6 chiffres à ${email}`,
      otpHint: 'Aperçu interactif : saisissez 6 chiffres (ex. 123456). L’envoi réel nécessite un serveur.',
      otpVerify: 'Vérifier',
      otpResend: 'Renvoyer',
      otpResendIn: (sec) => `Renvoyer dans ${sec}s`,
      otpResent: 'Nouveau code de démo envoyé.',
      otpError: 'Saisissez les 6 chiffres.',
      habitsTitle: 'Choisissez vos habitudes',
      habitsSubtitle: '5 habitudes claires valent mieux qu’une longue liste.',
      addCustomPlaceholder: 'Habitude perso...',
      addCustomBtn: 'Ajouter',
      coreLabel: '5 Habitudes de base',
      optionalLabel: 'Extras optionnels',
      testTitle: 'Test de niveau rapide',
      testSubtitle: '4 questions pour adapter votre programme.',
      q1: 'Combien de pompes consécutives avec bonne posture ?',
      q1Opts: ['0 à 5', '6 à 15', '16 et plus'],
      q2: 'Combien de squats consécutifs ?',
      q2Opts: ['0 à 15', '16 à 30', '31 et plus'],
      q3: 'Combien de temps tenez-vous en planche ?',
      q3Opts: ['Moins de 20 s', '20 à 45 s', 'Plus de 45 s'],
      q4: 'Avez-vous une douleur ou condition médicale limitante ?',
      q4Yes: 'Oui',
      q4No: 'Non',
      q4Warning: 'Commencez doucement et demandez un avis médical.',
      resultTitle: 'Votre plan est prêt',
      resultBody: (level) => `Niveau recommandé : ${level}. Modifiable à tout moment.`,
      startJourney: 'Commencer',
      runOnboardingAgain: 'Revoir l’onboarding',
    },
    profile: {
      title: 'Moi & Réglages',
      subtitle: 'Compte, langue et rappels discrets.',
      guestBadge: 'Invité',
      verifiedBadge: 'Vérifié',
      unverifiedBadge: 'Non vérifié',
      verifyEmailNow: 'Vérifier l’e-mail',
      createAccountNow: 'Créer un compte',
      xpTotal: 'XP total',
      fitnessLevel: 'Niveau sport',
      appearance: 'Apparence',
      lightMode: 'Clair',
      darkMode: 'Sombre',
      language: 'Langue',
      remindersTitle: 'Rappels discrets',
      remindersDesc: 'Peu fréquents, uniquement quand c’est utile.',
      morningTime: 'Rappel du matin',
      eveningTime: 'Rappel du soir',
      soundTitle: 'Sons du minuteur',
      soundDesc: 'Signaux doux au départ, repos et fin.',
      graceRuleTitle: 'Politique du jour joker',
      graceRuleBody: 'Les études (Lally et al., UCL) montrent qu’un seul jour manqué ne brise pas l’habitude ; deux jours de suite si. D’où le jour joker hebdomadaire et le seuil à 60 %.',
      actionsTitle: 'Actions',
      openOnboarding: 'Ouvrir l’onboarding & compte',
      retakeFitnessTest: 'Refaire le test de niveau',
      resetData: 'Réinitialiser les données démo',
      resetConfirmTitle: 'Tout réinitialiser ?',
      resetConfirmBody: 'Les modifications locales seront effacées.',
      sourcesTitle: 'Livres & Sources scientifiques',
      sourcesIntro: 'Les règles de Wasel s’appuient sur des références reconnues :',
      sourcesList: [
        {
          title: 'Atomic Habits',
          author: 'James Clear',
          note: 'Ne jamais manquer deux fois et règle des 2 minutes.',
        },
        {
          title: 'How are habits formed (UCL)',
          author: 'Lally et al., 2009/2010',
          note: 'Un jour isolé manqué n’abîme pas l’automatisme.',
        },
        {
          title: 'Self-Compassion & Resilience',
          author: 'Breines & Chen, 2012',
          note: 'Un ton bienveillant aide à reprendre plus vite.',
        },
        {
          title: 'Physical Activity Guidelines',
          author: 'OMS / ACSM 2026 / NHS',
          note: 'Renforcement 2+ jours/semaine, échauffement et marche.',
        },
      ],
      localStorageNote: 'Stockage local actif sur ce navigateur. La synchronisation cloud nécessitera un backend.',
    },
    habitPresets: {
      fajr: { title: 'Prière de l’aube & réveil tôt', subtitle: 'Commencer calmement', timeHint: 'Aube' },
      read: { title: 'Lire 1 page', subtitle: 'Commencer petit', timeHint: 'Soir' },
      workout: { title: 'Sport', subtitle: 'Poids du corps ou marche 30 min', timeHint: 'Après-midi' },
      study: { title: 'Compétence & études', subtitle: '25 min de focus', timeHint: 'Matin' },
      sleep: { title: 'Dormir à l’heure', subtitle: 'Un seul clic', timeHint: '23:00' },
      water: { title: 'Boire de l’eau', subtitle: '6–8 verres par jour', timeHint: 'Toute la journée' },
      noPhone: { title: '1 h sans téléphone', subtitle: 'Avant de dormir ou au réveil', timeHint: 'Coucher' },
      speak: { title: 'Sujet aléatoire en 1 minute', subtitle: 'Parlez une minute et enregistrez-vous', timeHint: 'À tout moment' },
    },
  },
};
