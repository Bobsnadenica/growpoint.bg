import { Link } from "react-router-dom";
import type { PersonaPreset } from "../../lib/personas";
import "./TopicPreviews.css";

export function PreviewPortrait() {
  return <img className="preview-portrait" src="/assets/mentors/topic-preview.jpg"
    width="720" height="720" alt="" loading="lazy" decoding="async" />;
}

export function TopicPreviewList({ topics }: { topics: PersonaPreset[] }) {
  return (
    <section className="topic-previews" aria-labelledby="topic-previews-title" data-nosnippet="">
      <header className="topic-previews__heading">
        <div>
          <p className="eyebrow">Примерни профили</p>
          <h2 id="topic-previews-title">Това може да си ти</h2>
        </div>
        <Link to="/contact?topic=expert">Поискай покана <span aria-hidden="true">→</span></Link>
      </header>
      <div className="topic-previews__grid">
        {topics.map(({ id, name, preview }) => preview && (
          <Link className="topic-preview-card" key={id} to={`/users?persona=${encodeURIComponent(id)}`}>
            <div className="topic-preview-card__intro">
              <PreviewPortrait />
              <div>
                <span className="topic-preview-label">Пример</span>
                <h3>{preview.role}</h3>
              </div>
            </div>
            <p>{preview.focus}</p>
            <div className="topic-preview-card__footer">
              <span>{name}</span>
              <span aria-hidden="true">→</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TopicPreviewDetail({ preview }: { preview: NonNullable<PersonaPreset["preview"]> }) {
  return (
    <article className="topic-preview-detail" data-nosnippet="">
      <div className="topic-preview-detail__profile">
        <div className="topic-preview-card__intro">
          <PreviewPortrait />
          <div>
            <span className="topic-preview-label">Примерен профил</span>
            <h3>{preview.role}</h3>
          </div>
        </div>
        <p>{preview.focus}</p>
      </div>
      <div className="topic-preview-detail__session">
        <h4>Как може да протече срещата</h4>
        <ol>
          {preview.session.map(step => <li key={step}>{step}</li>)}
        </ol>
      </div>
      <footer>
        <div>
          <strong>Това може да си ти</strong>
          <p>Сподели опита си като ментор или консултант в тази област.</p>
        </div>
        <Link className="primary-button" to="/contact?topic=expert">Поискай покана</Link>
        <Link className="topic-preview-detail__browse" to="/users">Виж всички експерти</Link>
      </footer>
    </article>
  );
}
