import type { Locale, Localized } from "@/i18n/config";

/** Services. Each one points at a project that proves it: no project, no service. */
interface ServiceText {
  name: string;
  /** What we do */
  what: string;
  /** The problem it solves */
  problem: string;
  /** What the business gains */
  value: string;
}

interface ServiceFile {
  id: string;
  /** Slug of the project that shows it, and one of its pictures */
  project: string;
  screen: string;
  text: Localized<ServiceText>;
}

const files: ServiceFile[] = [
  {
    id: "web",
    project: "smeta",
    screen: "estimate",
    text: {
      uz: { name: "Veb-dasturlash", what: "Platforma, shaxsiy kabinet, admin panel, kompaniya sayti", problem: "Ish Excel va chatlarda yoʻqolib ketadi", value: "Hamma maʼlumot bitta joyda" },
      ru: { name: "Веб-разработка", what: "Платформы, личные кабинеты, панели, сайты компаний", problem: "Работа теряется в таблицах и чатах", value: "Все данные в одном месте" },
      en: { name: "Web Development", what: "Platforms, customer accounts, dashboards, company sites", problem: "Work gets lost in spreadsheets and chats", value: "All your data in one place" },
    },
  },
  {
    id: "mobile",
    project: "dr-nazirjonov",
    screen: "phone-home",
    text: {
      uz: { name: "Mobil ilovalar", what: "Android ilovalar va Telegram Mini App", problem: "Har platformaga alohida ilova qimmat", value: "Bitta kod, uchta platforma" },
      ru: { name: "Мобильные приложения", what: "Android-приложения и Telegram Mini App", problem: "Отдельное приложение под каждую платформу дорого", value: "Один код, три платформы" },
      en: { name: "Mobile App Development", what: "Android apps and Telegram Mini Apps", problem: "A separate app for each platform costs too much", value: "One codebase, three platforms" },
    },
  },
  {
    id: "design",
    project: "time-management",
    screen: "phone-light",
    text: {
      uz: { name: "UI/UX dizayn", what: "Foydalanuvchi yoʻli, interfeys, dizayn tizimi", problem: "Odamlar yarim yoʻlda adashadi", value: "Savol va xato kamayadi" },
      ru: { name: "UI/UX-дизайн", what: "Сценарии, интерфейсы, дизайн-системы", problem: "Люди теряются на полпути", value: "Меньше вопросов и ошибок" },
      en: { name: "UI/UX Design", what: "User flows, interfaces, design systems", problem: "People get lost halfway", value: "Fewer questions, fewer mistakes" },
    },
  },
  {
    id: "backend",
    project: "headway-classroom",
    screen: "ranking",
    text: {
      uz: { name: "Backend dasturlash", what: "API, baza, jonli chat, video, ruxsatlar", problem: "Toʻlov yoki ruxsatdagi bitta xato qimmatga tushadi", value: "Maʼlumot ishonchli va himoyada" },
      ru: { name: "Backend-разработка", what: "API, базы данных, чаты, видео, права доступа", problem: "Одна ошибка в оплате или доступе стоит дорого", value: "Данные надёжны и защищены" },
      en: { name: "Backend Engineering", what: "APIs, databases, live chat, video, permissions", problem: "One wrong payment or permission is expensive", value: "Data that is reliable and protected" },
    },
  },
  {
    id: "business",
    project: "myschool",
    screen: "teachers",
    text: {
      uz: { name: "SaaS va biznes tizimlari", what: "CRM, buyurtma, hisobot, xodim rollari", problem: "Hisobot qoʻlda yigʻiladi", value: "Raqamlar doim koʻz oldida" },
      ru: { name: "SaaS и бизнес-системы", what: "CRM, заказы, отчёты, роли сотрудников", problem: "Отчёты собирают вручную", value: "Цифры всегда перед глазами" },
      en: { name: "SaaS & Business Systems", what: "CRM, orders, reports, staff roles", problem: "Reports are put together by hand", value: "The numbers are always in view" },
    },
  },
  {
    id: "automation",
    project: "korea-cosmetics",
    screen: "orders",
    text: {
      uz: { name: "Avtomatlashtirish va botlar", what: "Buyurtma oladigan va xabar beradigan Telegram botlar", problem: "Soʻrovlar chatda koʻzdan qochadi", value: "Har bir soʻrov egasiga yetadi" },
      ru: { name: "Автоматизация и боты", what: "Telegram-боты для заказов и уведомлений", problem: "Заявки теряются в чатах", value: "Каждая заявка доходит до адресата" },
      en: { name: "Automation & Telegram Bots", what: "Telegram bots that take orders and send alerts", problem: "Requests get missed in chats", value: "Every request reaches the right person" },
    },
  },
];

export type Service = Omit<ServiceFile, "text"> & ServiceText;

export const getServices = (lang: Locale): Service[] => files.map(({ text, ...s }) => ({ ...s, ...text[lang] }));

/** Options of "What do you need?" in the contact form. Their names are in src/i18n. */
export const projectTypes = ["web", "mobile", "telegram", "system", "design", "unsure"] as const;
export type ProjectType = (typeof projectTypes)[number];
