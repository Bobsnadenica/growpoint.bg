import { Link, useNavigate } from "react-router-dom";
import type { PersonaPreset } from "../../lib/personas";
import { PreviewPortrait } from "./TopicPreviews";
import "./HomeDiscovery.css";

const topicGoals: Record<string, string> = {
  "career-leadership": "Подготвям се за следващата си роля.",
  "business-entrepreneurship": "Искам да развия своя бизнес.",
  "ai-technology": "Искам да използвам AI в работата си.",
  "communication-growth": "Искам да общувам по-уверено.",
  finance: "Искам да подредя личните си финанси.",
  "creative-practical": "Искам да развия практическо умение."
};

export function SearchSubmit() {
  return (
    <button className="primary-button expert-search-submit" type="submit" aria-label="Търси">
      <span>Търси</span>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" />
      </svg>
    </button>
  );
}

export function HomeSearch() {
  const navigate = useNavigate();
  return (
    <div className="home-search">
      <form className="expert-search-form" role="search" aria-label="Търсене на експерт" onSubmit={event => {
        event.preventDefault();
        const query = String(new FormData(event.currentTarget).get("q") || "").trim();
        navigate(query ? `/users?q=${encodeURIComponent(query)}` : "/users");
      }}>
        <label>
          <span className="visually-hidden">Име, умение или тема</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" />
          </svg>
          <input type="search" name="q" placeholder="Име, умение или тема" enterKeyHint="search" />
        </label>
        <SearchSubmit />
      </form>
      <div className="home-search__links">
        <Link to="/users">Всички експерти <span aria-hidden="true">→</span></Link>
        <a href="#how-it-works">Как работи?</a>
        <Link to="/contact?topic=expert">Стани експерт</Link>
      </div>
    </div>
  );
}

export function HomeTopics({ topics }: { topics: { topic: PersonaPreset; count: number }[] }) {
  if (!topics.length) return null;
  return (
    <section className="section home-topics" aria-labelledby="home-topics-title">
      <div className="container">
        <header className="home-discovery__header">
          <p className="eyebrow">Започни от своята цел</p>
          <h2 id="home-topics-title">В какво искаш да се развиваш?</h2>
        </header>
        <div className="home-topics__grid">
          {topics.map(({ topic, count }) => (
            <Link
              className="home-topic-link"
              key={topic.id}
              to={`/users?persona=${encodeURIComponent(topic.id)}`}
            >
              {count ? (
                <span className="home-topic-link__code">{count} {count === 1 ? "профил" : "профила"}</span>
              ) : (
                <span className="home-topic-link__code home-topic-link__preview">
                  <PreviewPortrait /> Пример
                </span>
              )}
              <span className="home-topic-link__arrow" aria-hidden="true">→</span>
              <span className="home-topic-link__copy">
                <strong>{topic.name}</strong>
                <span>{topicGoals[topic.id] || topic.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeGuide() {
  return (
    <section className="section home-guide" id="how-it-works" aria-labelledby="home-guide-title">
      <div className="container">
        <header className="home-discovery__header">
          <p className="eyebrow">Как работи</p>
          <h2 id="home-guide-title">От избора до първия разговор.</h2>
        </header>
        <ol className="home-guide__steps" role="list">
          <li>
            <span className="home-guide__number" aria-hidden="true">01</span>
            <h3>Разгледай профилите</h3>
            <p>Сравни опита, темите и условията на експертите.</p>
          </li>
          <li>
            <span className="home-guide__number" aria-hidden="true">02</span>
            <h3>Избери свободен час</h3>
            <p>Виж цената и продължителността. Избери час и влез в профила си.</p>
          </li>
          <li>
            <span className="home-guide__number" aria-hidden="true">03</span>
            <h3>Изпрати заявка</h3>
            <p>Опиши накратко целта си. Когато експертът потвърди срещата, можете да си пишете и да споделяте файлове.</p>
          </li>
        </ol>
        <div className="home-guide__questions" aria-label="Преди да започнеш">
          <details>
            <summary>Трябва ли ми профил, за да разглеждам?</summary>
            <p>
              Не. Можеш да разглеждаш публичните профили без регистрация.
              За да изпратиш заявка за среща, трябва да влезеш в своя профил.
            </p>
          </details>
          <details>
            <summary>Безплатно ли е?</summary>
            <p>
              Клиентският профил е без членска такса. Условията, цената и
              продължителността на сесиите са в профила на всеки експерт.
            </p>
          </details>
          <details>
            <summary>Как се включвам като експерт?</summary>
            <p>
              В момента консултанти и ментори се включват с покана от екипа на
              GrowPoint. Свържи се с нас и ни разкажи за своя опит.
            </p>
          </details>
        </div>
        <div className="home-guide__expert">
          <p>Имаш опит, който може да помогне на някого?</p>
          <Link to="/contact?topic=expert">
            Поискай покана <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
