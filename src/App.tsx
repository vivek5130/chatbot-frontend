import { useEffect, useRef, useState } from "react";
import { CircleHelp, Command, Sparkles } from "lucide-react";
import { Composer } from "./components/Composer";
import { MessageList } from "./components/MessageList";
import { Sidebar } from "./components/Sidebar";
import { WelcomePanel } from "./components/WelcomePanel";
import { DocumentsView } from "./components/DocumentsView";
import { DashboardView } from "./components/DashboardView";
import { EvaluationsView } from "./components/EvaluationsView";
import { sendChatMessage } from "./lib/chatApi";
import type { AppTab, ChatMessage } from "./types/chat";

/** Own the current conversation and connect focused UI pieces to the chat API. */
export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<AppTab>(() => readTabFromUrl());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, pending]);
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
    <main className="main-panel">
      <header className="topbar"><div className="mobile-brand">I<span>IntelliChat</span></div><div className="topbar-context"><span className="status-dot" /> AI Assistant <span className="context-divider">/</span> <span>Company handbook</span></div><div className="topbar-actions"><button className="icon-button" aria-label="Keyboard shortcuts"><Command size={17} /></button><button className="icon-button" aria-label="Help"><CircleHelp size={18} /></button><div className="avatar">JD</div></div></header>
      {tab === "documents" ? <DocumentsView /> : tab === "dashboard" ? <DashboardView /> : tab === "evaluations" ? <EvaluationsView /> : <><div className={`conversation-area ${messages.length ? "has-messages" : ""}`}>
        {messages.length === 0 ? <WelcomePanel onPrompt={(prompt) => void submitMessage(prompt)} /> : <MessageList messages={messages} pending={pending} bottomRef={bottomRef} />}
      </div>
      {error && <div className="error-banner" role="alert"><strong>Message wasn’t sent.</strong> {error}<button onClick={() => void submitMessage(messages.at(-1)?.content ?? draft)}>Try again</button></div>}
      <div className="bottom-area"><div className="composer-shell"><div className="compose-label"><span><Sparkles size={14} /> Ask IntelliChat</span><span>POLICY MODE</span></div><Composer value={draft} disabled={pending} onChange={setDraft} onSubmit={() => void submitMessage()} /></div></div></>}
    </main>
  </div>;
}

/** Read a valid tab from the query string, falling back to Chat. */
function readTabFromUrl(): AppTab {
  const tab = new URLSearchParams(window.location.search).get("tab");
  return tab === "documents" || tab === "dashboard" || tab === "evaluations" ? tab : "chat";
}
