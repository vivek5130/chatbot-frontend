/** A source chunk returned with a grounded assistant response. */
export interface Citation {
  policy: string;
  section: string;
  version: string;
  document_id: string;
  document_slug: string;
  chunk_id: string;
}

/** Response contract for POST /api/v1/chat. */
export interface ChatResponse {
  request_id: string;
  conversation_id: string;
  answer: string;
  abstained: boolean;
  citations: Citation[];
  retrieval_trace?: unknown;
  duration_ms?: number;
  llm_duration_ms?: number;
  stage_timings_ms?: Record<string, number>;
  response_kind?: "policy_answer" | "assistant_intro" | "out_of_scope" | "policy_unavailable";
  escalation_available?: boolean;
}
export interface EscalationResponse { id:string; status:string; created_at:string; }

export interface SecurityFinding { code: string; severity: "warning" | "review"; count: number; lines: number[]; message: string; }
export interface DocumentItem { id: string; slug: string; title: string; status: string; version: string | null; chunks: number; created_at: string; security_findings: SecurityFinding[]; }
export interface ChunkDetail { chunk_id: string; document_id: string; document_title: string; document_slug: string; version: string; section: string | null; ordinal: number; content: string; }
export interface DocumentDetail { id:string; title:string; slug:string; version:string; content:string; security_findings: SecurityFinding[]; chunks:Array<{chunk_id:string;ordinal:number;section:string|null;content:string}>; }
export interface DailyMetric { date: string; calls: number; input_tokens: number; output_tokens: number; latency_ms: number; avg_latency_ms: number; }
export interface Metrics { calls: number; input_tokens: number; output_tokens: number; avg_tokens_per_call: number; avg_latency_ms: number; daily: DailyMetric[]; }
export interface RunTrace { request_id:string; model:string; status:string; duration_ms:number; input_tokens:number|null; output_tokens:number|null; total_tokens:number|null; tokens_estimated:boolean; error_code:string|null; context_hash:string; cited_chunk_ids:string[]; context_chunks:Array<Record<string,unknown>>; created_at:string; }
export interface EvalCase { case_id:string; question:string; expected:string; actual:string; passed:boolean; failure_reason:string|null; precision:number|null; recall:number|null; f1:number|null; duration_ms:number; retrieved_chunk_ids:string[]; citation_correct:boolean; answer_correct:boolean; }
export interface EvalReport { run_id:string|null; run_mode:string|null; simulation_note?:string|null; score:number; total:number; precision:number|null; recall:number|null; f1:number|null; cases:EvalCase[]; }
export type AppTab = "chat" | "documents" | "dashboard" | "evaluations";

/** A message rendered in the current browser session. */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  abstained?: boolean;
  durationMs?: number;
  llmDurationMs?: number;
  stageTimingsMs?: Record<string, number>;
  conversationId?: string;
  sourceQuestion?: string;
  escalationAvailable?: boolean;
  responseKind?: ChatResponse["response_kind"];
}
