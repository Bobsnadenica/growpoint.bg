import type { ConsultantProfileType } from "./types";

export type PersonaIcon =
  | "document"
  | "leadership"
  | "transition"
  | "product"
  | "data"
  | "communication"
  | "finance"
  | "creative";

export type PersonaPreset = {
  id: string;
  // Optional: the new области span both consultants and mentors. When unset the
  // directory does not narrow by profile type.
  type?: ConsultantProfileType;
  code: string;
  icon: PersonaIcon;
  name: string;
  description: string;
  tags: string[];
  // Editorial copy for an unfilled topic. Never part of matching or ranking.
  preview?: {
    role: string;
    focus: string;
    session: [string, string, string];
  };
};

// Области per the 2026-06 designer/tester copy document. The first 3 tags are
// displayed as chips on the card (exact copy from the document); the rest are
// lowercase matching keywords used for ranking.
export const personaPresets: PersonaPreset[] = [
  {
    id: "career-leadership",
    code: "КЛ",
    icon: "leadership",
    name: "Кариера и лидерство",
    description:
      "Развий кариерата си, подготви се за следващата роля и усъвършенствай своите лидерски умения.",
    tags: [
      "Кариера",
      "Лидерство",
      "Интервюта",
      "кариерно",
      "кариерна",
      "кариерни",
      "кариерата",
      "интервю",
      "career",
      "leadership",
      "interview",
      "cv",
      "linkedin",
      "management",
      "executive",
      "мениджърски"
    ]
  },
  {
    id: "business-entrepreneurship",
    code: "БП",
    icon: "product",
    name: "Бизнес и предприемачество",
    description:
      "Стартирай, развивай и мащабирай своя бизнес с помощта на хора, които вече са извървели този път.",
    tags: [
      "Бизнес",
      "Продажби",
      "Растеж",
      "business",
      "startup",
      "growth",
      "sales",
      "предприемачество",
      "product"
    ]
  },
  {
    id: "ai-technology",
    code: "AI",
    icon: "data",
    name: "AI и технологии",
    description:
      "Овладей новите технологии, изкуствения интелект и дигиталните инструменти, които променят начина на работа.",
    tags: [
      "AI",
      "Технологии",
      "Данни",
      "ai",
      "tech",
      "data",
      "analytics",
      "engineering",
      "software",
      "cloud",
      "devops",
      "sre",
      "aws",
      "програмиране",
      "developer",
      "технологии"
    ]
  },
  {
    id: "communication-growth",
    code: "КР",
    icon: "communication",
    name: "Комуникация и личностно развитие",
    preview: {
      role: "Ментор по публично говорене",
      focus: "Подготвяш важна презентация? Ще упражним как да започнеш уверено и да задържиш вниманието на хората.",
      session: [
        "Избираме едно послание, което искаш публиката да запомни.",
        "Репетираме първата минута от презентацията ти.",
        "Пробваш втори вариант с обратна връзка за гласа, темпото и паузите."
      ]
    },
    description:
      "Изгради увереност, подобри комуникацията си и развий уменията, които отварят нови възможности.",
    tags: [
      "Комуникация",
      "Увереност",
      "Презентации",
      "communication",
      "confidence",
      "presentation",
      "networking",
      "увереност"
    ]
  },
  {
    id: "finance",
    code: "ФИ",
    icon: "finance",
    name: "Финанси",
    preview: {
      role: "Консултант по лични финанси",
      focus: "Първа работа или променливи доходи? Ще подредим месечния ти бюджет така, че да има място и за личните ти цели.",
      session: [
        "Разглеждаме типичен месец с примерни приходи и разходи.",
        "Разделяме постоянните разходи от тези, които можеш да променяш.",
        "Създаваме лесен за следене план за следващия месец."
      ]
    },
    description:
      "Научи как по-добре да управляваш парите си, да планираш бъдещето си и да вземаш информирани финансови решения.",
    tags: [
      "Инвестиции",
      "Бюджет",
      "Финанси",
      "finance",
      "investing",
      "budget",
      "финансов",
      "финансово",
      "финансова",
      "money",
      "финанси",
      "инвестиции"
    ]
  },
  {
    id: "creative-practical",
    code: "ТУ",
    icon: "creative",
    name: "Творчески и практически умения",
    preview: {
      role: "Ментор по фотография",
      focus: "Имаш добри снимки, но се колебаеш кои да покажеш? Ще подберем кадрите за първото ти портфолио.",
      session: [
        "Уточняваме за кого е портфолиото и какво искаш да покажеш.",
        "Сравняваме кадри по светлина, композиция и настроение.",
        "Подреждаме пет снимки в кратка визуална история."
      ]
    },
    description:
      "Учи се от практици в области като фризьорство, грим, фотография, дизайн и други приложими умения.",
    tags: [
      "Дизайн",
      "Фотография",
      "Фризьорство",
      "design",
      "photography",
      "creative",
      "грим",
      "фризьорство",
      "умения"
    ]
  }
];

export function getPersonaById(id: string | null | undefined) {
  if (!id) {
    return null;
  }

  return personaPresets.find((item) => item.id === id) || null;
}
