import { useSyncExternalStore } from "react";

export type LessonStatus = "not_started" | "in_progress" | "done";
export type Accent = "burgundy" | "plum" | "rose" | "emerald";

export interface Module { id: string; title: string; description: string; published?: boolean; sample?: boolean }
export interface Resource { id: string; title: string; url: string; path?: string }
export interface Lesson {
  id: string; moduleId: string | null; title: string; description: string; category: string;
  duration: number; cover: string; videoUrl: string; videoPath?: string; videoName?: string; content: string; resources: Resource[];
  published: boolean; sample?: boolean;
}
export interface Material { id: string; title: string; description: string; category: string; url: string; fileName?: string; fileData?: string; filePath?: string; published?: boolean; sample?: boolean }
export interface Question { id: string; text: string; options: string[]; correct: number; explanation: string }
export interface Quiz { id: string; title: string; description: string; questions: Question[]; published: boolean }
export interface Announcement { id: string; title: string; body: string; date: string; published: boolean; sample?: boolean }
export interface Activity { id: string; text: string; date: string }
export interface Settings { courseTitle: string; instructor: string; accent: Accent }

export interface AcademyState {
  modules: Module[]; lessons: Lesson[]; materials: Material[]; quizzes: Quiz[]; announcements: Announcement[];
  progress: { lessons: Record<string, LessonStatus>; quizzes: Record<string, { score: number; total: number; date: string }> };
  activity: Activity[]; settings: Settings;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const courseModules: Module[] = [
  { id: "module-start", title: "Бастау және тіркелу", description: "Курсқа кіріспе, кәсіпкерлік және ИП." },
  { id: "module-pay", title: "Kaspi Pay және төлем", description: "Төлем қабылдау, QR және қаржы есебі." },
  { id: "module-shop", title: "Kaspi Магазин", description: "Дүкен ашу, тауар карточкасы және логистика." },
  { id: "module-sales", title: "Сату және дамыту", description: "Жарнама, тапсырыс, аналитика және өсу." },
];
const lessonSeeds = [
  ["module-start","Курсқа таныстық және жұмыс тәртібі","Курс құрылымы, оқу жоспары, байланыс және нәтижені бақылау."],
  ["module-start","ИП ашу: тіркеу және алғашқы қадамдар","ИП тіркеу жолы, қызмет түрін таңдау, салық режимін түсіну және міндеттер."],
  ["module-start","ЭЦҚ және мемлекеттік сервистер","ЭЦҚ алу/пайдалану, eGov және кәсіпкердің негізгі онлайн сервистері."],
  ["module-start","Салық режимі және 20 күндік төлем күнтізбесі","Төлем мерзімдерін бақылау, салық міндеттемелерін тексеру және күнтізбе жүргізу."],
  ["module-start","Құжаттар мен кәсіпкерлік қауіпсіздігі","Құжаттарды сақтау, деректерді қорғау және алаяқтықтан сақтану."],
  ["module-pay","Kaspi Pay ашу және төлем қабылдау","Kaspi Pay қосу, QR арқылы төлем қабылдау, төлемді тексеру, кассир қосу және сатылым тарихын қарау."],
  ["module-pay","QR, касса және төлемді тексеру","QR төлемінің мәртебесін тексеру, қайтарым мен қате төлем кезіндегі әрекет."],
  ["module-pay","Кассирлер мен қызметкерлерді қосу","Қызметкер рөлдері, қолжетімділік деңгейі және қауіпсіз жұмыс."],
  ["module-pay","Төлемдер, қайтарым және есеп","Күндік түсім, қайтарым, комиссия және есепті салыстыру."],
  ["module-pay","Kaspi Pay жұмысын күнделікті жүргізу","Күн басы/соңы тексеру парағы және жиі кездесетін мәселелер."],
  ["module-shop","Kaspi Магазин ашу және баптау","Дүкен профилі, сатушы деректері, шарттар және негізгі баптаулар."],
  ["module-shop","Тауарды таңдау және ассортимент құру","Сұранысты бағалау, бәсекелесті қарау және ассортиментті жоспарлау."],
  ["module-shop","Тауар карточкасын дұрыс толтыру","Атауы, сипаттамасы, санаты, сипаттамалары және іздеу сөздері."],
  ["module-shop","Фото, баға және қалдық","Сапалы фото, баға есептеу, маржа және қойма қалдығын бақылау."],
  ["module-shop","Тапсырыс, қаптама және жеткізу","Тапсырысты өңдеу, жинақтау, қаптау және жеткізу тәртібі."],
  ["module-sales","Сатылымды басқару және клиентпен байланыс","Клиент сұрақтарына жауап, тапсырысты растау және сервис стандарттары."],
  ["module-sales","Жарнама және сатылымды ілгерілету","Жарнама мақсаты, бюджет, өнімді ілгерілету және нәтижені бақылау."],
  ["module-sales","Сатылым аналитикасы және пайда есебі","Түсім, өзіндік құн, комиссия, жарнама шығыны және таза пайда."],
  ["module-sales","Қосымша жұмыс: бренд және сертификат","Брендке өтінім, сертификаттау қажеттілігін анықтау және құжат дайындау."],
  ["module-sales","Дүкенді дамыту және қорытынды жоспар","Нәтижені талдау, жиі қателер, келесі айға даму жоспары."],
] as const;
const quizSeeds = [
  ["ИП ашу",[
    ["ИП тіркеу кезінде не таңдалады?","Қызмет түрі мен салық режимі","Кездейсоқ дүкен атауы",0],
    ["Кәсіпкер құжаттарын қайда сақтағаны дұрыс?","Қауіпсіз, қолжетімді жерде","Барлығына ашық чатта",0],
    ["Салық міндеттемесін қалай бақылаған дұрыс?","Мерзім күнтізбесімен","Есте сақтауға ғана сүйеніп",0],
    ["ЭЦҚ кілтін кімге беруге болады?","Ешкімге бермеу керек","Кез келген танысқа",0],
    ["ИП қызметін бастамас бұрын нені тексеру керек?","Қызмет түрі мен заңды талаптарды","Тек логотип түсін",0],
  ]],
  ["Kaspi Pay",[
    ["Kaspi Pay арқылы клиенттен төлемді қалай қабылдауға болады?","QR арқылы","Тек қолма-қол",0],
    ["Төлем түскенін қалай растау керек?","Қосымшадағы төлем мәртебесін тексеру","Клиенттің ауызша сөзіне сену",0],
    ["Кассирге не беру керек?","Өзіне қажет рөл мен шектеулі рұқсат","Әкімшінің барлық дерегін",0],
    ["Қате төлем болса не істеу керек?","Төлем мәліметін тексеріп, қолдау нұсқауын орындау","Тексермей қайта ақша аудару",0],
    ["Күндік түсімді қалай салыстырады?","Төлем тарихы мен есепті салыстыру","Тек тапсырыс санын санау",0],
  ]],
  ["Kaspi Магазин ашу",[
    ["Дүкен ашқанда бірінші не толтырылады?","Сатушы профилі мен қажетті деректер","Клиенттердің жеке деректері",0],
    ["Дүкен баптауларында не маңызды?","Дұрыс байланыс және сатушы ақпараты","Кездейсоқ жалған мәлімет",0],
    ["Санатты қалай таңдау керек?","Тауарға сәйкес санатты","Ең көп қаралымы бар кез келгенін",0],
    ["Тауар жариялар алдында не тексеріледі?","Карточка деректері мен талаптарға сәйкестік","Тек эмодзи саны",0],
    ["Дүкен жұмысын қалай жүйелеуге болады?","Тапсырыс пен қалдықты тұрақты бақылау","Ештеңе жазбай есте сақтау",0],
  ]],
  ["Тауар карточкасы",[
    ["Тауар атауы қандай болуы керек?","Нақты әрі түсінікті","Тек бас әріппен жазылған",0],
    ["Сипаттамада не болуы тиіс?","Тауардың маңызды қасиеттері","Қатысы жоқ жарнама мәтіні",0],
    ["Фото қандай болғаны дұрыс?","Тауарды анық көрсететін сапалы фото","Бұлыңғыр, басқа тауардың фотосы",0],
    ["Сипаттамаларды неге дәл толтыру керек?","Іздеу мен сатып алушыға түсінікті болу үшін","Тек форманы толтыру үшін",0],
    ["Тауар ақпараты өзгерсе не істеу керек?","Карточканы уақытында жаңарту","Ескі ақпаратты қалдыру",0],
  ]],
  ["Баға және қалдық",[
    ["Баға есептегенде нені ескеру керек?","Өзіндік құн, комиссия және шығындар","Тек бәсекелестің бағасын",0],
    ["Маржа нені көрсетеді?","Сатудан қалатын үлесті","Қоймадағы тауар санын",0],
    ["Қалдықты неге бақылау қажет?","Артық сатылым мен бас тартуды азайту үшін","Фото сапасын көтеру үшін",0],
    ["Бағаны өзгерткенде не тексеріледі?","Пайда мен нарықтағы жағдай","Тек атаудың ұзындығы",0],
    ["Қойма есебін қалай жүргізген дұрыс?","Жүйелі түрде жаңартып","Айына бір рет шамалап",0],
  ]],
  ["Тапсырыс және жеткізу",[
    ["Жаңа тапсырысты алған соң не істеу керек?","Тапсырыс деректерін тексеріп, өңдеу","Елемей қою",0],
    ["Қаптама қандай болуы керек?","Тауарды зақымданудан қорғайтын","Тек әдемі, бірақ әлсіз",0],
    ["Жеткізуге берер алдында не тексеріледі?","Тауар, саны және тапсырыс деректері","Тек қаптаманың түсі",0],
    ["Тапсырыс кешіксе не істеу керек?","Мәртебені тексеріп, клиентке дұрыс ақпарат беру","Жауап бермеу",0],
    ["Қайтарым сұрауы болса?","Платформа ережесін сақтап өңдеу","Өз бетінше ережені бұзу",0],
  ]],
  ["Клиентпен жұмыс",[
    ["Клиент сұрағына қалай жауап берген дұрыс?","Сыпайы, нақты және уақытында","Дөрекі әрі қысқа",0],
    ["Тауар туралы ақпарат қандай болуы керек?","Шынайы және толық","Артық уәде беретін",0],
    ["Теріс пікір алсаңыз?","Себебін анықтап, шешім ұсыну","Пікір қалдырған адаммен ұрысу",0],
    ["Клиент деректерін қалай сақтау керек?","Құпиялылықты сақтап","Жария чатқа жіберіп",0],
    ["Сервис сапасын не жақсартады?","Тұрақты байланыс пен нақты ақпарат","Клиентті күттіру",0],
  ]],
  ["Жарнама",[
    ["Жарнаманы бастамас бұрын не анықталады?","Мақсатты аудитория мен бюджет","Тек түс гаммасы",0],
    ["Жарнама нәтижесін немен өлшейді?","Көрсеткіштер мен сатылым арқылы","Лайк санымен ғана",0],
    ["Бюджетті қалай жұмсаған дұрыс?","Шағын сынақтан бастап нәтижеге қарай","Бірден түгел жұмсау",0],
    ["Қай тауарды ілгерілету керек?","Сұранысы мен экономикасы есептелген тауарды","Кездейсоқ тауарды",0],
    ["Жарнама тиімсіз болса?","Деректерді талдап, өзгеріс енгізу","Бақылаусыз жалғастыру",0],
  ]],
  ["Сатылым және аналитика",[
    ["Таза пайданы есептегенде не шегеріледі?","Өзіндік құн мен барлық шығын","Тек жеткізу уақыты",0],
    ["Түсім мен пайда бірдей ме?","Жоқ, пайда шығындардан кейін есептеледі","Иә, әрқашан бірдей",0],
    ["Сатылым есебін қаншалықты жиі қарау керек?","Тұрақты түрде","Ешқашан",0],
    ["Қай көрсеткіш ассортиментті таңдауға көмектеседі?","Сұраныс, маржа және сатылым динамикасы","Тауар түсінің атауы",0],
    ["Шығындарды неге жазып отыру керек?","Нақты қаржылық нәтиже үшін","Тек архив толтыру үшін",0],
  ]],
  ["Бренд және сертификат",[
    ["Брендке өтінім берерде не тексеріледі?","Атаудың бірегейлігі мен құжат талаптары","Тек логотип өлшемі",0],
    ["Сертификат қажет пе екенін қалай анықтайды?","Тауар санаты мен қолданыстағы талаптарды тексеру","Барлық тауарға бірдей деп болжау",0],
    ["Құжаттар қандай болуы керек?","Өзекті және шынайы","Өзгертілген немесе жалған",0],
    ["Бренд атауын қолданғанда не маңызды?","Құқық иесінің рұқсаты мен заңды талаптар","Басқа брендті рұқсатсыз көшіру",0],
    ["Кәсіпті дамыту жоспары неге сүйенеді?","Сатылым деректері мен мақсаттарға","Тек кездейсоқ шешімге",0],
  ]],
] as const;

export function createDefaultState(): AcademyState {
  const lessons: Lesson[] = lessonSeeds.map(([moduleId, title, description], index) => ({
    id: `course-lesson-${index + 1}`, moduleId, title, description, category: courseModules.find((m) => m.id === moduleId)?.title ?? "Курс",
    duration: 30, cover: "", videoUrl: "", content: `## ${title}\n\n${description}\n\nБұл сабақта тақырыптың негізгі қадамдарын қарастырыңыз. Маңызды ақпаратты жазып алып, практикада қолданып көріңіз.\n\n### Практикалық тапсырма\n1. Сабақтағы қадамдарды қайталаңыз.\n2. Өз дүкеніңізге қатысты мәліметтерді тексеріңіз.\n3. Түсінбеген сұрақтарды куратормен талқылаңыз.`,
    resources: [], published: true,
  }));
  const quizzes: Quiz[] = quizSeeds.map(([title, questions], index) => ({
    id: `course-quiz-${index + 1}`, title: `Практика: ${title}`, description: "5 сұрақ · 2 жауап нұсқасы", published: true,
    questions: questions.map(([text, correctText, wrongText, correct], qIndex) => ({
      id: `course-quiz-${index + 1}-q-${qIndex + 1}`, text, options: [correctText, wrongText], correct, explanation: `Дұрыс жауап: ${correctText}. Сабақ материалын қайта қарап, осы қағиданы тәжірибеде қолданыңыз.`,
    })),
  }));
  return {
    modules: courseModules, lessons, materials: [], quizzes,
    announcements: [{ id: "welcome-announcement", title: "Курсқа қош келдіңіз!", body: "Оқу материалдарын ретімен өтіп, әр бөлімнің соңындағы практиканы орындаңыз.", date: new Date().toISOString(), published: true }],
    progress: { lessons: {}, quizzes: {} }, activity: [],
    settings: { courseTitle: "Каспий Академия", instructor: "", accent: "burgundy" },
  };
}
const KEY = "kaspi-academy-banu:v2";
let state: AcademyState | null = null;
let serverState: AcademyState | null = null;
const listeners = new Set<() => void>();

function load(): AcademyState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    const previousRaw = raw ?? localStorage.getItem("kaspi-academy-banu:v1");
    const defaults = createDefaultState();
    if (previousRaw) {
      const previous = JSON.parse(previousRaw) as AcademyState;
      const isOnlyDemo = previous.lessons?.length === 1 && previous.lessons[0]?.id === "sample-lesson";
      state = isOnlyDemo ? { ...defaults, progress: previous.progress ?? defaults.progress, activity: previous.activity ?? [] } : { ...defaults, ...previous };
    } else state = defaults;
    if (/banu|бану/i.test(state.settings.courseTitle) || /banu|бану/i.test(state.settings.instructor)) state = { ...state, settings: { ...state.settings, courseTitle: "Каспий Академия", instructor: "" } };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage may be unavailable */ }
  } catch { state = createDefaultState(); }
  return state;
}

export function setState(updater: (s: AcademyState) => AcademyState): boolean {
  const next = updater(load());
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return false; }
  state = next;
  listeners.forEach((l) => l());
  return true;
}

/** Resets only this browser's progress and settings; shared cloud content is never replaced by samples. */
export function resetState() {
  return setState((s) => ({ ...createDefaultState(), modules: s.modules, lessons: s.lessons, materials: s.materials, quizzes: s.quizzes, announcements: s.announcements }));
}

/** Cloud is authoritative; a full browser cache must not undo a successful cloud save. */
export function applyCloudContent(content: Pick<AcademyState, "modules" | "lessons" | "materials" | "quizzes" | "announcements">) {
  const next = { ...load(), ...content };
  let cached = true;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { cached = false; }
  state = next;
  listeners.forEach((l) => l());
  return cached;
}

export function getAcademyState() { return load(); }

export function useAcademy(): AcademyState {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    load,
    () => (serverState ??= createDefaultState()),
  );
}

export function logActivity(s: AcademyState, text: string): AcademyState {
  return { ...s, activity: [{ id: uid(), text, date: new Date().toISOString() }, ...s.activity].slice(0, 50) };
}

export function setLessonStatus(id: string, status: LessonStatus, title: string) {
  setState((s) => {
    if (s.progress.lessons[id] === status) return s;
    const n = { ...s, progress: { ...s.progress, lessons: { ...s.progress.lessons, [id]: status } } };
    return status === "done" ? logActivity(n, `«${title}» сабағы аяқталды`) : status === "in_progress" ? logActivity(n, `«${title}» сабағы басталды`) : n;
  });
}

export function move<T>(arr: T[], index: number, dir: -1 | 1): T[] {
  const j = index + dir;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[index], copy[j]] = [copy[j] as T, copy[index] as T];
  return copy;
}

export function visibleModules(s: AcademyState) { return s.modules.filter((m) => m.published !== false); }

export function visibleLessons(s: AcademyState) {
  return s.lessons.filter((l) => l.published && (l.moduleId === null || s.modules.some((m) => m.id === l.moduleId && m.published !== false)));
}

export function courseProgress(s: AcademyState) {
  const published = visibleLessons(s);
  const done = published.filter((l) => s.progress.lessons[l.id] === "done").length;
  return { total: published.length, done, percent: published.length ? Math.round((done / published.length) * 100) : 0 };
}

export function scoreQuiz(quiz: Quiz, answers: Record<string, number>) {
  return quiz.questions.filter((q) => answers[q.id] === q.correct).length;
}

export const statusLabel: Record<LessonStatus, string> = { not_started: "Басталмады", in_progress: "Оқуда", done: "Аяқталды" };

export function formatDate(iso: string) {
  const d = new Date(iso);
  if (d.getTime() === 0) return "Үлгі";
  return d.toLocaleDateString("kk-KZ", { day: "numeric", month: "long", year: "numeric" });
}

export function toEmbedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}
