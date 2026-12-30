import { BarChart3, ClipboardCheck, FileText, MessageSquare, Plus } from "lucide-react";
import type { AppTab } from "../types/chat";

interface SidebarProps {
  onNewChat: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const navItems = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "dashboard", label: "Usage overview", icon: BarChart3 },
  { id: "evaluations", label: "Evaluations", icon: ClipboardCheck },
] as const;

/** Main workspace navigation for desktop layouts. */
export function Sidebar({ onNewChat, activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <a className="brand" href="/" onClick={(event) => { event.preventDefault(); onTabChange("chat"); }} aria-label="IntelliChat home">
        <span className="brand-mark">I</span><span>IntelliChat</span>
      </a>
      <button className="new-chat" type="button" onClick={onNewChat}><Plus size={18} /> New chat</button>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" className={`nav-item ${activeTab === id ? "active" : ""}`} aria-current={activeTab === id ? "page" : undefined} onClick={() => onTabChange(id)}>
            <Icon size={19} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
