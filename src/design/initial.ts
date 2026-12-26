import type { Localized } from "@/i18n/config";
import type { Box, Card, Design, Section } from "./types";

/**
 * The pages the site starts with. From the first time the constructor publishes, they are read from the
 * storage (design.json) and this file is no longer used.
 */

const l = (uz: string, ru: string, en: string): Localized<string> => ({ uz, ru, en });
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

const start = l("Loyihani boshlash", "Обсудить проект", "Start a project");
const problem = l("Muammo", "Проблема", "Problem");
const value = l("Foyda", "Польза", "Value");

const service = (id: string, project: string, title: Localized<string>, text: Localized<string>, trouble: Localized<string>, gain: Localized<string>): Card => ({
  id,
  project,
  title,
  text,
  more: [
    { name: problem, text: trouble },
    { name: value, text: gain },
  ],
});

const hero: Section = {
  id: "top",
  ground: "scene",
  picture: { wide: "/scene/hall-wide.webp", phone: "/scene/hall-phone.webp" },
  screen: true,
  top: 0,
  bottom: 0,
  items: [
    { id: "hero-mark", kind: "mark", look: "glass", at: box(15, 15, 8, 42), noPhone: true },
    { id: "hero-title", kind: "text", tag: "h1", size: 7, tone: "main", align: "left", bold: true, at: box(1, 24, 14, 15), phone: box(1, 15, 8, 12), text: l("Puxta qurilgan\ndasturlar", "Софт с прочным\nкаркасом", "Software with\ngood bones") },
    { id: "hero-text", kind: "text", tag: "p", size: 3, tone: "quiet", align: "left", at: box(1, 41, 11, 4), phone: box(1, 29, 8, 6), text: l("Veb-platforma, mobil ilova va biznes tizimlari", "Веб-платформы, мобильные приложения и системы для бизнеса", "Web platforms, mobile apps and business systems") },
    { id: "hero-start", kind: "button", look: "fill", icon: "out", large: true, at: box(1, 48, 5, 5), phone: box(1, 38, 5, 6), text: start, href: "#contact" },
    { id: "hero-work", kind: "button", look: "line", icon: "none", large: true, at: box(6, 48, 4, 5), phone: box(6, 38, 3, 6), text: l("Loyihalar", "Проекты", "Our work"), href: "#work" },
    { id: "hero-reel", kind: "badge", reel: true, at: box(11, 59, 3, 13), phone: box(3, 82, 4, 19), text: l("Namoyish", "Шоурил", "Showreel") },
  ],
};

const about: Section = {
  id: "about",
  menu: l("Biz haqimizda", "О нас", "About"),
  ground: "base",
  top: 3,
  bottom: 3,
  items: [
    { id: "about-hall", kind: "image", src: "/scene/hall-tall.webp", shape: "soft", alt: l("Girih panjaradan tushayotgan nur", "Свет сквозь решётку гирих", "Light through a girih lattice"), at: box(1, 1, 6, 37), phone: box(1, 23, 4, 30) },
    { id: "about-person", kind: "image", src: "/team/xasanboy-qodirov.webp", shape: "soft", grey: true, alt: l("Xasanboy Qodirov", "Xasanboy Qodirov", "Xasanboy Qodirov"), at: box(7, 8, 6, 40), phone: box(5, 28, 4, 30) },
    { id: "about-badge", kind: "badge", at: box(11, 2, 3, 13), phone: box(6, 21, 3, 16), text: l("Avval poydevor", "Сначала фундамент", "Foundation first") },
    { id: "about-total", kind: "total", of: "projects", at: box(1, 41, 6, 7), phone: box(1, 55, 4, 7) },
    { id: "about-label", kind: "text", tag: "p", size: 2, tone: "accent", align: "left", bold: true, caps: true, at: box(15, 9, 10, 2), phone: box(1, 1, 8, 3), text: l("Biz haqimizda", "О нас", "About us") },
    { id: "about-title", kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: box(15, 12, 10, 11), phone: box(1, 4, 8, 6), text: l("Meʼmor kabi quramiz", "Строим как архитекторы", "We build like architects") },
    { id: "about-text", kind: "text", tag: "p", size: 3, tone: "quiet", align: "left", at: box(15, 25, 9, 9), phone: box(1, 11, 8, 8), text: l("Avval poydevor, keyin koʻrinish. Loyihangizni kim rejalashtirsa, oʻsha quradi.", "Сначала фундамент, потом фасад. Кто проектирует ваш продукт, тот его и строит.", "Foundation first, facade second. The people who plan your product also build it.") },
    { id: "about-start", kind: "button", look: "fill", icon: "out", at: box(15, 36, 5, 5), phone: box(1, 64, 8, 6), text: start, href: "#contact" },
    {
      id: "about-values",
      kind: "cards",
      columns: 4,
      look: "line",
      at: box(1, 55, 24, 7),
      phone: box(1, 74, 8, 12),
      cards: [
        { id: "structure", title: l("Avval tuzilma", "Сначала структура", "Structure first"), text: l("Rol, maʼlumot va jarayon rangdan oldin hal boʻladi.", "Роли, данные и процессы определяем раньше, чем цвета.", "Roles, data and flows are settled before colours.") },
        { id: "devices", title: l("Haqiqiy qurilmada", "На реальных устройствах", "On real devices"), text: l("Eski doska, Telegram va sekin internetda sinaymiz.", "Проверяем на старой доске, в Telegram и на слабом интернете.", "We test on old boards, in Telegram and on slow internet.") },
        { id: "privacy", title: l("Maxfiylik tizim ichida", "Приватность внутри системы", "Privacy built in"), text: l("Admin bemor tashxisini koʻra olmaydi.", "Администратор не увидит диагноз пациента.", "An admin cannot see a patient’s diagnosis.") },
        { id: "honest", title: l("Uydirma raqam yoʻq", "Без выдуманных цифр", "No invented numbers"), text: l("Har birini loyihaning oʻzida tekshirasiz.", "Каждую можно проверить в самом проекте.", "You can check each one in the project itself.") },
      ],
    },
  ],
};

const work: Section = {
  id: "work",
  menu: l("Portfolio", "Портфолио", "Portfolio"),
  ground: "deep",
  top: 3,
  bottom: 3,
  items: [
    { id: "work-title", kind: "text", tag: "h2", size: 7, tone: "main", align: "left", bold: true, caps: true, at: box(1, 1, 16, 8), text: l("Portfolio", "Портфолио", "Portfolio") },
    { id: "work-list", kind: "projects", columns: 4, sizes: {}, at: box(1, 12, 24, 54) },
    { id: "work-all", kind: "button", look: "fill", icon: "out", at: box(1, 69, 5, 5), text: l("Barcha loyihalar", "Все проекты", "All projects"), href: "/work" },
  ],
};

const services: Section = {
  id: "services",
  menu: l("Xizmatlar", "Услуги", "Services"),
  ground: "base",
  top: 3,
  bottom: 3,
  items: [
    { id: "services-title", kind: "text", tag: "h2", size: 7, tone: "main", align: "left", bold: true, caps: true, at: box(1, 1, 16, 8), text: l("Xizmatlar", "Услуги", "Services") },
    {
      id: "services-list",
      kind: "cards",
      columns: 2,
      look: "fill",
      at: box(1, 12, 24, 24),
      cards: [
        service("web", "smeta", l("Veb-dasturlash", "Веб-разработка", "Web Development"), l("Platforma, shaxsiy kabinet, admin panel, kompaniya sayti", "Платформы, личные кабинеты, панели, сайты компаний", "Platforms, customer accounts, dashboards, company sites"), l("Ish Excel va chatlarda yoʻqolib ketadi", "Работа теряется в таблицах и чатах", "Work gets lost in spreadsheets and chats"), l("Hamma maʼlumot bitta joyda", "Все данные в одном месте", "All your data in one place")),
        service("mobile", "dr-nazirjonov", l("Mobil ilovalar", "Мобильные приложения", "Mobile App Development"), l("Android ilovalar va Telegram Mini App", "Android-приложения и Telegram Mini App", "Android apps and Telegram Mini Apps"), l("Har platformaga alohida ilova qimmat", "Отдельное приложение под каждую платформу дорого", "A separate app for each platform costs too much"), l("Bitta kod, uchta platforma", "Один код, три платформы", "One codebase, three platforms")),
        service("design", "time-management", l("UI/UX dizayn", "UI/UX-дизайн", "UI/UX Design"), l("Foydalanuvchi yoʻli, interfeys, dizayn tizimi", "Сценарии, интерфейсы, дизайн-системы", "User flows, interfaces, design systems"), l("Odamlar yarim yoʻlda adashadi", "Люди теряются на полпути", "People get lost halfway"), l("Savol va xato kamayadi", "Меньше вопросов и ошибок", "Fewer questions, fewer mistakes")),
        service("backend", "headway-classroom", l("Backend dasturlash", "Backend-разработка", "Backend Engineering"), l("API, baza, jonli chat, video, ruxsatlar", "API, базы данных, чаты, видео, права доступа", "APIs, databases, live chat, video, permissions"), l("Toʻlov yoki ruxsatdagi bitta xato qimmatga tushadi", "Одна ошибка в оплате или доступе стоит дорого", "One wrong payment or permission is expensive"), l("Maʼlumot ishonchli va himoyada", "Данные надёжны и защищены", "Data that is reliable and protected")),
        service("business", "myschool", l("SaaS va biznes tizimlari", "SaaS и бизнес-системы", "SaaS & Business Systems"), l("CRM, buyurtma, hisobot, xodim rollari", "CRM, заказы, отчёты, роли сотрудников", "CRM, orders, reports, staff roles"), l("Hisobot qoʻlda yigʻiladi", "Отчёты собирают вручную", "Reports are put together by hand"), l("Raqamlar doim koʻz oldida", "Цифры всегда перед глазами", "The numbers are always in view")),
        service("automation", "korea-cosmetics", l("Avtomatlashtirish va botlar", "Автоматизация и боты", "Automation & Telegram Bots"), l("Buyurtma oladigan va xabar beradigan Telegram botlar", "Telegram-боты для заказов и уведомлений", "Telegram bots that take orders and send alerts"), l("Soʻrovlar chatda koʻzdan qochadi", "Заявки теряются в чатах", "Requests get missed in chats"), l("Har bir soʻrov egasiga yetadi", "Каждая заявка доходит до адресата", "Every request reaches the right person")),
      ],
    },
  ],
};

const process: Section = {
  id: "process",
  ground: "deep",
  top: 3,
  bottom: 3,
  items: [
    { id: "process-title", kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: box(1, 1, 16, 6), text: l("Qanday ishlaymiz", "Как мы работаем", "How we work") },
    {
      id: "process-steps",
      kind: "cards",
      columns: 4,
      look: "fill",
      numbers: true,
      at: box(1, 10, 24, 14),
      cards: [
        { id: "discovery", title: l("Oʻrganish", "Изучение", "Discovery"), text: l("Nima va kim uchun kerakligini aniqlaymiz. Siz yozma ish koʻlami, vaqt va narx bahosini olasiz.", "Выясняем, что нужно и для кого. Вы получаете описание работ, сроки и цену.", "We find out what you need and for whom. You get a written scope, time and cost.") },
        { id: "design-step", title: l("Strategiya va dizayn", "Стратегия и дизайн", "Strategy & Design"), text: l("Arxitektura, reja va barcha ekranlar. Siz bosib koʻriladigan prototip olasiz.", "Архитектура, план и все экраны. Вы получаете кликабельный прототип.", "Architecture, a plan and every screen. You get a clickable prototype.") },
        { id: "development", title: l("Dasturlash", "Разработка", "Development"), text: l("Qismlab quramiz va sinaymiz. Siz har bosqichda ishlaydigan demo koʻrasiz.", "Строим по частям и тестируем. Вы видите рабочее демо на каждом этапе.", "Built and tested in parts. You see a working demo at every milestone.") },
        { id: "launch", title: l("Ishga tushirish va yordam", "Запуск и поддержка", "Launch & Support"), text: l("Serverga joylaymiz va yoningizda qolamiz. Siz tayyor mahsulot va qoʻllanma olasiz.", "Выпускаем и остаёмся на связи. Вы получаете продукт и инструкции.", "We release it and stay close. You get a live product and guides.") },
      ],
    },
  ],
};

const facts: Section = {
  id: "facts",
  ground: "base",
  top: 3,
  bottom: 3,
  items: [
    { id: "facts-title", kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: box(1, 1, 11, 6), text: l("Raqamlarda", "В цифрах", "In numbers") },
    { id: "facts-industries", kind: "total", of: "industries", at: box(16, 1, 4, 6) },
    { id: "facts-technologies", kind: "total", of: "technologies", at: box(20, 1, 5, 6) },
    { id: "facts-list", kind: "facts", columns: 4, look: "fill", at: box(1, 10, 24, 12) },
  ],
};

const partners: Section = {
  id: "partners",
  ground: "deep",
  top: 3,
  bottom: 3,
  items: [
    { id: "partners-label", kind: "text", tag: "p", size: 2, tone: "accent", align: "left", bold: true, caps: true, at: box(1, 1, 12, 2), text: l("Hamkorlar", "Партнёры", "Partners") },
    { id: "partners-title", kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: box(1, 4, 20, 6), text: l("Bizga ishonadigan kompaniyalar", "Компании, которые нам доверяют", "Companies that trust us") },
    {
      id: "partners-list",
      kind: "partners",
      columns: 3,
      look: "fill",
      at: box(1, 13, 24, 9),
      partners: [
        { id: "dr-nazirjonov", name: "Dr Nazirjonov", logo: "/partners/dr-nazirjonov.webp", color: "/partners/dr-nazirjonov-rangli.webp" },
        { id: "korea-cosmetics", name: "Korea Cosmetics", logo: "/partners/korea-cosmetics.webp", color: "/partners/korea-cosmetics-rangli.webp" },
        { id: "myschool", name: "MySchool", logo: "/partners/myschool.webp", color: "/partners/myschool-rangli.webp" },
      ],
    },
  ],
};

const team: Section = {
  id: "team",
  menu: l("Jamoa", "Команда", "Team"),
  ground: "base",
  top: 3,
  bottom: 3,
  items: [
    { id: "team-title", kind: "text", tag: "h2", size: 7, tone: "main", align: "left", bold: true, caps: true, at: box(1, 1, 9, 8), text: l("Jamoa", "Команда", "Team") },
    { id: "team-text", kind: "text", tag: "p", size: 3, tone: "quiet", align: "left", at: box(1, 11, 7, 9), text: l("Sizga shu odamlar javob beradi va loyihani ham oʻzlari yozadi.", "Вам отвечают эти люди, и они же пишут код.", "These people answer you and write the code themselves.") },
    { id: "team-list", kind: "team", columns: 2, shape: "soft", at: box(10, 1, 15, 56) },
  ],
};

const words: Section = {
  id: "words",
  ground: "deep",
  top: 3,
  bottom: 3,
  items: [
    { id: "words-title", kind: "text", tag: "h2", size: 6, tone: "main", align: "left", bold: true, at: box(1, 1, 16, 6), text: l("Mijozlar fikri", "Отзывы клиентов", "What clients say") },
    { id: "words-list", kind: "words", columns: 2, look: "fill", at: box(1, 10, 24, 10) },
  ],
};

const contact: Section = {
  id: "contact",
  menu: l("Aloqa", "Контакты", "Contact"),
  ground: "panel",
  top: 3,
  bottom: 3,
  items: [
    { id: "contact-title", kind: "text", tag: "h2", size: 7, tone: "main", align: "left", bold: true, at: box(1, 1, 15, 8), text: l("Loyihangiz bormi?", "Есть проект?", "Have a project in mind?") },
    { id: "contact-text", kind: "text", tag: "p", size: 3, tone: "quiet", align: "left", at: box(1, 10, 13, 4), text: l("Raqamingizni qoldiring, dasturchining oʻzi bogʻlanadi.", "Оставьте номер, с вами свяжется сам разработчик.", "Leave your number and an engineer will get in touch.") },
    { id: "contact-links", kind: "links", align: "right", at: box(16, 3, 9, 9) },
    { id: "contact-form", kind: "form", look: "bar", at: box(1, 18, 24, 10) },
  ],
};

/** The form stands on both pages. Each page has its own copy, so they can be changed one by one. */
const again = (s: Section): Section => ({ ...s, items: s.items.map((i) => ({ ...i, id: `w-${i.id}` })) });

export const design: Design = {
  theme: "dark",
  corner: "soft",
  pages: {
    home: [hero, about, work, services, process, facts, partners, team, words, contact],
    work: [
      {
        id: "projects",
        ground: "base",
        top: 2,
        bottom: 3,
        items: [
          { id: "projects-title", kind: "text", tag: "h1", size: 7, tone: "main", align: "left", bold: true, caps: true, at: box(1, 1, 16, 8), text: l("Portfolio", "Портфолио", "Portfolio") },
          { id: "projects-list", kind: "projects", columns: 4, filter: true, sizes: {}, at: box(1, 11, 24, 56) },
        ],
      },
      again(contact),
    ],
  },
};
