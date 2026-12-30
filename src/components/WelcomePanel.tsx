import { ArrowUpRight, BriefcaseBusiness, CalendarDays, HeartHandshake, Laptop } from "lucide-react";

const prompts = [
  { icon: CalendarDays, category: "TIME OFF", label: "How much annual leave do I get?" },
  { icon: Laptop, category: "WORKPLACE", label: "What is the remote work policy?" },
  { icon: HeartHandshake, category: "BENEFITS", label: "How do I request parental leave?" },
  { icon: BriefcaseBusiness, category: "EXPENSES", label: "Can I expense business travel?" },
];

/** First-run introduction with examples supported by the fictional handbook. */
export function WelcomePanel({ onPrompt }: { onPrompt: (prompt: string) => void }) {
  return (
    <section className="welcome">
      <div className="welcome-icon"><span>✳</span></div>
      <h1>Good questions<br />deserve <em>clear answers.</em></h1>
      <p>Ask IntelliChat about company policies and get answers grounded in your handbook.</p>
      <div className="prompt-grid" aria-label="Suggested questions">
        {prompts.map(({ icon: Icon, category, label }) => (
          <button className="prompt-card" type="button" key={label} onClick={() => onPrompt(label)}>
            <span className="prompt-icon"><Icon size={20} /></span>
            <span className="prompt-copy"><small>{category}</small><strong>{label}</strong></span>
            <ArrowUpRight className="prompt-arrow" size={18} />
          </button>
        ))}
      </div>
    </section>
  );
}
