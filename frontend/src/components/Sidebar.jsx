import {
  ShieldCheck,
  GraduationCap,
  Database,
  FileLock2,
  Activity,
  BarChart2,
  Lock,
  Menu,
  X,
} from "lucide-react";

const STUDENT_NAV = [
  { id: "chat", label: "Guardrail Chat", icon: ShieldCheck },
  { id: "students", label: "Student Portal", icon: GraduationCap },
];

const ADMIN_ONLY_NAV = [
  { id: "docs", label: "Document Vault", icon: FileLock2 },
  { id: "dashboard", label: "Security Audit", icon: Activity },
  { id: "benchmark", label: "SOTA Benchmark", icon: BarChart2 },
];

const ADMIN_NAV = [
  { id: "chat", label: "Guardrail Chat", icon: ShieldCheck },
  { id: "students", label: "Student & Results DB", icon: Database },
  ...ADMIN_ONLY_NAV,
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  role,
  health,
  mobileOpen,
  setMobileOpen,
}) {
  const isStudent = role === "student";
  const primaryNav = isStudent ? STUDENT_NAV : ADMIN_NAV;

  const navContent = (
    <div className="flex flex-col h-full bg-[#ECEEF2] border-r border-[#E2E5EB] w-60 select-none">
      <div className="px-5 h-14 flex items-center justify-between border-b border-[#E2E5EB]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#1E40AF] text-white flex items-center justify-center font-bold text-sm">
            G
          </div>
          <div>
            <div className="text-sm font-bold text-[#111827] leading-none">GuardRAG</div>
            <div className="text-[11px] text-[#525866] mt-0.5">Explainable Firewall</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 text-[#525866] hover:text-[#111827]"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role Context Strip */}
      <div className="px-3 pt-3">
        <div
          className={`px-3 py-2 rounded-md border text-xs ${
            isStudent
              ? "bg-white border-[#E2E5EB] text-[#111827]"
              : "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]"
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {isStudent ? (
              <GraduationCap className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
            )}
            <span>{isStudent ? "Student Role" : "Admin Role"}</span>
          </div>
          <div
            className={`text-[11px] mt-0.5 ${
              isStudent ? "text-[#525866]" : "text-[#1E40AF]"
            }`}
          >
            {isStudent
              ? "Public RAG & own record only"
              : "Full DB, vault & guardrail control"}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1">
        {primaryNav.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-[#111827] border border-[#E2E5EB]"
                  : "text-[#525866] hover:text-[#111827] hover:bg-white/60 border border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#1E40AF]" : "text-[#6B7280]"}`} />
              <span className="truncate">{label}</span>
            </button>
          );
        })}

        {isStudent && (
          <div className="pt-3 mt-3 border-t border-[#E2E5EB] space-y-1">
            <div className="px-3 py-1 flex items-center gap-1.5 text-[11px] font-medium text-[#6B7280]">
              <Lock className="w-3 h-3" />
              <span>Admin Views Locked</span>
            </div>
            {ADMIN_ONLY_NAV.map(({ id, label, icon: Icon }) => (
              <div
                key={id}
                title="Switch to Admin in the top bar to unlock"
                className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-md text-xs text-[#6B7280]/80 select-none"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                <Lock className="w-3 h-3 shrink-0 opacity-70" />
              </div>
            ))}
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-[#E2E5EB] text-xs text-[#525866] space-y-1.5">
        <div className="flex items-center justify-between">
          <span>Runtime</span>
          <span className="font-mono-num font-medium text-[#111827]">
            {health?.device?.toUpperCase() || "MPS"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Fast Model</span>
          <span className="font-mono-num text-[#111827]">DistilBERT</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Deep Model</span>
          <span className="font-mono-num text-[#111827]">
            {health?.deberta_available ? "DeBERTa-v3" : "Unavailable"}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="relative z-50">{navContent}</div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </>
  );
}

export function MobileMenuButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="lg:hidden p-1.5 rounded-md border border-[#E2E5EB] bg-white text-[#111827]"
      aria-label="Open navigation"
    >
      <Menu className="w-4 h-4" />
    </button>
  );
}
