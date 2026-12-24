import { defineProject } from "./types";

export const mySchool = defineProject({
  slug: "myschool",
  name: "MySchool",
  reel: true,
  fact: true,
  filters: ["web", "saas"],
  platforms: ["Web", "SaaS"],
  tech: ["React", "TypeScript", "TanStack Query", "REST API"],
  year: "2026",
  status: "development",
  industry: "education",
  links: { code: "https://github.com/QodirovDeveloper/myschool" },
  ground: "fog",
  pictures: [
    { file: "unit", device: "desktop", cover: true },
    { file: "units", device: "desktop", page: true },
    { file: "phone-unit", device: "phone", page: true },
    { file: "phone-units", device: "phone", cover: true, page: true },
    { file: "reader", device: "desktop", page: true },
    { file: "teachers", device: "desktop", page: true },
  ],
  stack: [
    { layer: "interface", items: ["React", "TypeScript", "React Router", "TanStack Query", "CSS"] },
    { layer: "delivery", items: ["Vite", "REST API"] },
  ],
  text: {
    uz: {
      category: "Oʻqituvchilar uchun dars platformasi",
      summary: "Kitob, audio, video va javoblar bitta elektron doskada.",
      client: "MySchool oʻquv markazi",
      problem: {
        title: "Doska eski, dars yangi.",
        points: ["Eski brauzer, sekin protsessor", "Kitob, audio va video tarqoq", "Kimga nima ochiqligi nomaʼlum"],
      },
      solution: {
        title: "Butun dars bitta sahifada.",
        steps: [
          { title: "Hammasi mashq yonida", text: "Bir bosishda audio yangraydi yoki javob chiqadi." },
          { title: "Avval doska uchun", text: "Katta tugmalar va yengil yuklanish." },
          { title: "Ruxsat rolga qarab", text: "Bosh admin, admin va oʻqituvchi." },
        ],
      },
      did: ["Doska va telefon uchun interfeys", "Veb-ilova", "API, baza va hosting", "Akkaunt va rollar"],
      screens: {
        unit: "Dars: mashq, javob, video va audio",
        "phone-units": "Darslar telefonda",
        units: "Kitob ichidagi darslar",
        "phone-unit": "Oʻsha dars telefonda",
        reader: "Kitob oynasi (namuna sahifa)",
        teachers: "Oʻqituvchilar roʻyxati (demo ismlar)",
      },
      results: [
        { value: "87", text: "Chrome versiyasidan boshlab ishlaydi" },
        { value: "150 KB", text: "birinchi yuklanish chegarasi" },
        { value: "3", text: "rol, har birining huquqi oʻzida" },
      ],
    },
    ru: {
      category: "Платформа для уроков",
      summary: "Книга, аудио, видео и ответы на одной электронной доске.",
      client: "Учебный центр MySchool",
      problem: {
        title: "Доска старая, урок новый.",
        points: ["Старый браузер, слабый процессор", "Книги, аудио и видео в разных местах", "Неясно, кому что доступно"],
      },
      solution: {
        title: "Весь урок на одной странице.",
        steps: [
          { title: "Всё рядом с заданием", text: "Одно касание включает запись или показывает ответ." },
          { title: "Сначала для доски", text: "Крупные кнопки и лёгкая загрузка." },
          { title: "Доступ по ролям", text: "Главный админ, админ и учитель." },
        ],
      },
      did: ["Интерфейс для доски и телефона", "Веб-приложение", "API, база и хостинг", "Аккаунты и роли"],
      screens: {
        unit: "Урок: задания, ответы, видео и аудио",
        "phone-units": "Уроки на телефоне",
        units: "Уроки внутри книги",
        "phone-unit": "Тот же урок на телефоне",
        reader: "Чтение книги (пример страницы)",
        teachers: "Список учителей (демо-имена)",
      },
      results: [
        { value: "87", text: "версия Chrome, с которой всё работает" },
        { value: "150 КБ", text: "предел первой загрузки" },
        { value: "3", text: "роли, у каждой свои права" },
      ],
    },
    en: {
      category: "Classroom platform for teachers",
      summary: "Books, audio, video and answers on one electronic board.",
      client: "MySchool learning centre",
      problem: {
        title: "An old board, a new lesson.",
        points: ["Old browsers, slow processors", "Books, audio and video scattered", "No clear rules of access"],
      },
      solution: {
        title: "The whole lesson on one page.",
        steps: [
          { title: "Everything by the exercise", text: "One tap plays the track or shows the answer." },
          { title: "Made for the board first", text: "Large targets and a light first load." },
          { title: "Access by role", text: "Head admin, admin and teacher." },
        ],
      },
      did: ["Interface for boards and phones", "Web application", "API, database and hosting", "Accounts and roles"],
      screens: {
        unit: "A lesson with answers, videos and audio",
        "phone-units": "Lessons on a phone",
        units: "Lessons of a book",
        "phone-unit": "The same lesson on a phone",
        reader: "Page reader (sample page)",
        teachers: "List of teachers (demo names)",
      },
      results: [
        { value: "87", text: "is the oldest Chrome our board app runs on" },
        { value: "150 KB", text: "limit for the first load" },
        { value: "3", text: "roles, each with its own rights" },
      ],
    },
  },
});
