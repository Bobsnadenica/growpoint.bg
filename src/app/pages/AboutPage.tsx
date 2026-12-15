import { Link } from "react-router-dom";
import PageScene from "../layout/PageScene";

const aboutPrinciples = [
  {
    title: "Търсиш посока?",
    text: "Избери тема и сравни опита, цената и свободните часове. Можеш да разглеждаш профилите без регистрация.",
    label: "Намери експерт", to: "/users"
  },
  {
    title: "Искаш да споделиш опит?",
    text: "Разкажи ни за работата си и какви въпроси можеш да решаваш с хората. Менторите и консултантите се включват с покана.",
    label: "Поискай покана", to: "/contact?topic=expert"
  },
  {
    title: "Предстои ти първа среща?",
    text: "Подготви конкретен въпрос. След потвърждение на срещата можеш да пишеш на експерта и да споделиш документ.",
    label: "Как работят срещите", to: "/faq"
  }
] as const;

export default function AboutPage() {
  return (
    <PageScene tone="company" pageKey="about">
      <section className="hero hero--centered">
        <div className="container">
          <div className="page-intro">
            <p className="eyebrow">За нас</p>
            <h1>Разговор с човек, който вече е минал по този път.</h1>
            <p className="hero__lede">
              GrowPoint свързва хора, които обмислят професионална промяна или развиват проект,
              с ментори и консултанти за индивидуални срещи.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="info-grid">
            {aboutPrinciples.map((item) => (
              <article className="info-card" key={item.title}>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
                <Link className="ghost-button" to={item.to}>{item.label}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PageScene>
  );
}
