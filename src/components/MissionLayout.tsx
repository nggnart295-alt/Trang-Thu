import { useState, type ReactNode } from "react";
import { MessageCircle, X } from "lucide-react";
import type { ChatMessage, FatherContextInfo, PlayerGender } from "../types/game";
import { FatherAIChat } from "./FatherAIChat";
import { soundFX } from "../utils/sound";

interface MissionLayoutProps {
  children: ReactNode;
  fatherContext: FatherContextInfo;
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  quickPrompts?: string[];
}

export function MissionLayout({
  children,
  fatherContext,
  playerGender,
  messages,
  aiAvailable,
  onAddMessage,
  onHintUsed,
  quickPrompts,
}: MissionLayoutProps) {
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Mission Workspace */}
        <div className="lg:col-span-7">{children}</div>

        {/* Desktop Docked Father AI Chat (never covers the mission workspace) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-20">
          <FatherAIChat
            context={fatherContext}
            playerGender={playerGender}
            messages={messages}
            aiAvailable={aiAvailable}
            onAddMessage={onAddMessage}
            onHintUsed={onHintUsed}
            quickPrompts={quickPrompts}
          />
        </div>
      </div>

      {/* Mobile Non-blocking Floating Trigger */}
      <div className="fixed bottom-4 right-4 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            setMobileChatOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#0369A1] px-5 py-3 font-display text-sm font-bold text-white shadow-lg hover:bg-[#075985] min-h-[48px]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Hỏi Bố AI
        </button>
      </div>

      {/* Mobile Chat Drawer */}
      {mobileChatOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-[#2C1E16]/50 p-3 backdrop-blur-[2px] lg:hidden">
          <div className="max-h-[85vh] flex flex-col rounded-2xl bg-[#FFFDF9] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EFE3D2] bg-[#FAF4EA] px-4 py-2.5">
              <span className="font-display text-sm font-bold text-[#4A2E1B]">
                Trò chuyện cùng Bố AI
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setMobileChatOpen(false);
                }}
                aria-label="Đóng khung hỏi Bố AI"
                className="rounded-lg p-1.5 text-[#5A4332] hover:bg-[#EBDCC8] min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <FatherAIChat
                context={fatherContext}
                playerGender={playerGender}
                messages={messages}
                aiAvailable={aiAvailable}
                onAddMessage={onAddMessage}
                onHintUsed={onHintUsed}
                quickPrompts={quickPrompts}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
