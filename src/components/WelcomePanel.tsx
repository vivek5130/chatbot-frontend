import { ArrowUpRight, CalendarDays, HeartHandshake, Laptop, Plane } from "lucide-react";

const prompts = [
  { icon: CalendarDays, label: "How much annual leave do I get?", category: "TIME OFF" },
  { icon: Laptop, label: "What is the remote work policy?", category: "WORKPLACE" },
  { icon: HeartHandshake, label: "How do I request parental leave?", category: "BENEFITS" },
  { icon: Plane, label: "Can I expense business travel?", category: "EXPENSES" },
];

/** First-run intro and clickable sample questions from the fictional handbook. */
export function WelcomePanel({ onPrompt }: { onPrompt: (prompt: string) => void }) {
  return <section className="welcome"><div className="welcome-icon"><span>✳</span></div><div className="eyebrow">YOUR COMPANY, CLARIFIED</div><h1>Good questions<br />deserve <em>clear answers.</em></h1><p>Ask IntelliChat about company policies and get answers grounded in your handbook.</p><div className="prompt-grid">{prompts.map(({ icon: Icon, label, category }) => <button className="prompt-card" key={label} onClick={() => onPrompt(label)}><span className="prompt-icon"><Icon size={17} /></span><span className="prompt-copy"><small>{category}</small><strong>{label}</strong></span><ArrowUpRight className="prompt-arrow" size={16} /></button>)}</div></section>;
}
