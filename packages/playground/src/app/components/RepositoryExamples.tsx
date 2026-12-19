import { ChevronRight } from "lucide-react";
import { REPOSITORY_EXAMPLES } from "../examples";

export function RepositoryExamples({
  onLoad,
  isLoading,
}: {
  onLoad: (sourceUrl: string) => void;
  isLoading: boolean;
}) {
  return (
    <section aria-label="Repository examples">
      {REPOSITORY_EXAMPLES.map((example) => (
        <button
          key={example.file}
          className="example-card"
          disabled={isLoading}
          onClick={() =>
            onLoad(new URL(example.sourceUrl, window.location.origin).href)
          }
        >
          <span>
            <strong>{example.title}</strong>
            <small>{example.description}</small>
          </span>
          <ChevronRight size={20} />
        </button>
      ))}
      <p className="muted">
        These examples ship with this Playground build. Loading never runs code.
        Review the source before pressing Run.
      </p>
    </section>
  );
}
