import { Award, BookOpen, Map, RotateCcw } from "lucide-react";
import { ConfettiBurst } from "./GameEffects";
import {
  FAMILY_CHARACTERS,
  getPlayerProfile,
  type MissionKey,
  type MissionProgress,
  type PlayerGender,
} from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface SummaryScreenProps {
  playerGender: PlayerGender;
  progress: Record<MissionKey, MissionProgress>;
  totalScore: number;
  onReviewKnowledge: () => void;
  onReplayMission: () => void;
  onBackToMap: () => void;
}

const FAMILY_CONGRATS: Array<{
  role: "father" | "mother" | "sister" | "grandma";
  line: string;
}> = [
  {
    role: "father",
    line: "Hôm nay con đã vận dụng phương pháp thế để giải quyết những tình huống thực tế. Bố rất vui vì con đã biết tự suy nghĩ, thử nghiệm và kiểm tra kết quả.",
  },
  {
    role: "mother",
    line: "Mỗi lần gặp khó khăn, con đều cố gắng tìm cách giải quyết. Đó là điều rất đáng quý.",
  },
  {
    role: "sister",
    line: "Lần sau chị sẽ chuẩn bị những thử thách khó hơn nhé!",
  },
  {
    role: "grandma",
    line: "Cả nhà cùng cố gắng thì việc gì cũng có thể giải quyết được!",
  },
];

export function SummaryScreen({
  playerGender,
  progress,
  totalScore,
  onReviewKnowledge,
  onReplayMission,
  onBackToMap,
}: SummaryScreenProps) {
  const player = getPlayerProfile(playerGender);
  const keys = Object.keys(progress) as MissionKey[];
  const completedMissions = keys.filter((k) => progress[k].completed).length;
  const totalCorrect = keys.reduce((acc, k) => acc + progress[k].correctCount, 0);
  const totalHints = keys.reduce((acc, k) => acc + progress[k].hintsUsed, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <ConfettiBurst trigger={true} />
      {/* Badge & Celebration Header */}
      <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#FFF8E4] to-[#FFFDF9] p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          {/* Custom SVG Golden Medal */}
          <div className="flex items-center gap-4">
            <CharacterAvatar character={player} size="lg" highlight />
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400 bg-amber-50 shadow-inner">
              <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
                <path d="M26 48 L20 72 L34 64 L40 74 L46 64 L60 72 L54 48" fill="#D97706" />
                <circle cx="40" cy="34" r="22" fill="#F59E0B" stroke="#92400E" strokeWidth="3" />
                <circle cx="40" cy="34" r="16" fill="#FEF3C7" />
                <path
                  d="M40 21 L43.8 29.2 L52.8 30.3 L46.2 36.6 L47.9 45.5 L40 41.1 L32.1 45.5 L33.8 36.6 L27.2 30.3 L36.2 29.2 Z"
                  fill="#D97706"
                />
              </svg>
            </div>
          </div>

          <div className="mt-4 text-xs font-bold uppercase tracking-wider text-amber-800">
            Huy hiệu danh dự gia đình
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#3E2414] sm:text-3xl">
            THÀNH VIÊN BIỆT ĐỘI GIẢI MÃ
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#5A4332]">
            Chúc mừng con đã hoàn thành xuất sắc tất cả nhiệm vụ tại cửa hàng và nắm vững phương pháp thế giải hệ phương trình lớp 9!
          </p>
        </div>

        {/* Achievement Stats Grid (Tabular Numerals) */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E5D5BE] bg-white p-4 text-center">
            <div className="text-xs font-semibold text-[#6B5340]">Nhiệm vụ hoàn thành</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#2E7D5B] tabular-nums">
              {completedMissions}/5
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5D5BE] bg-white p-4 text-center">
            <div className="text-xs font-semibold text-[#6B5340]">Bước giải chính xác</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#0369A1] tabular-nums">
              {totalCorrect}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5D5BE] bg-white p-4 text-center">
            <div className="text-xs font-semibold text-[#6B5340]">Số lần hỏi gợi ý</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#B45309] tabular-nums">
              {totalHints}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E5D5BE] bg-white p-4 text-center">
            <div className="text-xs font-semibold text-[#6B5340]">Tổng điểm thưởng</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#3E2414] tabular-nums">
              {totalScore}
            </div>
          </div>
        </div>
      </div>

      {/* Whole Family Celebration Dialogues */}
      <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-700" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#3E2414]">
            Lời chúc mừng của cả gia đình
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FAMILY_CONGRATS.map((item) => {
            const char = FAMILY_CHARACTERS[item.role];
            return (
              <div
                key={item.role}
                className="flex items-start gap-3.5 rounded-2xl border border-[#E8DAC6] bg-[#FAF4EA]/60 p-4"
              >
                <CharacterAvatar character={char} size="sm" />
                <div>
                  <div className="font-display text-sm font-bold text-[#3E2414]">
                    {char.name}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#4F3B2B]">
                    “{item.line}”
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-[#EFE3D2] pt-5">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onReviewKnowledge();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D4BFA5] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A2E1B] hover:bg-[#FAF4EA] min-h-[44px]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Xem lại kiến thức
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onReplayMission();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D4BFA5] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A2E1B] hover:bg-[#FAF4EA] min-h-[44px]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Chơi lại nhiệm vụ
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onBackToMap();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
          >
            <Map className="h-4 w-4" aria-hidden="true" />
            Quay về bản đồ
          </button>
        </div>
      </div>
    </div>
  );
}
