import { defineProject } from "./types";

export const headwayClassroom = defineProject({
  slug: "headway-classroom",
  name: "Headway Classroom",
  fact: true,
  filters: ["web", "saas"],
  platforms: ["Web", "SaaS"],
  tech: ["React", "TypeScript", "Cloudflare Workers", "D1"],
  year: "2026",
  status: "live",
  industry: "education",
  links: {},
  ground: "stone",
  pictures: [
    { file: "ranking", device: "desktop", cover: true },
    { file: "students", device: "desktop", page: true },
    { file: "phone-ranking", device: "phone", cover: true, page: true },
    { file: "phone-ranking-light", device: "phone", page: true },
    { file: "ranking-light", device: "desktop", page: true },
  ],
  stack: [
    { layer: "interface", items: ["React", "TypeScript", "Tailwind CSS"] },
    { layer: "backend", items: ["Cloudflare Workers", "D1", "SQL"] },
    { layer: "delivery", items: ["Vite", "Cloudflare"] },
  ],
  text: {
    uz: {
      category: "Reytingli oʻquv platformasi",
      summary: "Oʻquvchi mashq yechadi, ball yigʻadi va reytingda koʻtariladi.",
      client: "MySchool oʻquv markazi",
      problem: {
        title: "Javob sahifada tursa, uni topishadi.",
        points: ["Javoblar brauzerda ochiq yotadi", "Ball maʼnosini yoʻqotadi", "Oʻqituvchi haqiqiy natijani koʻrmaydi"],
      },
      solution: {
        title: "Kalit serverda qoladi.",
        steps: [
          { title: "Serverda tekshiriladi", text: "Javob faqat topilgandan keyin keladi." },
          { title: "Ball mehnatga beriladi", text: "Ikki urinishda topsa, ball oladi." },
          { title: "Bitta dars, ikki koʻrinish", text: "Oʻquvchiga boʻsh joylar, oʻqituvchiga javoblar." },
        ],
      },
      did: ["Gʻoya va interfeys", "Veb-ilova", "Server, akkaunt va baza", "Cloudflareda ishga tushirish"],
      screens: {
        ranking: "Reyting",
        "phone-ranking": "Reyting telefonda, tungi rejim",
        students: "Oʻqituvchi oynasi (demo ismlar)",
        "phone-ranking-light": "Kunduzgi rejim",
        "ranking-light": "Reyting kompyuterda",
      },
      results: [
        { value: "1 601", text: "javob serverda, oʻquvchi brauzerida emas" },
        { value: "728", text: "audio oʻz mashqi yonida" },
        { value: "5", text: "daraja, bitta reyting" },
      ],
    },
    ru: {
      category: "Учебная платформа с рейтингом",
      summary: "Ученики решают задания, набирают баллы и растут в рейтинге.",
      client: "Учебный центр MySchool",
      problem: {
        title: "Если ответ на странице, его найдут.",
        points: ["Ответы лежат прямо в браузере", "Баллы теряют смысл", "Учитель не видит реальный прогресс"],
      },
      solution: {
        title: "Ключ остаётся на сервере.",
        steps: [
          { title: "Проверка на сервере", text: "Ответ приходит, только когда он найден." },
          { title: "Баллы за старание", text: "Балл даётся за верный ответ с двух попыток." },
          { title: "Один урок, два вида", text: "Ученику пропуски, учителю ответы." },
        ],
      },
      did: ["Идея и интерфейс", "Веб-приложение", "Сервер, аккаунты и база", "Запуск на Cloudflare"],
      screens: {
        ranking: "Рейтинг",
        "phone-ranking": "Рейтинг на телефоне, тёмная тема",
        students: "Экран учителя (демо-имена)",
        "phone-ranking-light": "Светлая тема",
        "ranking-light": "Рейтинг на компьютере",
      },
      results: [
        { value: "1 601", text: "ответ на сервере, а не в браузере ученика" },
        { value: "728", text: "записей рядом со своими заданиями" },
        { value: "5", text: "уровней, один рейтинг" },
      ],
    },
    en: {
      category: "Learning platform with a ranking",
      summary: "Students solve exercises, earn points and climb the ranking.",
      client: "MySchool learning centre",
      problem: {
        title: "If the answer is on the page, it gets found.",
        points: ["Answers sit in the browser", "Points lose their meaning", "Teachers cannot see real progress"],
      },
      solution: {
        title: "The server keeps the key.",
        steps: [
          { title: "Checked on the server", text: "The answer arrives only once it is found." },
          { title: "Points for real effort", text: "Solve it within two tries to earn points." },
          { title: "One lesson, two views", text: "Gaps for students, answers for teachers." },
        ],
      },
      did: ["Concept and interface", "Web application", "Server, accounts and database", "Launch on Cloudflare"],
      screens: {
        ranking: "Ranking",
        "phone-ranking": "Ranking on a phone, dark theme",
        students: "Teacher’s view (demo names)",
        "phone-ranking-light": "Light theme",
        "ranking-light": "Ranking on a computer",
      },
      results: [
        { value: "1,601", text: "answers on the server, out of students’ reach" },
        { value: "728", text: "recordings next to their exercises" },
        { value: "5", text: "levels, one ranking" },
      ],
    },
  },
});
