import { useState } from "react";
import { Link } from "react-router-dom";
import PageScene from "../layout/PageScene";

const faqItems = [
  {
    question: "Какво получават потребителите безплатно?",
    answer:
      "Потребителите могат без членска такса да създадат профил, да добавят основна информация и CV, да разглеждат активните консултанти и ментори и да заявяват консултации."
  },
  {
    question: "Как да активирам експертен профил?",
    answer:
      "Експертните профили използват план Start, Grow или Spotlight. С покана от екипа на GrowPoint можеш да активираш експертен профил без такса."
  },
  {
    question: "Колко струва срещата?",
    answer:
      "Виж цената за сесия в профила на експерта. „Цена при запитване“ означава, че няма обявена сума. Когато експертът има свободна безплатна сесия за месеца, можеш да я избереш след вход и избор на час."
  },
  {
    question: "Как работи регистрацията и потвърждението?",
    answer:
      "При регистрация с имейл потвърждаваш адреса си с получения код, след което влизаш и попълваш профила си. Ако кодът не пристигне, можеш да поискаш нов от екрана за потвърждение. Експертната регистрация в момента изисква покана."
  },
  {
    question: "Как да възстановя забравена парола?",
    answer:
      "На страницата за вход избери „Забравена парола?“. Въведи имейла си, след това получения код и нова парола."
  },
  {
    question: "Какви документи могат да се пазят в профила?",
    answer:
      "В профила можеш да добавяш CV и допълнителни документи. Те са частни; споделяш ги изрично само с експерт, с когото имаш потвърдена сесия. Можеш да премахнеш документ или да промениш споделянето му от таблото."
  },
  {
    question: "Какво става след заявка за среща?",
    answer:
      "Заявката очаква отговор от експерта. Провери статуса в „Моите сесии“ и следи известията си. Когато експертът потвърди срещата, можете да си пишете в „Съобщения“."
  },
  {
    question: "Гарантира ли платформата наемане или кариерен резултат?",
    answer:
      "Не. GrowPoint предоставя среда за професионално позициониране и консултации, но не гарантира конкретен резултат при кандидатстване, интервю или наемане."
  }
] as const;

export default function FaqPage() {
  const [openQuestion, setOpenQuestion] = useState<string | null>(faqItems[0]?.question ?? null);

  return (
    <PageScene tone="support" pageKey="faq">
      <section className="hero hero--centered">
        <div className="container">
          <div className="page-intro">
            <p className="eyebrow">Помощ</p>
            <h1>Отговори на най-честите въпроси.</h1>
            <p className="hero__lede">
              Бърза ориентация за нови потребители, консултанти и партньори — без да
              търсиш информацията в отделни секции.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container faq-layout">
          <div className="faq-list">
          {faqItems.map((item) => {
            const isOpen = openQuestion === item.question;

            return (
              <details
                className="faq-item"
                key={item.question}
                open={isOpen}
                onToggle={(event) => {
                  const nextOpen = (event.currentTarget as HTMLDetailsElement).open;
                  if (nextOpen) {
                    setOpenQuestion(item.question);
                  } else if (isOpen) {
                    setOpenQuestion(null);
                  }
                }}
              >
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            );
          })}
          </div>

          <aside className="faq-aside">
            <article className="panel">
              <p className="eyebrow">Не намираш отговор?</p>
              <h2>Свържи се с нас</h2>
              <p>
                Опиши накратко въпроса си, за да ти помогнем.
              </p>
              <Link className="primary-button" to="/contact">
                Към контактите
              </Link>
            </article>
            <article className="panel">
              <p className="eyebrow">Правни детайли</p>
              <h2>Условия и поверителност</h2>
              <p>
                Виж правилата за използване на GrowPoint и как обработваме данните ти.
              </p>
              <Link className="ghost-button" to="/terms">
                Условия за ползване
              </Link>
              <Link className="ghost-button" to="/privacy">Поверителност</Link>
            </article>
          </aside>
        </div>
      </section>
    </PageScene>
  );
}
