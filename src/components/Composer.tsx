import { ArrowUp } from "lucide-react";

interface ComposerProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

/** Accessible message composer; Enter sends and Shift+Enter adds a line. */
export function Composer({ value, disabled, onChange, onSubmit }: ComposerProps) {
  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
        <textarea
          aria-label="Ask a policy question"
          placeholder="Ask about leave, benefits, or workplace policies…"
          value={value}
          rows={2}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit();
            }
          }}
        />
        <div className="composer-actions">
          <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
          <button className="send-button" type="submit" disabled={disabled || !value.trim()} aria-label="Send message" title="Send message">
            <ArrowUp size={20} />
          </button>
        </div>
      </form>
      <p className="disclaimer">AI can make mistakes. Check the cited policy before making an important decision.</p>
    </div>
  );
}
