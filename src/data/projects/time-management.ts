import { defineProject } from "./types";

export const timeManagement = defineProject({
  slug: "time-management",
  name: "Time Management",
  filters: ["web"],
  platforms: ["Web"],
  tech: ["React", "TypeScript", "Zustand", "Web Audio"],
  year: "2026",
  status: "live",
  industry: "productivity",
  links: { live: "https://time.xasanboydev.uz", code: "https://github.com/QodirovDeveloper/time-management" },
  ground: "green",
  pictures: [
    { file: "phone-light", device: "phone", cover: true },
    { file: "planner", device: "desktop", page: true },
    { file: "phone-tasks", device: "phone", page: true },
    { file: "phone-dark", device: "phone", cover: true, page: true },
  ],
  stack: [
    { layer: "interface", items: ["React", "TypeScript", "Tailwind CSS", "Zustand", "Web Audio"] },
    { layer: "quality", items: ["Vitest", "Vite"] },
  ],
  text: {
    uz: {
      category: "Kun rejalashtiruvchi",
      summary: "Eng muhim ish birinchi turadi, har biriga taymer.",
      client: "Oʻz mahsulotimiz",
      problem: {
        title: "Vazifalar roʻyxati hali reja emas.",
        points: ["Qaysi ish birinchi?", "Qancha vaqt ketadi?", "Qachon dam olish kerak?"],
      },
      solution: {
        title: "Bitta tartib, bitta tugma.",
        steps: [
          { title: "Muhimi birinchi", text: "Boshlanish vaqti oʻzi hisoblanadi." },
          { title: "Kun oʻzi yuradi", text: "Ish, tanaffus, keyingi ish." },
          { title: "Bir bosishda tayyor", text: "Oʻqish, ish va uy uchun shablonlar." },
        ],
      },
      did: ["Gʻoya va interfeys", "Uch tilli veb-ilova", "Kunduzgi va tungi rejim", "Avtomatik testlar"],
      screens: {
        "phone-light": "Ishlab turgan taymer",
        "phone-dark": "Tungi rejim",
        planner: "Kompyuterda",
        "phone-tasks": "Vaqtlar oʻzi hisoblanadi",
      },
      results: [
        { value: "0", text: "akkaunt: hammasi qurilmaning oʻzida qoladi" },
        { value: "3", text: "til bir bosishda almashadi" },
        { value: "4", text: "tayyor shablon" },
      ],
    },
    ru: {
      category: "Планировщик дня",
      summary: "Сначала самое важное, у каждой задачи свой таймер.",
      client: "Наш собственный продукт",
      problem: {
        title: "Список задач ещё не план.",
        points: ["Что делать первым?", "Сколько времени уйдёт?", "Когда отдохнуть?"],
      },
      solution: {
        title: "Один порядок, одна кнопка.",
        steps: [
          { title: "Сначала важное", text: "Время начала считается само." },
          { title: "День идёт сам", text: "Задача, перерыв, следующая задача." },
          { title: "Готово в одно касание", text: "Шаблоны для учёбы, работы и дома." },
        ],
      },
      did: ["Идея и интерфейс", "Веб-приложение на трёх языках", "Светлая и тёмная тема", "Автотесты"],
      screens: {
        "phone-light": "Работающий таймер",
        "phone-dark": "Тёмная тема",
        planner: "На компьютере",
        "phone-tasks": "Время считается само",
      },
      results: [
        { value: "0", text: "аккаунтов, всё остаётся на устройстве" },
        { value: "3", text: "языка переключаются в одно касание" },
        { value: "4", text: "готовых шаблона" },
      ],
    },
    en: {
      category: "Day planner",
      summary: "The most important task first, a timer for each.",
      client: "Our own product",
      problem: {
        title: "A task list is not a plan yet.",
        points: ["What comes first?", "How long will it take?", "When to rest?"],
      },
      solution: {
        title: "One order, one button.",
        steps: [
          { title: "Importance decides", text: "Start times are calculated for you." },
          { title: "The day runs itself", text: "Task, break, next task." },
          { title: "Ready in one tap", text: "Templates for study, work and home." },
        ],
      },
      did: ["Idea and interface", "Web app in three languages", "Light and dark themes", "Automated tests"],
      screens: {
        "phone-light": "A running timer",
        "phone-dark": "Dark theme",
        planner: "On a computer",
        "phone-tasks": "Times calculated for you",
      },
      results: [
        { value: "0", text: "accounts needed, all data stays on the device" },
        { value: "3", text: "languages, one tap apart" },
        { value: "4", text: "ready templates" },
      ],
    },
  },
});
