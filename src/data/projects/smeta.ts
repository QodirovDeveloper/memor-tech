import { defineProject } from "./types";

export const smeta = defineProject({
  slug: "smeta",
  name: "Smeta",
  reel: true,
  filters: ["web"],
  platforms: ["Web"],
  tech: ["React", "TypeScript", "SheetJS", "Canvas"],
  year: "2026",
  status: "delivered",
  industry: "construction",
  links: {},
  ground: "night",
  pictures: [
    { file: "estimate", device: "desktop", cover: true, page: true },
    { file: "phone-estimate", device: "phone", cover: true, page: true },
  ],
  stack: [
    { layer: "interface", items: ["React", "TypeScript", "Tailwind CSS"] },
    { layer: "documents", items: ["SheetJS", "Canvas"] },
    { layer: "delivery", items: ["Vite"] },
  ],
  text: {
    uz: {
      category: "Elektriklar uchun smeta dasturi",
      summary: "Exceldagi smeta telefonda ham ishlaydigan dasturga aylandi.",
      client: "Elektrik usta",
      problem: {
        title: "Smeta Excelda, ish esa narvonda.",
        points: ["Miqdor aytilganidek yoziladi: “47 m”", "Toʻlov soʻm va dollarda keladi", "Mijozga tushunarli hujjat kerak"],
      },
      solution: {
        title: "Ishni biladigan jadval.",
        steps: [
          { title: "Aytganingizdek yozing", text: "Sonni hisobga oladi, birligini saqlaydi." },
          { title: "Stolda jadval, obyektda kartochka", text: "Jami summa doim koʻrinib turadi." },
          { title: "Yuborishga tayyor", text: "Rasm, Excel yoki Telegram xabari." },
        ],
      },
      did: ["Interfeys", "Uch tilli veb-ilova", "Excel import va eksport", "Rasm qilib saqlash"],
      screens: {
        estimate: "Smeta (namuna)",
        "phone-estimate": "Telefonda jami summa pastda turadi",
      },
      results: [
        { value: "1:1", text: "asl Excel bilan bir xil natija" },
        { value: "3", text: "til: oʻzbek, rus va ingliz" },
        { value: "2", text: "tomonlama Excel: import va eksport" },
      ],
    },
    ru: {
      category: "Сметы для электриков",
      summary: "Смета из Excel стала инструментом, который работает и на объекте.",
      client: "Мастер-электрик",
      problem: {
        title: "Смета в Excel, а работа на стремянке.",
        points: ["Количество пишут как говорят: «47 м»", "Оплата приходит в сумах и долларах", "Клиенту нужен понятный документ"],
      },
      solution: {
        title: "Таблица, которая знает работу.",
        steps: [
          { title: "Пишите как говорите", text: "Число идёт в расчёт, единица остаётся." },
          { title: "В офисе таблица, на объекте карточки", text: "Итог всегда на виду." },
          { title: "Готово к отправке", text: "Картинка, Excel или сообщение в Telegram." },
        ],
      },
      did: ["Интерфейс", "Веб-приложение на трёх языках", "Импорт и экспорт Excel", "Сохранение картинкой"],
      screens: {
        estimate: "Смета (пример)",
        "phone-estimate": "На телефоне итог всегда внизу",
      },
      results: [
        { value: "1:1", text: "совпадает с исходным Excel" },
        { value: "3", text: "языка: узбекский, русский, английский" },
        { value: "2", text: "направления Excel: импорт и экспорт" },
      ],
    },
    en: {
      category: "Estimating tool for electricians",
      summary: "An Excel estimate turned into a tool that works on site.",
      client: "An electrical contractor",
      problem: {
        title: "The estimate was in Excel, the work on a ladder.",
        points: ["Quantities typed as spoken: “47 m”", "Payments in soʻm and dollars", "Clients need a readable quote"],
      },
      solution: {
        title: "A spreadsheet that knows the job.",
        steps: [
          { title: "Type it as you say it", text: "It counts the number and keeps the unit." },
          { title: "Table at the desk, cards on site", text: "The total is always in view." },
          { title: "Ready to send", text: "A picture, an Excel file or a Telegram message." },
        ],
      },
      did: ["Interface design", "Web app in three languages", "Excel import and export", "Saving as a picture"],
      screens: {
        estimate: "Estimate (sample)",
        "phone-estimate": "On a phone the total stays at the bottom",
      },
      results: [
        { value: "1:1", text: "match with the original spreadsheet" },
        { value: "3", text: "languages: Uzbek, Russian, English" },
        { value: "2", text: "ways with Excel: import and export" },
      ],
    },
  },
});
