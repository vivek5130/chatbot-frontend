import { BarChart3, FileText, MessageSquarePlus, ShieldCheck, ClipboardCheck } from "lucide-react";
import type { AppTab } from "../types/chat";

interface SidebarProps {
  onNewChat: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

/** Navigation and compact product context for the single-session chat UI. */
export function Sidebar({ onNewChat, activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">I</div><span>IntelliChat<span className="brand-dot">.</span></span></div>
      <button className="new-chat" onClick={onNewChat}><MessageSquarePlus size={17} /> New conversation</button>
      <div className="sidebar-label">WORKSPACE</div>
      <button className={`nav-item ${activeTab === "chat" ? "active" : ""}`} onClick={() => onTabChange("chat")}><MessageSquarePlus size={16} /> Chat</button>
      <button className={`nav-item ${activeTab === "documents" ? "active" : ""}`} onClick={() => onTabChange("documents")}><FileText size={16} /> Documents</button>
      <button className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`} onClick={() => onTabChange("dashboard")}><BarChart3 size={16} /> Dashboard</button>
      <button className={`nav-item ${activeTab === "evaluations" ? "active" : ""}`} onClick={() => onTabChange("evaluations")}><ClipboardCheck size={16} /> Evaluations</button>
      <div className="sidebar-bottom">
        <div className="sidebar-label">KNOWLEDGE BASE</div>
        <div className="knowledge-card"><FileText size={17} /><div><strong>Company handbook</strong><span>Approved policy source</span></div></div>
        <div className="privacy-note"><ShieldCheck size={16} /><span>Answers are grounded in company documents.</span></div>
      </div>
      <div className="profile"><div className="avatar small">JD</div><div><strong>Jordan Davis</strong><span>Team member</span></div><span className="profile-menu">···</span></div>
    </aside>
  );
}
