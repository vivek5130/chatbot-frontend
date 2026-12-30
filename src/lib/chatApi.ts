import type { ChatResponse, ChunkDetail, DocumentDetail, DocumentItem, EscalationResponse, EvalReport, Metrics, RunTrace } from "../types/chat";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

/** Send one user turn to the FastAPI chat endpoint. */
export async function sendChatMessage(message: string, conversationId: string | null): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, conversation_id: conversationId }),
  });

  if (!response.ok) {
    let detail = `The API returned ${response.status}.`;
    try {
      const body = await response.json() as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // Keep the status-based message when the server did not return JSON.
    }
    throw new Error(detail);
  }

  return await response.json() as ChatResponse;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api/v1${path}`, init);
  if (!response.ok) { const body = await response.json().catch(() => ({})) as {detail?:string}; throw new Error(body.detail ?? `API error ${response.status}`); }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

/** Fetch the indexed document inventory. */
export const listDocuments = () => request<DocumentItem[]>("/documents");
export function setDocumentActivity(id: string, active: boolean) {
  return request<{ status: string }>(`/documents/${id}/activity`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ active }),
  });
}
/** Upload a text document; the server chunks and embeds it. */
export function uploadDocument(file: File) { const form = new FormData(); form.append("file", file); return request<DocumentItem>("/documents", { method: "POST", body: form }); }
/** Remove one document and its indexed chunks. */
export const deleteDocument = (id: string) => request<void>(`/documents/${id}`, { method: "DELETE" });
/** Read the complete source text for a cited chunk. */
export const getChunk = (id: string) => request<ChunkDetail>(`/documents/chunks/${id}`);
/** Fetch aggregated token and latency metrics. */
export const getMetrics = () => request<Metrics>("/metrics");
export const getRuns = () => request<RunTrace[]>("/observability/runs");
export const getEvaluations = (runId?:string) => request<EvalReport>(`/evaluations${runId?`?run_id=${encodeURIComponent(runId)}`:""}`);
export interface EvalBatch { run_id:string; run_mode:string; created_at:string; score:number; total:number; }
export const getEvaluationHistory = () => request<EvalBatch[]>("/evaluations/runs");
export const getEvalCases = (documentId?:string) => request<GoldenCase[]>(`/evaluations/cases${documentId?`?document_id=${encodeURIComponent(documentId)}`:""}`);
export const saveEvalCase = (item:GoldenCase) => request<GoldenCase>(`/evaluations/cases/${encodeURIComponent(item.id)}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(item)});
export const deleteEvalCase = (id:string) => request<void>(`/evaluations/cases/${encodeURIComponent(id)}`,{method:"DELETE"});
export interface GoldenCase { id:string; question:string; expected_answer:string; required_facts:string[]; forbidden_facts:string[]; expected_abstained:boolean; expected_document_slug:string|null; expected_relevant_chunk_ids?:string[]; }
export const getDefaultDataset = () => request<{version:string;cases:GoldenCase[]}>("/evaluations/default-dataset");
export const runEvaluation = (cases:GoldenCase[]) => request<EvalReport>("/evaluations/run",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cases})});
/** Create the controlled assignment failure from the latest successful ten-case run. */
export const simulateKnownFailure = () => request<EvalReport>("/evaluations/simulate-known-failure",{method:"POST"});
/** Fetch one document's source text and indexed chunks. */
export const getDocument = (id:string) => request<DocumentDetail>(`/documents/${id}`);
/** Save a new source version and rebuild its chunks and vectors. */
export const updateDocument = (id:string, content:string) => request<DocumentItem>(`/documents/${id}`, {method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({content})});
/** File an internal human-review request for an abstained answer. */
export const requestHumanReview = (data:{request_id:string;conversation_id:string;question:string}) => request<EscalationResponse>("/escalations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
