import { useState } from "react";
import { BookOpen, ChevronDown, X } from "lucide-react";
import { getChunk } from "../lib/chatApi";
import type { Citation } from "../types/chat";

/** Render source details so users can check which policy supported an answer. */
export function CitationList({ citations }: { citations: Citation[] }) {
  const [selected, setSelected] = useState<Citation | null>(null);
  const [chunk, setChunk] = useState<{content:string;document_title:string;section:string|null;version:string}|null>(null);
  const [loading, setLoading] = useState(false);
  async function open(citation: Citation) { setSelected(citation); setChunk(null); setLoading(true); try { setChunk(await getChunk(citation.chunk_id)); } catch { setChunk({content:"Could not load this source chunk.",document_title:citation.policy,section:citation.section,version:citation.version}); } finally { setLoading(false); } }
  if (!citations.length) return null;
  return (
    <details className="citations">
      <summary><BookOpen size={15} /><span>Sources ({citations.length})</span><ChevronDown className="citation-chevron" size={14} /></summary>
      <div className="citation-items">
        {citations.map((citation) => (
          <button className="citation-card citation-button" key={citation.chunk_id} onClick={() => void open(citation)}>
            <div className="citation-title">{citation.policy}</div>
            <div className="citation-meta">{citation.section} · v{citation.version}</div>
            <code title={citation.chunk_id}>chunk {citation.chunk_id.slice(0, 8)}</code>
          </button>
        ))}
      </div>
      {selected && <div className="chunk-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="chunk-modal" role="dialog" aria-modal="true" aria-label="Source chunk" onClick={e => e.stopPropagation()}><header><div><small>SOURCE CHUNK</small><h2>{chunk?.document_title ?? selected.policy}</h2><span>{chunk?.section ?? selected.section} · v{chunk?.version ?? selected.version}</span></div><button aria-label="Close source" className="icon-button" onClick={() => setSelected(null)}><X size={18}/></button></header><div className="chunk-content">{loading ? "Loading source text…" : chunk?.content}</div><code>{selected.chunk_id}</code></section></div>}
    </details>
  );
}
