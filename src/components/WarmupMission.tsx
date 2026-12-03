import { useState } from "react";
import { ArrowRight, CheckCircle2, MessageSquare, Search } from "lucide-react";
import { motion } from "motion/react";
import { FAMILY_CHARACTERS } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface WarmupMissionProps {
  alreadyCompleted: boolean;
  onComplete: (scoreEarned: number) => void;
}

const FAMILY_GREETINGS: Array<{
  id: "father" | "mother" | "sister" | "grandma";
  line: string;
}> = [
  {
    id: "father",
    line: "Chào con! Bố đã chuẩn bị sổ đơn hàng rồi. Con thử tìm xem 3 món đồ chuẩn bị trong phòng này đang nằm ở đâu nhé!",
  },
  {
    id: "mother",
    line: "Mẹ để chiếc cân đồng ở góc bếp đấy, lát nữa mình sẽ dùng nó kiểm tra nguyên liệu!",
  },
  {
    id: "sister",
    line: "Hộp quà mẫu của chị vừa cột nơ xong, em thấy trên kệ gỗ không?",
  },
  {
    id: "grandma",
    line: "Tìm đủ đồ chuẩn bị và hỏi thăm cả nhà xong là mình bắt đầu hành trình ngay cháu nhé!",
  },
];

interface RoomHotspot {
  id: "notebook" | "scale" | "giftbox";
  title: string;
  clue: string;
  xPercent: string;
  yPercent: string;
}

const ROOM_HOTSPOTS: RoomHotspot[] = [
  {
    id: "notebook",
    title: "Sổ ghi đơn hàng",
    clue: "Tìm thấy Sổ đơn hàng của Bố! Ghi đầy đủ số bánh ngọt và tiền hàng ngày hội.",
    xPercent: "left-[16%] top-[44%]",
    yPercent: "",
  },
  {
    id: "scale",
    title: "Cân bột của Mẹ",
    clue: "Tìm thấy Cân đĩa của Mẹ! Dụng cụ kiểm tra các túi nguyên liệu 2 kg và 4 kg.",
    xPercent: "left-[48%] top-[28%]",
    yPercent: "",
  },
  {
    id: "giftbox",
    title: "Hộp quà mẫu của Chị",
    clue: "Tìm thấy Hộp quà mẫu! Dùng để tính doanh thu hộp quà 40k và 60k.",
    xPercent: "left-[76%] top-[46%]",
    yPercent: "",
  },
];

export function WarmupMission({ alreadyCompleted, onComplete }: WarmupMissionProps) {
  const [visitedNpc, setVisitedNpc] = useState<string[]>([]);
  const [foundItems, setFoundItems] = useState<string[]>([]);
  const [activeSpeech, setActiveSpeech] = useState<{
    title: string;
    text: string;
  }>({
    title: "Nhiệm vụ khởi động",
    text: "Hãy tìm 3 món đồ chuẩn bị (Sổ đơn hàng, Cân bột, Hộp quà) đang đặt trong căn phòng và nhấn trò chuyện với gia đình nhé!",
  });

  function visitNpc(id: "father" | "mother" | "sister" | "grandma", line: string) {
    soundFX.playMessagePop();
    if (!visitedNpc.includes(id)) {
      setVisitedNpc((prev) => [...prev, id]);
    }
    setActiveSpeech({
      title: FAMILY_CHARACTERS[id].name,
      text: line,
    });
  }

  function collectHotspot(item: RoomHotspot) {
    if (!foundItems.includes(item.id)) {
      soundFX.playSuccess();
      setFoundItems((prev) => [...prev, item.id]);
    } else {
      soundFX.playClick();
    }
    setActiveSpeech({
      title: `Đã tìm thấy: ${item.title}`,
      text: item.clue,
    });
  }

  const readyToAdvance = (foundItems.length >= 3 && visitedNpc.length >= 1) || alreadyCompleted;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
      <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE3D2] pb-4">
          <div>
            <div className="text-xs font-bold text-[#8A5A32]">
              Màn 1 · Khu vực gia đình · +50 điểm
            </div>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-[#3E2414]">
              Khởi động – Chuẩn bị Ngày hội gia đình
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-[#4A2E1B] tabular-nums">
            <span>Đồ vật đã tìm: {foundItems.length}/3</span>
            <span aria-hidden="true">·</span>
            <span>Hỏi thăm: {visitedNpc.length}/4</span>
          </div>
        </div>

        {/* Interactive 2D Illustrated Room Scene with Hidden/Clickable Props */}
        <div className="relative mt-5 overflow-hidden rounded-2xl border-2 border-[#C7A983] bg-gradient-to-b from-[#FFF4DD] via-[#F9EAD2] to-[#E6CA9E] h-64 sm:h-72 select-none">
          {/* Room architecture SVG backdrop */}
          <svg
            viewBox="0 0 800 320"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Window with festival bunting */}
            <rect x="310" y="24" width="180" height="105" rx="10" fill="#DCEEF9" stroke="#8B5E3C" strokeWidth="6" />
            <line x1="400" y1="24" x2="400" y2="129" stroke="#8B5E3C" strokeWidth="4" />
            <line x1="310" y1="76" x2="490" y2="76" stroke="#8B5E3C" strokeWidth="4" />
            {/* Wooden floor */}
            <rect x="0" y="210" width="800" height="110" fill="#D5AF80" />
            <line x1="0" y1="210" x2="800" y2="210" stroke="#9A6D43" strokeWidth="4" />
            {/* Left Desk */}
            <rect x="55" y="168" width="175" height="65" rx="6" fill="#8B5E3C" />
            <rect x="45" y="160" width="195" height="14" rx="4" fill="#6F472B" />
            {/* Center Kitchen Shelf */}
            <rect x="315" y="155" width="170" height="14" rx="4" fill="#7A4F30" />
            {/* Right Gift Shelf */}
            <rect x="565" y="168" width="180" height="65" rx="6" fill="#8B5E3C" />
            <rect x="555" y="160" width="200" height="14" rx="4" fill="#6F472B" />
          </svg>

          {/* Top Room Clue Banner */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-3 text-xs font-bold text-[#5C3D2E]">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/85 px-2.5 py-1 shadow-2xs">
              <Search className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              Nhấn trực tiếp vào 3 đồ vật trong phòng để thu thập!
            </span>
          </div>

          {/* 3 Interactive Clickable Room Items */}
          {ROOM_HOTSPOTS.map((item) => {
            const isFound = foundItems.includes(item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => collectHotspot(item)}
                className={`absolute ${item.xPercent} -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1 rounded-2xl border-2 px-3 py-2 shadow-md transition-colors ${
                  isFound
                    ? "border-emerald-600 bg-emerald-50/95 text-emerald-900"
                    : "border-amber-500 bg-white/95 text-[#3E2414] hover:bg-amber-50"
                }`}
              >
                {item.id === "notebook" && (
                  <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
                    <rect x="6" y="4" width="24" height="28" rx="3" fill="#0369A1" />
                    <rect x="10" y="9" width="16" height="4" rx="1" fill="#FDE68A" />
                    <line x1="10" y1="18" x2="25" y2="18" stroke="#FFF" strokeWidth="2" />
                    <line x1="10" y1="24" x2="21" y2="24" stroke="#FFF" strokeWidth="2" />
                  </svg>
                )}
                {item.id === "scale" && (
                  <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
                    <path d="M18 6 V28 M10 28 H26 M7 14 H29" stroke="#5C3D2E" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="9" cy="20" r="4" fill="#D97706" />
                    <circle cx="27" cy="20" r="4" fill="#2E7D5B" />
                  </svg>
                )}
                {item.id === "giftbox" && (
                  <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
                    <rect x="6" y="12" width="24" height="19" rx="3" fill="#EA580C" />
                    <rect x="4" y="9" width="28" height="6" rx="2" fill="#F59E0B" />
                    <rect x="16" y="9" width="4" height="22" fill="#FEF3C7" />
                  </svg>
                )}
                <span className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
                  {isFound && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />}
                  {item.title}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active dialogue box */}
        <div className="mt-4 rounded-2xl border border-amber-300 bg-[#FFF8EB] p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#4A2E1B]">
            <MessageSquare className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <span>{activeSpeech.title}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#2C1E16] sm:text-base">
            “{activeSpeech.text}”
          </p>
        </div>

        {/* Clickable Family NPCs */}
        <div className="mt-5">
          <h2 className="font-display text-sm font-bold text-[#4A2E1B]">
            Nhấn trò chuyện với các thành viên trong nhà:
          </h2>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FAMILY_GREETINGS.map((item) => {
              const char = FAMILY_CHARACTERS[item.id];
              const isVisited = visitedNpc.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => visitNpc(item.id, item.line)}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-all min-h-[72px] ${
                    isVisited
                      ? "border-emerald-600/60 bg-emerald-50/40"
                      : "border-[#E4D5C1] bg-white hover:border-amber-500"
                  }`}
                >
                  <CharacterAvatar character={char} size="sm" highlight={isVisited} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-sm font-bold text-[#2C1E16]">
                        {char.name}
                      </span>
                      {isVisited && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-[#6B5340] line-clamp-1">
                      Nhấn để nghe dặn dò
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Complete Màn 1 CTA */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#EFE3D2] pt-4 sm:flex-row sm:items-center">
          <div className="text-sm text-[#5A4332]">
            {readyToAdvance
              ? "Tuyệt vời! Con đã thu thập đủ 3 món đồ và sẵn sàng vào Góc học tập cùng Bố."
              : "Thu thập đủ 3 đồ vật trong phòng và hỏi thăm ít nhất 1 người nhà để mở Góc học tập."}
          </div>
          <button
            type="button"
            disabled={!readyToAdvance}
            onClick={() => {
              soundFX.playSuccess();
              onComplete(50);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold min-h-[44px] whitespace-nowrap ${
              readyToAdvance
                ? "bg-[#2E7D5B] text-white hover:bg-[#236347]"
                : "cursor-not-allowed bg-[#DFD3C3] text-[#7A6A5C]"
            }`}
          >
            Hoàn thành &amp; Vào Góc học tập
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
