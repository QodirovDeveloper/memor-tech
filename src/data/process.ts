import type { Locale, Localized } from "@/i18n/config";

/** The four steps of a project. `outcome` is what the client holds in hand when the step ends. */
interface Step {
  title: string;
  text: string;
  outcome: string[];
}

const steps: Localized<Step[]> = {
  uz: [
    { title: "Oʻrganish", text: "Nima va kim uchun kerakligini aniqlaymiz.", outcome: ["Yozma ish koʻlami", "Vaqt va narx bahosi"] },
    { title: "Strategiya va dizayn", text: "Arxitektura, reja va barcha ekranlar.", outcome: ["Bosib koʻriladigan prototip", "Bosqichli reja"] },
    { title: "Dasturlash", text: "Qismlab quramiz, sinaymiz, koʻrsatamiz.", outcome: ["Har bosqichda demo", "Ishlaydigan versiya"] },
    { title: "Ishga tushirish va yordam", text: "Serverga joylaymiz va yoningizda qolamiz.", outcome: ["Tayyor mahsulot", "Qoʻllanma va oʻqitish"] },
  ],
  ru: [
    { title: "Изучение", text: "Выясняем, что нужно и для кого.", outcome: ["Описание работ", "Оценка сроков и цены"] },
    { title: "Стратегия и дизайн", text: "Архитектура, план и все экраны.", outcome: ["Кликабельный прототип", "План по этапам"] },
    { title: "Разработка", text: "Строим по частям, тестируем, показываем.", outcome: ["Демо на каждом этапе", "Рабочая версия"] },
    { title: "Запуск и поддержка", text: "Выпускаем и остаёмся на связи.", outcome: ["Готовый продукт", "Инструкции и обучение"] },
  ],
  en: [
    { title: "Discovery", text: "We find out what you need and for whom.", outcome: ["Written scope", "Time and cost estimate"] },
    { title: "Strategy & Design", text: "Architecture, a plan and every screen.", outcome: ["Clickable prototype", "Plan with milestones"] },
    { title: "Development", text: "Built in parts, tested and shown to you.", outcome: ["Demo at every milestone", "Working version"] },
    { title: "Launch & Support", text: "We release it and stay close.", outcome: ["Live product", "Guides and training"] },
  ],
};

export const getSteps = (lang: Locale) => steps[lang];
