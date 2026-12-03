import { useEffect, useState } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { FAMILY_CHARACTERS, getPlayerProfile, type PlayerGender } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface StoryIntroScreenProps {
  playerGender: PlayerGender;
  onFinishStory: () => void;
}

interface StoryTurn {
  speaker: "father" | "mother";
  line: string;
}

const STORY_TURNS: StoryTurn[] = [
  {
    speaker: "father",
    line: "Hôm nay cửa hàng nhà mình có rất nhiều đơn hàng cần xử lý. Bố muốn con cùng tham gia giải quyết nhé!",
  },
  {
    speaker: "father",
    line: "Nhưng có một số thông tin chưa đầy đủ. Chúng ta sẽ cần sử dụng kiến thức Toán học để tìm ra đáp án.",
  },
  {
    speaker: "mother",
    line: "Con đừng lo nhé! Cả nhà sẽ cùng đồng hành với con. Cứ bình tĩnh suy nghĩ và thử sức từng nhiệm vụ.",
  },
];

export function StoryIntroScreen({ playerGender, onFinishStory }: StoryIntroScreenProps) {
  const [turnIndex, setTurnIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);

  const currentTurn = STORY_TURNS[turnIndex];
  const fullText = currentTurn.line;
  const isTypingDone = visibleChars >= fullText.length;
  const isLastTurn = turnIndex === STORY_TURNS.length - 1;

  const speakerChar = FAMILY_CHARACTERS[currentTurn.speaker];
  const playerChar = getPlayerProfile(playerGender);

  useEffect(() => {
    setVisibleChars(0);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisibleChars(fullText.length);
      return;
    }

    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 2;
      });
    }, 22);

    return () => window.clearInterval(timer);
  }, [turnIndex, fullText]);

  function handleNext() {
    if (!isTypingDone) {
      setVisibleChars(fullText.length);
      return;
    }
    soundFX.playClick();
    if (!isLastTurn) {
      setTurnIndex((i) => i + 1);
    } else {
      soundFX.playUnlock();
      onFinishStory();
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF4EA] px-4 py-8 sm:px-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-6">
        {/* Scene frame */}
        <div className="overflow-hidden rounded-3xl border border-[#DFCEB8] bg-gradient-to-b from-[#E8F3FA] via-[#FFF8EA] to-[#F3E1C4] p-6 shadow-md sm:p-8">
          <div className="flex items-center justify-between text-xs font-semibold text-[#7A5B43]">
            <span>Cốt truyện mở đầu · Buổi sáng tại cửa hàng gia đình</span>
            <span className="tabular-nums">
              Lời thoại {turnIndex + 1}/{STORY_TURNS.length}
            </span>
          </div>

          {/* Characters on stage */}
          <div className="mt-8 grid grid-cols-3 items-end gap-4 sm:gap-8">
            <div className="flex flex-col items-center">
              <CharacterAvatar
                character={FAMILY_CHARACTERS.father}
                size="lg"
                highlight={currentTurn.speaker === "father"}
                className={currentTurn.speaker === "father" ? "scale-105 transition-transform" : "opacity-80"}
              />
              <span className="mt-2 font-display text-sm font-bold text-[#3E2414]">Bố</span>
            </div>

            <div className="flex flex-col items-center">
              <CharacterAvatar character={playerChar} size="lg" />
              <span className="mt-2 font-display text-sm font-bold text-[#3E2414]">Con</span>
            </div>

            <div className="flex flex-col items-center">
              <CharacterAvatar
                character={FAMILY_CHARACTERS.mother}
                size="lg"
                highlight={currentTurn.speaker === "mother"}
                className={currentTurn.speaker === "mother" ? "scale-105 transition-transform" : "opacity-80"}
              />
              <span className="mt-2 font-display text-sm font-bold text-[#3E2414]">Mẹ</span>
            </div>
          </div>

          {/* Dialogue box */}
          <div
            onClick={handleNext}
            className="mt-8 cursor-pointer rounded-2xl border-2 border-[#C7A983] bg-[#FFFDF9] p-5 shadow-sm transition-colors hover:border-amber-600 sm:p-6"
          >
            <div className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
              <span className="font-display text-base font-bold text-[#4A2E1B]">
                {speakerChar.name}
              </span>
              <span className="text-xs text-[#7A5B43]">· {speakerChar.roleTitle}</span>
            </div>

            <p className="mt-3 min-h-[3.5rem] text-base leading-relaxed text-[#2C1E16] sm:text-lg">
              “{fullText.slice(0, visibleChars)}”
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#7A5B43]">
                {isTypingDone ? "Nhấn nút bên phải để tiếp tục" : "Nhấn vào khung thoại để hiện nhanh"}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 font-display text-sm font-bold text-white shadow-sm hover:bg-[#B45309] min-h-[44px]"
              >
                {isLastTurn && isTypingDone ? "KHÁM PHÁ CỬA HÀNG" : "Tiếp theo"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
