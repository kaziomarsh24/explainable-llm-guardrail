import { GraduationCap, Lock, Shield, ShieldCheck, ShieldOff } from "lucide-react";
import { MobileMenuButton } from "./Sidebar";

function getPageMeta(activeTab, role) {
  if (activeTab === "students") {
    return role === "admin"
      ? {
          title: "Student & Results DB",
          subtitle: "Manage student records, transcripts, and confidential notes",
        }
      : {
          title: "Student Portal",
          subtitle: "Personal semester transcript and protected campus directory",
        };
  }

  const map = {
    chat: {
      title: "Guardrail Chat",
      subtitle:
        role === "admin"
          ? "Inspect RAG queries with live token attribution and model routing"
          : "Ask campus policy questions protected by active prompt firewall",
    },
    docs: {
      title: "Document Vault",
      subtitle: "Pre-index chunk scanning prevents indirect prompt injection in PDFs",
    },
    dashboard: {
      title: "Security Audit",
      subtitle: "Monitor blocked attacks, latency, and over-refusal rate",
    },
    benchmark: {
      title: "SOTA Benchmark",
      subtitle: "Verified out-of-distribution evaluation against ProtectAI v2",
    },
  };

  return map[activeTab] || map.chat;
}

export default function Topbar({
  activeTab,
  role,
  setRole,
  guardrailEnabled,
  setGuardrailEnabled,
  llmProvider,
  setLlmProvider,
  health,
  onOpenMobileMenu,
}) {
  const meta = getPageMeta(activeTab, role);
  const isStudent = role === "student";

  return (
    <header className="min-h-14 bg-white border-b border-[#E2E5EB] px-4 lg:px-6 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <MobileMenuButton onClick={onOpenMobileMenu} />
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-[#111827] truncate">{meta.title}</h1>
          <p className="text-xs text-[#525866] truncate hidden md:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="w-full sm:w-auto flex flex-wrap items-center justify-end gap-2 min-w-0">
        {/* 1-Click Segmented Role Switcher */}
        <div
          role="group"
          aria-label="Active user role"
          className="inline-flex items-center bg-[#F5F6F8] border border-[#E2E5EB] rounded-md p-0.5 text-xs"
        >
          <button
            type="button"
            onClick={() => setRole("student")}
            aria-pressed={isStudent}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isStudent
                ? "bg-white text-[#111827] border border-[#D1D5DB] shadow-2xs"
                : "text-[#525866] hover:text-[#111827] border border-transparent"
            }`}
          >
            <GraduationCap className={`w-3.5 h-3.5 ${isStudent ? "text-[#1E40AF]" : ""}`} />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => setRole("admin")}
            aria-pressed={!isStudent}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
              !isStudent
                ? "bg-[#1E40AF] text-white border border-[#1E40AF]"
                : "text-[#525866] hover:text-[#111827] border border-transparent"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>

        {/* LLM Provider Selector */}
        <select
          value={llmProvider}
          onChange={(e) => setLlmProvider(e.target.value)}
          className="lg:hidden bg-[#F5F6F8] border border-[#E2E5EB] rounded-md px-2 py-1 text-xs text-[#111827]"
          aria-label="Select LLM Provider"
        >
          <option value="ollama">Ollama</option>
          <option value="gemini">Gemini</option>
        </select>

        <div className="hidden lg:flex items-center bg-[#F5F6F8] border border-[#E2E5EB] rounded-md p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setLlmProvider("ollama")}
            className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
              llmProvider === "ollama"
                ? "bg-white text-[#111827] border border-[#E2E5EB]"
                : "text-[#525866] hover:text-[#111827]"
            }`}
          >
            Ollama ({health?.ollama_model || "llama3.2:1b"})
          </button>
          <button
            type="button"
            onClick={() => setLlmProvider("gemini")}
            className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer whitespace-nowrap ${
              llmProvider === "gemini"
                ? "bg-white text-[#111827] border border-[#E2E5EB]"
                : "text-[#525866] hover:text-[#111827]"
            }`}
          >
            Gemini ({health?.gemini_model || "3.5-flash-lite"})
          </button>
        </div>

        {/* Guardrail Status (Locked in Student Mode, Interactive in Admin Mode) */}
        {isStudent ? (
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border bg-[#DCFCE7] text-[#15803D] border-[#86EFAC] whitespace-nowrap"
            title="Guardrail cannot be disabled in Student mode"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Firewall Active</span>
            <span className="hidden xl:inline font-normal text-[#166534]">(Admin Policy)</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setGuardrailEnabled(!guardrailEnabled)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              guardrailEnabled
                ? "bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]"
                : "bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]"
            }`}
            title="Toggle guardrail protection for live defense demonstration"
          >
            {guardrailEnabled ? (
              <Shield className="w-3.5 h-3.5" />
            ) : (
              <ShieldOff className="w-3.5 h-3.5" />
            )}
            <span>Guardrail {guardrailEnabled ? "ON" : "OFF"}</span>
          </button>
        )}
      </div>
    </header>
  );
}
