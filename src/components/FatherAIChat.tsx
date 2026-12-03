import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, Send, Sparkles } from "lucide-react";
import {
  FAMILY_CHARACTERS,
  type ChatMessage,
  type FatherContextInfo,
  type PlayerGender,
} from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { buildFatherFallbackReply } from "../utils/fatherFallback";
import { soundFX } from "../utils/sound";

interface FatherAIChatProps {
  context: FatherContextInfo;
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  quickPrompts?: string[];
}

const DEFAULT_QUICK_PROMPTS = [
  "Con chưa biết bắt đầu từ đâu",
  "Bố kiểm tra giúp con bước này",
  "Tại sao phải thế vào phương trình còn lại?",
];

export function FatherAIChat({
  context,
  playerGender,
  messages,
  aiAvailable,
  onAddMessage,
  onHintUsed,
  quickPrompts = DEFAULT_QUICK_PROMPTS,
}: FatherAIChatProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connectionNotice, setConnectionNotice] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(rawText: string, countAsHint = true) {
    const text = rawText.trim();
    if (!text || loading) return;

    soundFX.playClick();
    setInput("");
    setConnectionNotice(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: Date.now(),
    };
    onAddMessage(userMsg);

    if (countAsHint) {
      onHintUsed();
    }

    setLoading(true);
    try {
      const response = await fetch("/api/father-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionId: context.missionId,
          missionTitle: context.missionTitle,
          problemSummary: context.problemSummary,
          currentStepTitle: context.currentStepTitle,
          currentStepDetail: context.currentStepDetail,
          playerAttempt: context.playerAttempt,
          hintsUsedCount: context.hintsUsedCount,
          playerGender,
          message: text,
          history: messages.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
        source?: "gemini";
        fallbackAvailable?: boolean;
      };

      if (!response.ok || !data.reply) {
        const notice =
          data.error ||
          "Không kết nối được Gemini AI. Bố tạm thời dùng chế độ hướng dẫn dự phòng theo kịch bản.";
        setConnectionNotice(notice);

        const fallbackReply = buildFatherFallbackReply(text, context);
        soundFX.playMessagePop();
        onAddMessage({
          id: `f-${Date.now()}`,
          role: "father",
          text: fallbackReply,
          source: "fallback",
          timestamp: Date.now(),
        });
        return;
      }

      soundFX.playMessagePop();
      onAddMessage({
        id: `f-${Date.now()}`,
        role: "father",
        text: data.reply,
        source: "gemini",
        timestamp: Date.now(),
      });
    } catch {
      setConnectionNotice(
        "Mất kết nối tới máy chủ AI. Đang chuyển sang chế độ hướng dẫn dự phòng theo kịch bản."
      );
      const fallbackReply = buildFatherFallbackReply(text, context);
      soundFX.playMessagePop();
      onAddMessage({
        id: `f-${Date.now()}`,
        role: "father",
        text: fallbackReply,
        source: "fallback",
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      aria-label="Hội thoại với Bố AI"
      className="flex h-full flex-col rounded-2xl border border-[#DFCEB8] bg-[#FFFDF9] shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#EFE3D2] bg-[#EFF7FC] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <CharacterAvatar character={FAMILY_CHARACTERS.father} size="sm" highlight />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-sm font-bold text-[#1E3A5F] truncate">
                Bố · Người đồng hành AI
              </h2>
            </div>
            <p className="text-xs text-[#4A6B8A] truncate">
              {context.currentStepTitle}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-[11px] font-semibold text-[#3B5B7A] flex items-center gap-1">
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{aiAvailable === false ? "Dự phòng" : "Gemini AI"}</span>
        </div>
      </div>

      {/* Honest AI offline / fallback notice */}
      {(aiAvailable === false || connectionNotice) && (
        <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            {connectionNotice ||
              "Chưa kết nối được Gemini API (thiếu GEMINI_API_KEY). Bố đang sử dụng chế độ hướng dẫn dự phòng theo kịch bản."}
          </span>
        </div>
      )}

      {/* Chat message list */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4 min-h-[260px] max-h-[430px] bg-[#FDFBF7]"
      >
        {messages.map((msg) => {
          const isFather = msg.role === "father";
          return (
            <div
              key={msg.id}
              className={`flex ${isFather ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  isFather
                    ? "border border-[#D5E3EE] bg-white text-[#2C1E16]"
                    : "bg-[#4A2E1B] text-white"
                }`}
              >
                <div className="mb-0.5 flex items-center justify-between gap-2 text-[11px] font-semibold opacity-75">
                  <span>{isFather ? "Bố" : "Con"}</span>
                  {isFather && msg.source === "fallback" && (
                    <span>Chế độ dự phòng</span>
                  )}
                </div>
                <div className="whitespace-pre-wrap break-words">{msg.text.replace(/\$/g, "")}</div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#D5E3EE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#4A6B8A]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Bố đang suy nghĩ...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick hint buttons */}
      <div className="border-t border-[#EFE3D2] bg-[#FAF4EA]/70 px-3.5 py-2.5">
        <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-[#6B5340]">
          <Sparkles className="h-3 w-3 text-amber-700" aria-hidden="true" />
          <span>Gợi ý hỏi nhanh:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(prompt, true)}
              className="rounded-lg border border-[#D9C5AD] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4A2E1B] transition-colors hover:border-amber-600 hover:bg-amber-50 disabled:opacity-50 text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input, true);
        }}
        className="flex items-center gap-2 border-t border-[#EFE3D2] bg-white p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi hoặc phép tính để hỏi Bố..."
          maxLength={600}
          disabled={loading}
          className="flex-1 rounded-xl border border-[#D9C5AD] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2C1E16] placeholder:text-[#9C8774] focus:border-amber-600 focus:outline-none min-h-[44px]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#075985] disabled:cursor-not-allowed disabled:bg-stone-300 min-h-[44px] shrink-0"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>GỬI</span>
        </button>
      </form>
    </aside>
  );
}
