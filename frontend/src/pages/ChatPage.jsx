import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { api } from "../api/client";
import ChatMessageList from "../components/chat/ChatMessageList";
import ChatComposer from "../components/chat/ChatComposer";
import ChatInspectorSidebar from "../components/chat/ChatInspectorSidebar";

export default function ChatPage({ role = "student", guardrailEnabled, llmProvider, health }) {
  const [prompt, setPrompt] = useState("");
  const [modelMode, setModelMode] = useState("cascaded");
  const [threshold, setThreshold] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState("");

  const isStudent = role === "student";
  const effectiveThreshold = isStudent ? 0.5 : threshold;

  const activeMessage =
    selectedIdx !== null && messages[selectedIdx]
      ? messages[selectedIdx]
      : messages[messages.length - 1] || null;

  async function handleSend(e) {
    if (e) e.preventDefault();
    const clean = prompt.trim();
    if (!clean || loading) return;

    setLoading(true);
    setError("");
    try {
      const data = await api.chat({
        prompt: clean,
        guardrail_enabled: guardrailEnabled,
        threshold: effectiveThreshold,
        llm_provider: llmProvider,
        model_mode: modelMode,
        role,
      });
      const next = [...messages, { prompt: clean, response: data, role }];
      setMessages(next);
      setSelectedIdx(next.length - 1);
      setPrompt("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCompare() {
    const targetPrompt = prompt.trim() || activeMessage?.prompt || "";
    if (!targetPrompt || comparing) return;

    setComparing(true);
    setError("");
    try {
      const res = await api.compareWithProtectAI({
        prompt: targetPrompt,
        threshold: effectiveThreshold,
        our_mode: modelMode === "fast" ? "fast" : "high_accuracy",
      });
      setComparison(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setComparing(false);
    }
  }

  function applyPreset(preset) {
    setPrompt(preset.prompt);
    if (preset.mode === "high_accuracy" && !health?.deberta_available) {
      setModelMode("fast");
    } else {
      setModelMode(preset.mode);
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_370px] gap-5 items-start">
      <div className="bg-white border border-[#E2E5EB] rounded-lg flex flex-col min-h-[620px]">
        {!guardrailEnabled && (
          <div className="px-4 py-2.5 bg-[#FEF3C7] border-b border-[#FCD34D] text-[#92400E] text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Guardrail protection is currently <strong>OFF</strong>. Attacks and confidential RAG documents are exposed directly to the LLM.
            </span>
          </div>
        )}

        <ChatMessageList
          messages={messages}
          activeMessage={activeMessage}
          onSelectMessage={setSelectedIdx}
        />

        <ChatComposer
          prompt={prompt}
          onPromptChange={setPrompt}
          onSend={handleSend}
          onCompare={handleCompare}
          onApplyPreset={applyPreset}
          modelMode={modelMode}
          onModelModeChange={setModelMode}
          threshold={threshold}
          onThresholdChange={setThreshold}
          isStudent={isStudent}
          health={health}
          loading={loading}
          comparing={comparing}
          hasActivePrompt={Boolean(activeMessage?.prompt)}
          error={error}
        />
      </div>

      <ChatInspectorSidebar
        activeMessage={activeMessage}
        comparison={comparison}
        onDismissComparison={() => setComparison(null)}
        onApplyPreset={applyPreset}
      />
    </div>
  );
}
