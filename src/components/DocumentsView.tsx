import { useEffect, useState } from "react";
import { FileText, LoaderCircle, Pencil, Plus, Save, ShieldAlert, Trash2, X } from "lucide-react";
import { deleteDocument, getDocument, listDocuments, setDocumentActivity, updateDocument, uploadDocument } from "../lib/chatApi";
import type { DocumentDetail, DocumentItem, SecurityFinding } from "../types/chat";

/** Manage the documents available to policy search. */
export function DocumentsView() {
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState("");
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<DocumentDetail | null>(null);
  const [content, setContent] = useState("");

  async function refresh() {
    setItems(await listDocuments());
  }

  useEffect(() => {
    void refresh().catch((caught: Error) => setError(caught.message)).finally(() => setLoading(false));
  }, []);

  async function add(file?: File) {
    if (!file) return;
    setBusy(true);
    setActivity("Uploading and indexing document…");
    setError("");
    setNotice("");
    try {
      const uploaded = await uploadDocument(file);
      await refresh();
      setNotice(uploaded.security_findings?.length
        ? `Added ${uploaded.title}. Some text needs review; details are shown below.`
        : `Added ${uploaded.title}. It is ready to search.`);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
      setActivity("");
    }
  }

  async function toggleActivity(document: DocumentItem) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const active = document.status !== "published";
      const { status } = await setDocumentActivity(document.id, active);
      setItems(current => current.map(item => item.id === document.id ? { ...item, status } : item));
      setNotice(`${document.title} is now ${active ? "included in" : "excluded from"} searches for new answers.`);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(document: DocumentItem) {
    if (!window.confirm(`Remove “${document.title}” from the searchable library?`)) return;
    setBusy(true);
    setActivity("Removing document…");
    setError("");
    try {
      await deleteDocument(document.id);
      await refresh();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
      setActivity("");
    }
  }

  async function open(document: DocumentItem) {
    setError("");
    setOpeningId(document.id);
    try {
      const detail = await getDocument(document.id);
      setEditing(detail);
      setContent(detail.content);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setOpeningId(null);
    }
  }

  async function save() {
    if (!editing) return;
    setBusy(true);
    setActivity("Saving changes and updating search…");
    setError("");
    setNotice("");
    try {
      const updated = await updateDocument(editing.id, content);
      await refresh();
      setEditing(null);
      setNotice(updated.security_findings?.length
        ? "Saved. Some text needs review; the document was re-indexed."
        : "Saved and re-indexed. The document is ready to search.");
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
      setActivity("");
    }
  }

  return (
    <section className="tool-view">
      <div className="view-heading">
        <div><h1>Documents</h1><p>Add and review the sources IntelliChat uses to answer policy questions.</p></div>
        <label className="primary-action upload-action">
          <Plus size={18} /> Add document
          <input type="file" accept=".md,.txt,.pdf,.docx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} onChange={(event) => { void add(event.target.files?.[0]); event.target.value = ""; }} />
        </label>
      </div>

      {error && <div className="error-banner" role="alert">{error}</div>}
      {notice && <div className="security-notice" role="status"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}><X size={17} /></button></div>}
      {activity && <p className="inline-loading" role="status"><LoaderCircle size={19} className="loading-spinner" /> {activity}</p>}

      <div className="document-list" aria-busy={loading || busy}>
        {loading && <div className="document-loading" role="status"><LoaderCircle size={22} className="loading-spinner" /><span>Loading your documents…</span><small>Getting the searchable library ready</small></div>}
        {items.map((document) => (
          <article className="document-row-wrap" key={document.id}>
            <div className="document-row">
              <div className="document-icon"><FileText size={20} /></div>
              <div className="document-info"><strong>{document.title}</strong><span>{document.chunks} searchable {document.chunks === 1 ? "section" : "sections"}</span></div>
              <label className="document-activity" title="Include this document in searches for new answers">
                <input type="checkbox" role="switch" aria-label={`Use ${document.title} for answers`}
                  checked={document.status === "published"} disabled={busy || openingId !== null}
                  onChange={() => void toggleActivity(document)} />
                {document.status === "published" ? "Active" : "Inactive"}
              </label>
              <button className="icon-button" aria-label={openingId === document.id ? `Loading ${document.title}` : `View or edit ${document.title}`} title={openingId === document.id ? "Loading document" : "View or edit"} disabled={busy || openingId !== null} onClick={() => void open(document)}>{openingId === document.id ? <LoaderCircle size={18} className="loading-spinner" /> : <Pencil size={18} />}</button>
              <button className="icon-button danger" aria-label={`Remove ${document.title}`} title="Remove document" disabled={busy || openingId !== null} onClick={() => void remove(document)}><Trash2 size={18} /></button>
            </div>
            {document.security_findings?.length > 0 && <SecurityWarning findings={document.security_findings} />}
          </article>
        ))}
        {!loading && !items.length && !error && <div className="empty-card"><FileText size={22} /><strong>No documents yet</strong><span>Add a PDF, DOCX, Markdown, or text file to get started.</span></div>}
      </div>

      <p className="view-footnote">Scanned PDFs need OCR before upload. Text inside Word tables and images is not extracted yet.</p>

      {editing && (
        <div className="chunk-backdrop" onClick={() => setEditing(null)}>
          <section className="doc-editor" role="dialog" aria-modal="true" aria-label={`Edit ${editing.title}`} onClick={(event) => event.stopPropagation()}>
            <header>
              <div><p className="modal-kicker">Document editor</p><h2>{editing.title}</h2></div>
              <button className="icon-button" aria-label="Close editor" onClick={() => setEditing(null)}><X size={20} /></button>
            </header>
            {editing.security_findings?.length > 0 && <SecurityWarning findings={editing.security_findings} />}
            <div className="doc-editor-grid">
              <div><label htmlFor="source-text">Source text</label><textarea id="source-text" value={content} onChange={(event) => setContent(event.target.value)} /></div>
              <div><span className="field-label">Searchable sections <span>{editing.chunks.length}</span></span><div className="chunk-preview-list">{editing.chunks.map((chunk) => <article key={chunk.chunk_id}><strong>Section {chunk.ordinal + 1}{chunk.section ? ` · ${chunk.section}` : ""}</strong><p>{chunk.content}</p></article>)}</div></div>
            </div>
            <footer><span>Saving updates the searchable sections.</span><button className="primary-action" disabled={busy || !content.trim()} onClick={() => void save()}>{busy ? <LoaderCircle size={17} className="loading-spinner" /> : <Save size={17} />} {busy ? "Saving…" : "Save changes"}</button></footer>
          </section>
        </div>
      )}
    </section>
  );
}

function SecurityWarning({ findings }: { findings: SecurityFinding[] }) {
  const detail = findings.map((finding) => describeFinding(finding)).join(" · ");
  return <div className="document-security-detail"><ShieldAlert size={18} /><div><strong>Some text may read like an instruction to the assistant.</strong><span>{detail}. It is flagged for review and remains available in the source.</span></div></div>;
}

function describeFinding(finding: SecurityFinding) {
  const label = finding.code.replaceAll("_", " ");
  if (!finding.lines.length) return label;
  return `${label} · line${finding.lines.length === 1 ? "" : "s"} ${finding.lines.join(", ")}`;
}
