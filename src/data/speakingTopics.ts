import { Lang } from '../types';

export type TopicCategory = 'personal' | 'opinion' | 'describe' | 'story' | 'teach' | 'imagine';
export type TopicLevel = 1 | 2 | 3; // 1 easy, 2 medium, 3 hard

export interface SpeakingTopic {
  id: string; // stable: never renumber, or the "already seen" memory breaks
  category: TopicCategory;
  level: TopicLevel;
  text: Record<Lang, string>;
}

type Row = [TopicLevel, string, string, string];

const make = (category: TopicCategory, prefix: string, rows: Row[]): SpeakingTopic[] =>
  rows.map(([level, ar, en, fr], i) => ({
    id: `${prefix}${String(i + 1).padStart(2, '0')}`,
    category,
    level,
    text: { ar, en, fr },
  }));

// To add topics: append rows at the END of a group (ids come from position).
export const SPEAKING_TOPICS: SpeakingTopic[] = [
  ...make('personal', 'p', [
    [1, 'أفضل نصيحة سمعتها في حياتك', 'The best advice you have ever received', 'Le meilleur conseil que vous ayez reçu'],
    [1, 'مكان تتمنى العودة إليه', 'A place you would love to go back to', 'Un endroit où vous aimeriez retourner'],
    [1, 'شيء تعلّمته مؤخرًا', 'Something you learned recently', 'Quelque chose que vous avez appris récemment'],
    [1, 'عادة صغيرة غيّرت يومك', 'A small habit that changed your day', 'Une petite habitude qui a changé votre journée'],
    [1, 'وجبتك المفضلة ولماذا', 'Your favourite meal and why', 'Votre plat préféré et pourquoi'],
    [1, 'ما الذي يجعل يومك يومًا جيدًا؟', 'What makes a day a good day for you?', 'Qu’est-ce qui fait une bonne journée pour vous ?'],
    [2, 'قرار صعب اتخذته', 'A difficult decision you made', 'Une décision difficile que vous avez prise'],
    [2, 'شخص أثّر في حياتك', 'A person who shaped who you are', 'Une personne qui vous a façonné'],
    [2, 'خطأ علّمك أكثر من نجاح', 'A mistake that taught you more than a success', 'Une erreur qui vous a plus appris qu’une réussite'],
    [2, 'أين تريد أن تكون بعد خمس سنوات؟', 'Where do you want to be in five years?', 'Où voulez-vous être dans cinq ans ?'],
    [2, 'لحظة شعرت فيها بالفخر بنفسك', 'A moment you felt proud of yourself', 'Un moment où vous avez été fier de vous'],
    [2, 'خوف تغلّبت عليه', 'A fear you overcame', 'Une peur que vous avez surmontée'],
    [2, 'ماذا كنت ستقول لنفسك قبل عشر سنوات؟', 'What would you tell yourself ten years ago?', 'Que diriez-vous à vous-même d’il y a dix ans ?'],
    [3, 'ما الذي تغيّر فيك أكثر هذه السنة؟', 'What changed in you the most this year?', 'Qu’est-ce qui a le plus changé en vous cette année ?'],
    [3, 'كيف تتعامل مع الفشل؟', 'How do you deal with failure?', 'Comment gérez-vous l’échec ?'],
    [3, 'قيمة لن تتنازل عنها مهما كان الثمن', 'A value you would never give up', 'Une valeur à laquelle vous ne renonceriez jamais'],
    [3, 'متى تكون أكثر صدقًا مع نفسك؟', 'When are you the most honest with yourself?', 'Quand êtes-vous le plus honnête avec vous-même ?'],
    [3, 'تعريفك الشخصي للنجاح', 'Your own definition of success', 'Votre définition personnelle du succès'],
  ]),
  ...make('opinion', 'o', [
    [1, 'الدراسة صباحًا أم مساءً؟ أيهما أفضل؟', 'Studying in the morning or at night: which is better?', 'Étudier le matin ou le soir : lequel est le mieux ?'],
    [1, 'السفر أم الاستقرار في مكان واحد؟', 'Travelling or settling in one place?', 'Voyager ou s’installer au même endroit ?'],
    [1, 'هل القراءة الورقية أفضل من الرقمية؟', 'Are paper books better than digital ones?', 'Les livres papier sont-ils meilleurs que les numériques ?'],
    [1, 'هل نحتاج إلى عطلة نهاية الأسبوع؟', 'Do we really need weekends?', 'A-t-on vraiment besoin des week-ends ?'],
    [1, 'الصيف أم الشتاء؟', 'Summer or winter?', 'L’été ou l’hiver ?'],
    [1, 'هل الرياضة في الجماعة أفضل من الفردية؟', 'Is training in a group better than alone?', 'S’entraîner en groupe vaut-il mieux que seul ?'],
    [2, 'لماذا نحتاج إلى الصبر؟', 'Why do we need patience?', 'Pourquoi a-t-on besoin de patience ?'],
    [2, 'هل الهاتف يقرّبنا من الناس أم يبعدنا عنهم؟', 'Does the phone bring us closer to people or push us apart?', 'Le téléphone nous rapproche-t-il des autres ou nous éloigne-t-il ?'],
    [2, 'هل الموهبة أهم من الاجتهاد؟', 'Is talent more important than hard work?', 'Le talent compte-t-il plus que le travail ?'],
    [2, 'هل يجب أن يتعلم الجميع لغة ثانية؟', 'Should everyone learn a second language?', 'Tout le monde devrait-il apprendre une seconde langue ?'],
    [2, 'العمل الحر أم الوظيفة المستقرة؟', 'Freelancing or a stable job?', 'Travailler en indépendant ou avoir un emploi stable ?'],
    [2, 'هل الامتحانات وسيلة عادلة لقياس المعرفة؟', 'Are exams a fair way to measure knowledge?', 'Les examens mesurent-ils équitablement les connaissances ?'],
    [3, 'هل الحرية أهم من الأمان؟', 'Is freedom more important than security?', 'La liberté compte-t-elle plus que la sécurité ?'],
    [3, 'هل يمكن للذكاء الاصطناعي أن يعلّمنا أفضل من المعلم؟', 'Could AI teach us better than a teacher?', 'L’IA pourrait-elle mieux nous enseigner qu’un professeur ?'],
    [3, 'هل ينبغي أن يكون التعليم الجامعي مجانيًا؟', 'Should university education be free?', 'L’université devrait-elle être gratuite ?'],
    [3, 'هل نعيش لنعمل أم نعمل لنعيش؟', 'Do we live to work or work to live?', 'Vit-on pour travailler ou travaille-t-on pour vivre ?'],
    [3, 'هل الشهرة على الإنترنت نجاح حقيقي؟', 'Is online fame real success?', 'La célébrité en ligne est-elle un vrai succès ?'],
    [3, 'هل يجب أن يبقى الشباب في بلدهم أم يهاجروا؟', 'Should young people stay in their country or emigrate?', 'Les jeunes devraient-ils rester dans leur pays ou émigrer ?'],
  ]),
  ...make('describe', 'd', [
    [1, 'صف غرفتك لشخص لا يستطيع رؤيتها', 'Describe your room to someone who cannot see it', 'Décrivez votre chambre à quelqu’un qui ne peut pas la voir'],
    [1, 'صف مدينتك لزائر يأتي لأول مرة', 'Describe your city to a first-time visitor', 'Décrivez votre ville à un visiteur de passage'],
    [1, 'صف طريقك من البيت إلى الدراسة أو العمل', 'Describe your way from home to school or work', 'Décrivez votre trajet entre la maison et l’école ou le travail'],
    [1, 'صف صباحًا مثاليًا', 'Describe a perfect morning', 'Décrivez un matin parfait'],
    [1, 'صف أحد أفراد عائلتك دون ذكر اسمه', 'Describe a family member without saying their name', 'Décrivez un membre de votre famille sans dire son nom'],
    [1, 'صف سوق مدينتك', 'Describe the market in your town', 'Décrivez le marché de votre ville'],
    [2, 'صف صوت المطر لمن لم يسمعه قط', 'Describe the sound of rain to someone who never heard it', 'Décrivez le bruit de la pluie à quelqu’un qui ne l’a jamais entendu'],
    [2, 'صف طعم أكلة تونسية أو عربية لأجنبي', 'Describe the taste of a local dish to a foreigner', 'Décrivez le goût d’un plat local à un étranger'],
    [2, 'صف شعورك قبل امتحان مهم', 'Describe how you feel before an important exam', 'Décrivez ce que vous ressentez avant un examen important'],
    [2, 'صف شخصًا تحترمه دون أن تقول لماذا', 'Describe someone you admire without saying why', 'Décrivez une personne que vous admirez sans dire pourquoi'],
    [2, 'صف هاتفك لشخص من القرن الماضي', 'Describe your phone to a person from a century ago', 'Décrivez votre téléphone à quelqu’un d’il y a un siècle'],
    [2, 'صف شارعًا تعرفه جيدًا بالتفصيل', 'Describe a street you know well in detail', 'Décrivez en détail une rue que vous connaissez bien'],
    [3, 'صف الحنين دون أن تقول كلمة «حنين»', 'Describe nostalgia without using the word', 'Décrivez la nostalgie sans prononcer le mot'],
    [3, 'صف لونًا لشخص وُلد أعمى', 'Describe a colour to someone born blind', 'Décrivez une couleur à quelqu’un qui est né aveugle'],
    [3, 'صف الصمت', 'Describe silence', 'Décrivez le silence'],
    [3, 'صف فكرة الحرية لطفل في السابعة', 'Describe the idea of freedom to a seven-year-old', 'Décrivez l’idée de liberté à un enfant de sept ans'],
    [3, 'صف مفهوم الوقت لكائن فضائي', 'Describe the concept of time to an alien', 'Décrivez la notion de temps à un extraterrestre'],
    [3, 'صف مدينة حلمك بكل تفاصيلها', 'Describe the city of your dreams in full detail', 'Décrivez en détail la ville de vos rêves'],
  ]),
  ...make('story', 's', [
    [1, 'أول يوم لك في مدرسة أو عمل جديد', 'Your first day at a new school or job', 'Votre premier jour dans une nouvelle école ou un nouveau travail'],
    [1, 'أجمل رحلة قمت بها', 'The best trip you have taken', 'Le plus beau voyage que vous ayez fait'],
    [1, 'يوم لن تنساه أبدًا', 'A day you will never forget', 'Un jour que vous n’oublierez jamais'],
    [1, 'موقف مضحك حدث لك', 'A funny thing that happened to you', 'Une situation drôle qui vous est arrivée'],
    [1, 'أول مرة جرّبت فيها شيئًا جديدًا', 'The first time you tried something new', 'La première fois que vous avez essayé quelque chose de nouveau'],
    [1, 'قصة عن هدية لن تنساها', 'A story about a gift you will never forget', 'Une histoire sur un cadeau inoubliable'],
    [2, 'لحظة علّمتك درسًا', 'A moment that taught you a lesson', 'Un moment qui vous a donné une leçon'],
    [2, 'مرة ضعت فيها أو تأخرت كثيرًا', 'A time you got lost or were very late', 'Une fois où vous vous êtes perdu ou êtes arrivé très en retard'],
    [2, 'يوم كان كل شيء فيه يسير بشكل خاطئ', 'A day when everything went wrong', 'Un jour où tout est allé de travers'],
    [2, 'لقاء مصادفة غيّر شيئًا', 'A chance meeting that changed something', 'Une rencontre fortuite qui a tout changé'],
    [2, 'قصة جدّك أو جدّتك', 'A story from your grandparents', 'Une histoire de vos grands-parents'],
    [2, 'مرة ساعدت فيها شخصًا غريبًا', 'A time you helped a stranger', 'Une fois où vous avez aidé un inconnu'],
    [3, 'قصة نجاح بعد عدة فشل', 'A story of success after several failures', 'Une histoire de réussite après plusieurs échecs'],
    [3, 'مرة قلت فيها «لا» وكان القرار صائبًا', 'A time you said no and it was the right call', 'Une fois où vous avez dit non et c’était juste'],
    [3, 'حكاية تبدأ بجملة: «لم أكن أتوقع أن...»', 'Tell a story that starts: “I never expected…”', 'Racontez une histoire qui commence par : « Je ne m’attendais pas à… »'],
    [3, 'قصة عن شخص تغيّر بسبب كتاب أو فيلم', 'A story of someone changed by a book or a film', 'L’histoire d’une personne changée par un livre ou un film'],
    [3, 'حكاية بطلها شيء عادي: مفتاح أو كوب أو حذاء', 'A story whose hero is an everyday object: a key, a cup, a shoe', 'Une histoire dont le héros est un objet banal : une clé, une tasse, une chaussure'],
    [3, 'أطول يوم في حياتك', 'The longest day of your life', 'Le jour le plus long de votre vie'],
  ]),
  ...make('teach', 't', [
    [1, 'اشرح كيف تحضّر كوب شاي أو قهوة', 'Explain how to make a cup of tea or coffee', 'Expliquez comment préparer une tasse de thé ou de café'],
    [1, 'اشرح كيف تربط حذاءك لطفل', 'Explain to a child how to tie shoes', 'Expliquez à un enfant comment lacer ses chaussures'],
    [1, 'اشرح كيف تصل إلى بيتك من محطة قريبة', 'Explain how to reach your home from a nearby station', 'Expliquez comment aller de la gare la plus proche à chez vous'],
    [1, 'اشرح لعبة تعرفها لشخص لا يعرفها', 'Explain a game you know to someone who does not', 'Expliquez un jeu que vous connaissez à quelqu’un qui l’ignore'],
    [1, 'اشرح كيف تنام نومًا جيدًا', 'Explain how to sleep well', 'Expliquez comment bien dormir'],
    [1, 'اشرح كيف ترتّب يومك', 'Explain how to plan your day', 'Expliquez comment organiser sa journée'],
    [2, 'اشرح لصديق كيف يبدأ عادة جديدة', 'Explain to a friend how to start a new habit', 'Expliquez à un ami comment prendre une nouvelle habitude'],
    [2, 'اشرح ما هو الإنترنت لجدّتك', 'Explain what the internet is to your grandmother', 'Expliquez ce qu’est Internet à votre grand-mère'],
    [2, 'اشرح كيف تذاكر لامتحان في أسبوع', 'Explain how to prepare for an exam in one week', 'Expliquez comment préparer un examen en une semaine'],
    [2, 'اشرح كيف تتعلم لغة جديدة بسرعة', 'Explain how to learn a new language fast', 'Expliquez comment apprendre une langue rapidement'],
    [2, 'اشرح لماذا الماء ضروري للجسم', 'Explain why water matters for the body', 'Expliquez pourquoi l’eau est essentielle au corps'],
    [2, 'اشرح كيف تدير مصروفك الشهري', 'Explain how to manage a monthly budget', 'Expliquez comment gérer un budget mensuel'],
    [3, 'اشرح فكرة تعرفها جيدًا في دقيقة لطفل', 'Explain an idea you know well to a child in one minute', 'Expliquez en une minute une idée que vous maîtrisez à un enfant'],
    [3, 'اشرح كيف يعمل الاقتصاد لشخص لا يعرف شيئًا عنه', 'Explain how an economy works to a beginner', 'Expliquez le fonctionnement d’une économie à un débutant'],
    [3, 'اشرح لماذا ننسى ما نذاكره وكيف نتجنب ذلك', 'Explain why we forget what we study and how to avoid it', 'Expliquez pourquoi on oublie ce qu’on étudie et comment l’éviter'],
    [3, 'اشرح كيف تُقنع شخصًا بتغيير رأيه بلطف', 'Explain how to gently persuade someone to change their mind', 'Expliquez comment convaincre quelqu’un de changer d’avis avec douceur'],
    [3, 'اشرح كيف تتخذ قرارًا مهمًا بخطوات واضحة', 'Explain how to make a big decision step by step', 'Expliquez comment prendre une grande décision étape par étape'],
    [3, 'اشرح مفهومًا من تخصصك بمثال من الحياة اليومية', 'Explain a concept from your field with an everyday example', 'Expliquez un concept de votre domaine avec un exemple du quotidien'],
  ]),
  ...make('imagine', 'i', [
    [1, 'لو كان عندك يوم إجازة إضافي كل أسبوع', 'If you had an extra day off every week', 'Si vous aviez un jour de congé de plus chaque semaine'],
    [1, 'لو استطعت أن تتعلم أي مهارة في ليلة', 'If you could learn any skill overnight', 'Si vous pouviez apprendre n’importe quelle compétence en une nuit'],
    [1, 'لو استطعت أن تعيش في أي بلد', 'If you could live in any country', 'Si vous pouviez vivre dans n’importe quel pays'],
    [1, 'لو كنت حيوانًا، فأي حيوان تكون؟', 'If you were an animal, which would you be?', 'Si vous étiez un animal, lequel seriez-vous ?'],
    [1, 'لو دعوت ثلاثة أشخاص إلى العشاء، من يكونون؟', 'If you could invite three people to dinner, who?', 'Si vous pouviez inviter trois personnes à dîner, qui ?'],
    [1, 'لو ربحت مبلغًا كبيرًا اليوم، ماذا تفعل أولًا؟', 'If you won a big prize today, what would you do first?', 'Si vous gagniez une grosse somme aujourd’hui, que feriez-vous d’abord ?'],
    [2, 'لو استطعت تغيير شيء واحد في مدينتك', 'If you could change one thing in your city', 'Si vous pouviez changer une chose dans votre ville'],
    [2, 'لو عدت إلى الماضي ليوم واحد', 'If you could go back in time for a day', 'Si vous pouviez remonter le temps pour une journée'],
    [2, 'لو لم يكن هناك إنترنت لشهر كامل', 'If there were no internet for a whole month', 'S’il n’y avait pas d’Internet pendant un mois entier'],
    [2, 'لو كنت مدير مدرستك أو شركتك ليوم', 'If you were the head of your school or company for a day', 'Si vous dirigiez votre école ou votre entreprise pendant un jour'],
    [2, 'لو كان عندك آلة تسافر بك إلى المستقبل', 'If you had a machine to travel to the future', 'Si vous aviez une machine pour voyager dans le futur'],
    [2, 'لو كان بإمكانك أن تتحدث مع أي شخصية تاريخية', 'If you could talk to any historical figure', 'Si vous pouviez parler à un personnage historique'],
    [3, 'كيف سيبدو العالم بعد خمسين سنة؟', 'What will the world look like in fifty years?', 'À quoi ressemblera le monde dans cinquante ans ?'],
    [3, 'لو اختفى المال فجأة، كيف يتغير المجتمع؟', 'If money suddenly disappeared, how would society change?', 'Si l’argent disparaissait soudain, comment la société changerait-elle ?'],
    [3, 'لو اختُرعت آلة تقرأ الأفكار', 'If a machine that reads thoughts were invented', 'Si l’on inventait une machine qui lit les pensées'],
    [3, 'لو تحدث الجميع لغة واحدة، ماذا نربح وماذا نخسر؟', 'If everyone spoke one language, what would we gain and lose?', 'Si tout le monde parlait une seule langue, que gagnerions-nous et que perdrions-nous ?'],
    [3, 'لو كتبت رسالة إلى نفسك بعد عشرين سنة', 'If you wrote a letter to yourself twenty years from now', 'Si vous écriviez une lettre à vous-même dans vingt ans'],
    [3, 'لو بنيت مدرسة المستقبل، كيف تكون؟', 'If you built the school of the future, what would it be like?', 'Si vous construisiez l’école du futur, comment serait-elle ?'],
  ]),
];

export const TOPIC_BY_ID: Record<string, SpeakingTopic> = Object.fromEntries(
  SPEAKING_TOPICS.map((t) => [t.id, t])
);
