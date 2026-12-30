import { Bot, CircleAlert, Send, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { requestHumanReview } from "../lib/chatApi";
import type { ChatMessage } from "../types/chat";
import { CitationList } from "./CitationList";

interface MessageListProps { messages: ChatMessage[]; pending: boolean; bottomRef: React.RefObject<HTMLDivElement | null>; }

/** Display the conversation, including the assistant's grounding and abstention state. */
export function MessageList({ messages, pending, bottomRef }: MessageListProps) {
  const [escalations,setEscalations]=useState<Record<string,string>>({});
  const [escalating,setEscalating]=useState<string|null>(null);
  async function escalate(message:ChatMessage){if(!message.conversationId||!message.sourceQuestion)return;setEscalating(message.id);try{const result=await requestHumanReview({request_id:message.id,conversation_id:message.conversationId,question:message.sourceQuestion});setEscalations(old=>({...old,[message.id]:result.status}))}catch{setEscalations(old=>({...old,[message.id]:"error"}))}finally{setEscalating(null)}}
  return <div className="messages">
    {messages.map((message) => <div className={`message-row ${message.role}`} key={message.id}>
      <div className={`message-avatar ${message.role}`}>{message.role === "assistant" ? <Bot size={17} /> : <UserRound size={17} />}</div>
      <div className="message-body">
        <div className="message-author">{message.role === "assistant" ? "IntelliChat" : "You"}{message.durationMs !== undefined && <span className="response-time" title={`Total response: ${message.durationMs} ms · Gemini: ${message.llmDurationMs ?? 0} ms`}> · answered in {(message.durationMs / 1000).toFixed(1)}s</span>}</div>
        <div className="message-text">{message.content}</div>
        {message.role === "assistant" && message.stageTimingsMs && <details className="timing-details"><summary>Where the time went</summary><div className="timing-list">{Object.entries(message.stageTimingsMs).map(([stage,ms])=><div key={stage}><span>{stage.replaceAll("_"," ")}</span><b>{ms} ms</b></div>)}</div></details>}
        {message.responseKind === "policy_unavailable" && <div className="abstain-note"><CircleAlert size={14} /> This policy question was not answered from the available documents.</div>}
        {message.escalationAvailable && <div className="escalation-action">{escalations[message.id]==="pending_review"?<span className="escalation-confirmation">Review request recorded. Status: pending review.</span>:escalations[message.id]==="error"?<span className="trace-error">Could not record the review request. Try again.</span>:<button className="escalate-button" disabled={escalating===message.id} onClick={()=>void escalate(message)}><Send size={14}/>{escalating===message.id?"Submitting request…":"Request human review"}</button>}<small>This records the question for review; it does not send an email or notify a person automatically.</small></div>}
        {message.role === "assistant" && <CitationList citations={message.citations ?? []} />}
      </div>
    </div>)}
    {pending && <div className="message-row assistant"><div className="message-avatar assistant"><Bot size={17} /></div><div className="message-body"><div className="message-author">IntelliChat</div><div className="typing"><span /><span /><span /><span className="typing-label"><Sparkles size={13} /> Checking policy sources</span></div></div></div>}
    <div ref={bottomRef} />
  </div>;
}
