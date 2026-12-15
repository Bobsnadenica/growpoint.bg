import { FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageScene from "../layout/PageScene";
import { MERCHANT } from "../../lib/merchant";

const contactChannels = [
  {
    title: "Общи въпроси и поддръжка",
    description: "За въпроси по профила, достъпа, регистрацията и използването на платформата.",
    email: "contactus@growpoint.bg"
  },
  {
    title: "Партньорства и реклама",
    description: "За рекламни позиции, работодателски брандове, академии и други партньорски формати.",
    email: "partnership@growpoint.bg"
  },
  {
    title: "Правни въпроси и лични данни",
    description: "За правни запитвания и заявки за достъп, корекция или изтриване на лични данни.",
    email: "legal@growpoint.bg"
  }
] as const;

export default function ContactPage() {
  const [params] = useSearchParams();
  const expert = params.get("topic") === "expert";
  return <ContactForm key={expert ? "expert" : "general"} expert={expert} />;
}

function ContactForm({ expert }: { expert: boolean }) {
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "support",
    details: ""
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const channel = !expert && form.topic === "partnerships" ? contactChannels[1]
      : !expert && form.topic === "legal" ? contactChannels[2] : contactChannels[0];
    const recipient = channel.email;
    const subject = `[GrowPoint] ${expert ? "Покана за експертен профил" : channel.title}`;
    const body = `Име: ${form.name}\nИмейл: ${form.email}\n\n${form.details}`;

    setMessage(
      `Подготвихме съобщение към ${recipient}. Ако имейл клиентът ти не се отвори автоматично, копирай адреса и ни пиши директно.`
    );

    if (typeof window !== "undefined") {
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  return (
    <PageScene tone="company" pageKey="contact">
      {expert ? (
        <section className="hero hero--centered hero--compact">
          <div className="container">
            <div className="hero__copy">
              <h1>Стани ментор или консултант</h1>
              <p className="hero__lede">Експертите се присъединяват с покана. Разкажи ни за опита си и на кого можеш да помогнеш.</p>
            </div>
          </div>
        </section>
      ) : <>
        <section className="hero hero--centered">
          <div className="container">
            <div className="page-intro">
              <p className="eyebrow">Контакти</p>
              <h1>Свържи се с нас.</h1>
              <p className="hero__lede">
                Общите въпроси, партньорствата и правните запитвания са разделени в ясни
                канали, за да започва разговорът по-лесно.
              </p>
              <p className="form-note">{MERCHANT.name} · ЕИК {MERCHANT.eik}<br />{MERCHANT.address}</p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container contact-grid">
            {contactChannels.map((channel) => (
              <article className="info-card" key={`${channel.title}-${channel.email}`}>
                <p className="eyebrow">Контактен канал</p>
                <h2>{channel.title}</h2>
                <p>{channel.description}</p>
                <a className="ghost-button" href={`mailto:${channel.email}`}>
                  {channel.email}
                </a>
              </article>
            ))}
          </div>
        </section>
      </>}
      <section className={expert ? "section section--tight expert-inquiry" : "section section--alt"}>
        <div className="container public-layout">
          <form className="panel form-stack" onSubmit={handleSubmit}>
            <h2>{expert ? "Поискай покана" : "Изпрати запитване"}</h2>
            <p className="section-caption">
              Ще отворим чернова в приложението ти за имейл. Прегледай я и я изпрати оттам.
            </p>

            {message ? <div className="form-note" role="status">{message}</div> : null}

            <div className="two-column">
              <label>
                Име
                <input
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Име и фамилия"
                  required
                />
              </label>
              <label>
                Имейл
                <input
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="name@example.com"
                  required
                />
              </label>
            </div>

            {!expert && <label>
              Тема
              <select
                value={form.topic}
                onChange={(event) => setForm({ ...form, topic: event.target.value })}
              >
                <option value="support">Обща поддръжка</option>
                <option value="partnerships">Партньорства и реклама</option>
                <option value="legal">Правни въпроси и лични данни</option>
              </select>
            </label>}

            <label>
              {expert ? "Опит и теми за срещи" : "Съобщение"}
              <textarea
                rows={expert ? 4 : 6}
                value={form.details}
                onChange={(event) => setForm({ ...form, details: event.target.value })}
                placeholder={expert ? "В коя област работиш? С какво помагаш на хората?" : "Опиши запитването си."}
                required
              />
            </label>

            <button className="primary-button" type="submit">
              Подготви имейл
            </button>
            {expert && <p className="form-note">Можеш да пишеш и директно на <a href="mailto:contactus@growpoint.bg">contactus@growpoint.bg</a>.</p>}
          </form>

          <aside className="panel page-side-card">
            {expert ? <>
              <h2>Ако вече имаш покана</h2>
              <p>Отвори връзката в писмото и се регистрирай с имейла, на който пристигна поканата.</p>
              <p>От таблото добави професионалния си опит, темите, цената и часовете за срещи.</p>
              <Link className="ghost-button" to="/auth">Вход в профила</Link>
            </> : <>
              <p className="eyebrow">Насоки</p>
              <h2>Коя тема да избера?</h2>
              <ul className="page-list">
                <li>„Обща поддръжка“ за помощ с входа, профила или резервациите.</li>
                <li>„Партньорства и реклама“ за съвместни инициативи и представяне на работодатели.</li>
                <li>„Правни въпроси и лични данни“ за условията, поверителността и правата ти.</li>
              </ul>
              <Link className="ghost-button" to="/contact?topic=expert">Поискай покана за експерт</Link>
            </>}
          </aside>
        </div>
      </section>
    </PageScene>
  );
}
