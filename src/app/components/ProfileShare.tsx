import { useEffect, useRef, useState } from "react";
import { siteUrl } from "../../lib/seo-data.json";

type Props = { path: string; name: string; headline?: string };

export default function ProfileShare({ path, name, headline }: Props) {
  const [feedback, setFeedback] = useState<"idle" | "copied" | "manual">("idle");
  const input = useRef<HTMLInputElement>(null);
  const url = new URL(path, siteUrl).href;

  useEffect(() => {
    if (feedback === "manual") input.current?.select();
    if (feedback !== "copied") return;
    const timeout = window.setTimeout(() => setFeedback("idle"), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function share() {
    setFeedback("idle");
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} | GrowPoint`, text: headline, url });
        return;
      } catch (error) {
        // Cancelling the system share sheet must never change the clipboard.
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setFeedback("copied");
        return;
      } catch {
        // Some browsers expose the clipboard API but deny writing to it.
      }
    }
    setFeedback("manual");
  }

  return (
    <>
      <button className="ghost-button" type="button" onClick={share} aria-live="polite">
        {feedback === "copied" ? "Връзката е копирана" : "Сподели профила"}
      </button>
      {feedback === "manual" && (
        <label className="profile-share-link">
          Копирай връзката към профила
          <input ref={input} readOnly value={url} onFocus={event => event.target.select()} />
        </label>
      )}
    </>
  );
}
