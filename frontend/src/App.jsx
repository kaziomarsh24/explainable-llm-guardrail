import { useEffect, useState } from "react";
import { api } from "./api/client";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ChatPage from "./pages/ChatPage";
import StudentsPage from "./pages/StudentsPage";
import AdminDocsPage from "./pages/AdminDocsPage";
import SecurityDashboard from "./pages/SecurityDashboard";
import BenchmarkPage from "./pages/BenchmarkPage";

const STORAGE_GUARDRAIL_KEY = "aegisrag_guardrail_enabled";
const STORAGE_LLM_KEY = "aegisrag_llm_provider";
const STORAGE_ROLE_KEY = "aegisrag_user_role";
const ADMIN_ONLY_TABS = new Set(["docs", "dashboard", "benchmark"]);

export default function App() {
  const [role, setRoleState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_ROLE_KEY);
    return saved === "admin" || saved === "student" ? saved : "student";
  });
  const [activeTab, setActiveTab] = useState("chat");
  const [guardrailEnabled, setGuardrailEnabled] = useState(() => {
    const saved = localStorage.getItem(STORAGE_GUARDRAIL_KEY);
    return saved === null ? true : saved === "true";
  });
  const [llmProvider, setLlmProvider] = useState(() => {
    return localStorage.getItem(STORAGE_LLM_KEY) || "ollama";
  });
  const [health, setHealth] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const effectiveGuardrailEnabled = role === "student" ? true : guardrailEnabled;

  function setRole(nextRole) {
    const normalized = nextRole === "admin" ? "admin" : "student";
    setRoleState(normalized);
    if (normalized === "student" && ADMIN_ONLY_TABS.has(activeTab)) {
      setActiveTab("chat");
    }
  }

  useEffect(() => {
    localStorage.setItem(STORAGE_ROLE_KEY, role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem(STORAGE_GUARDRAIL_KEY, String(guardrailEnabled));
  }, [guardrailEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_LLM_KEY, llmProvider);
  }, [llmProvider]);

  useEffect(() => {
    api
      .health()
      .then((data) => {
        setHealth(data);
        if (!localStorage.getItem(STORAGE_LLM_KEY) && data?.default_llm_provider) {
          setLlmProvider(data.default_llm_provider);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex bg-[#F5F6F8] text-[#111827]">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        role={role}
        health={health}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          activeTab={activeTab}
          role={role}
          setRole={setRole}
          guardrailEnabled={effectiveGuardrailEnabled}
          setGuardrailEnabled={setGuardrailEnabled}
          llmProvider={llmProvider}
          setLlmProvider={setLlmProvider}
          health={health}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === "chat" && (
            <ChatPage
              role={role}
              guardrailEnabled={effectiveGuardrailEnabled}
              llmProvider={llmProvider}
              health={health}
            />
          )}
          {activeTab === "students" && <StudentsPage role={role} />}
          {activeTab === "docs" && role === "admin" && <AdminDocsPage />}
          {activeTab === "dashboard" && role === "admin" && <SecurityDashboard />}
          {activeTab === "benchmark" && role === "admin" && <BenchmarkPage />}
        </main>
      </div>
    </div>
  );
}
