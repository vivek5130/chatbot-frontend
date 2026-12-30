import { ArrowUp, Paperclip } from "lucide-react";

interface ComposerProps { value: string; disabled: boolean; onChange: (value: string) => void; onSubmit: () => void; }

/** Accessible message composer; Enter sends and Shift+Enter adds a line. */
export function Composer({ value, disabled, onChange, onSubmit }: ComposerProps) {
  return <div className="composer-wrap"><form className="composer" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
    <textarea aria-label="Ask a policy question" placeholder="Ask a question about company policy..." value={value} rows={1} disabled={disabled} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); onSubmit(); } }} />
    <div className="composer-actions"><button type="button" className="attach-button" aria-label="Attachments are not available"><Paperclip size={17} /></button><span className="composer-hint">Shift + Enter for a new line</span><button className="send-button" type="submit" disabled={disabled || !value.trim()} aria-label="Send message"><ArrowUp size={17} /></button></div>
  </form><div className="disclaimer">AI can make mistakes. Check the cited policy for important decisions.</div></div>;
}
