import { useEffect, useRef, useState } from "react";
import { BarChart3, ClipboardCheck, FileText, MessageSquare, Moon, Sparkles, Sun } from "lucide-react";
import { Composer } from "./components/Composer";
import { MessageList } from "./components/MessageList";
import { Sidebar } from "./components/Sidebar";
import { WelcomePanel } from "./components/WelcomePanel";
import { DocumentsView } from "./components/DocumentsView";
import { DashboardView } from "./components/DashboardView";
import { EvaluationsView } from "./components/EvaluationsView";
import { sendChatMessage } from "./lib/chatApi";
import type { AppTab, ChatMessage } from "./types/chat";

const tabLabels: Record<AppTab, string> = {
  chat: "Chat",
  documents: "Documents",
  dashboard: "Usage overview",
  evaluations: "Evaluations",
};
const mobileTabs = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "documents", label: "Files", icon: FileText },
  { id: "dashboard", label: "Usage", icon: BarChart3 },
  { id: "evaluations", label: "Tests", icon: ClipboardCheck },
] as const;

/** Own the current conversation and connect focused UI pieces to the chat API. */
export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topbarScrolled, setTopbarScrolled] = useState(false);
  const [tab, setTab] = useState<AppTab>(() => readTabFromUrl());
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("intellichat-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, pending]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("intellichat-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#151c18" : "#f6f7f3");
  }, [theme]);
  useEffect(() => {
    /** Keep back/forward navigation in sync with the selected workspace tab. */
    const syncTab = () => setTab(readTabFromUrl());
    window.addEventListener("popstate", syncTab);
    return () => window.removeEventListener("popstate", syncTab);
  }, []);

  /** Store the view in the address bar so refreshes reopen the same tab. */
  function navigateTab(next: AppTab) {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "chat") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.pushState({}, "", url);
  }

  /** Submit a user turn and append the grounded assistant result. */
  async function submitMessage(text = draft) {
    const message = text.trim();
    if (!message || pending) return;
    setDraft("");
    setError(null);
    setPending(true);
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", content: message }]);
    try {
      const result = await sendChatMessage(message, conversationId);
      setConversationId(result.conversation_id);
      setMessages((current) => [...current, { id: result.request_id, role: "assistant", content: result.answer, citations: result.citations ?? [], abstained: result.abstained, durationMs: result.duration_ms, llmDurationMs: result.llm_duration_ms, stageTimingsMs: result.stage_timings_ms, conversationId: result.conversation_id, sourceQuestion: message, escalationAvailable: result.escalation_available, responseKind: result.response_kind }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  /** Start a fresh view and let the server create a new conversation on next send. */
  function startNewChat() {
    setMessages([]); setConversationId(null); setDraft(""); setError(null);
  }

  return <div className="app-shell">
    <Sidebar onNewChat={() => { startNewChat(); navigateTab("chat"); }} activeTab={tab} onTabChange={navigateTab} />
    <main className={tab === "chat" ? "main-panel chat-panel" : "main-panel"} onScroll={(event) => setTopbarScrolled(event.currentTarget.scrollTop > 6)}>
      <header className={`topbar ${topbarScrolled ? "scrolled" : ""}`}>
        <div className="workspace-heading">
          <span className="workspace-symbol" aria-hidden="true">
            {mobileTabs.map(({ id, icon: Icon }) => id === tab && <Icon key={id} size={18} />)}
          </span>
          <strong>{tabLabels[tab]}</strong>
        </div>
        <button className="theme-toggle" type="button" title={`Switch to ${theme === "light" ? "dark" : "light"} mode`} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </header>
      <nav className="mobile-nav" aria-label="Main navigation">
        {mobileTabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} className={tab === id ? "active" : ""} aria-current={tab === id ? "page" : undefined} onClick={() => navigateTab(id)}><Icon size={18} /><span>{label}</span></button>)}
      </nav>
      {tab === "documents" ? <DocumentsView /> : tab === "dashboard" ? <DashboardView /> : tab === "evaluations" ? <EvaluationsView /> : <><div onScroll={(event) => setTopbarScrolled(event.currentTarget.scrollTop > 6)} className={`conversation-area ${messages.length ? "has-messages" : ""}`}>
        {messages.length === 0 ? <WelcomePanel onPrompt={(prompt) => void submitMessage(prompt)} /> : <MessageList messages={messages} pending={pending} bottomRef={bottomRef} />}
      </div>
      {error && <div className="error-banner" role="alert"><strong>Message wasn’t sent.</strong> {error}<button onClick={() => void submitMessage(messages.at(-1)?.content ?? draft)}>Try again</button></div>}
      <div className="bottom-area"><div className="composer-shell"><div className="compose-label"><span><Sparkles size={16} /> Ask IntelliChat</span></div><Composer value={draft} disabled={pending} onChange={setDraft} onSubmit={() => void submitMessage()} /></div></div></>}
    </main>
  </div>;
}

/** Read a valid tab from the query string, falling back to Chat. */
function readTabFromUrl(): AppTab {
  const tab = new URLSearchParams(window.location.search).get("tab");
  return tab === "documents" || tab === "dashboard" || tab === "evaluations" ? tab : "chat";
}
