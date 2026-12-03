import { BookOpen, Map, Trophy, Volume2, VolumeX } from "lucide-react";
import type { PlayerGender, ScreenId } from "../types/game";
import { getPlayerProfile } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface TopBarProps {
  currentScreen: ScreenId;
  playerGender: PlayerGender;
  totalScore: number;
  completedCount: number;
  totalMissions: number;
  soundEnabled: boolean;
  onNavigateMap: () => void;
  onOpenGuide: () => void;
  onOpenSound: () => void;
  onGoStart: () => void;
}

export function TopBar({
  currentScreen,
  playerGender,
  totalScore,
  completedCount,
  totalMissions,
  soundEnabled,
  onNavigateMap,
  onOpenGuide,
  onOpenSound,
  onGoStart,
}: TopBarProps) {
  const player = getPlayerProfile(playerGender);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4D5C1] bg-[#FFFDF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onGoStart();
          }}
          className="font-display text-left text-base font-extrabold tracking-tight text-[#4A2E1B] transition-colors hover:text-amber-700 whitespace-nowrap shrink-0 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg px-1"
        >
          Biệt Đội Giải Mã
        </button>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-[#5E4736] md:flex">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onNavigateMap();
            }}
            className={`inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 hover:text-[#2C1E16] ${
              currentScreen === "map" ? "text-amber-700 underline underline-offset-4" : ""
            }`}
          >
            <Map className="h-4 w-4" aria-hidden="true" />
            Bản đồ cửa hàng
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenGuide();
            }}
            className="inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 hover:text-[#2C1E16]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Hướng dẫn
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenSound();
            }}
            className="inline-flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 hover:text-[#2C1E16]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-stone-400" aria-hidden="true" />
            )}
            Âm thanh
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden items-center gap-2 text-xs font-semibold text-[#5E4736] sm:flex tabular-nums">
            <Trophy className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>{totalScore} điểm</span>
            <span aria-hidden="true">·</span>
            <span>
              {completedCount}/{totalMissions} chặng
            </span>
          </div>

          <CharacterAvatar character={player} size="xs" />

          {currentScreen !== "map" && (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onNavigateMap();
              }}
              className="rounded-xl bg-[#4A2E1B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3A2314] whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Về bản đồ
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <div className="flex items-center justify-between border-t border-[#F0E5D5] px-4 py-1.5 text-xs font-semibold text-[#5E4736] md:hidden">
        <span className="tabular-nums">
          {totalScore} điểm · {completedCount}/{totalMissions} chặng
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenGuide();
            }}
            className="py-1 underline-offset-2 hover:underline"
          >
            Hướng dẫn
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onOpenSound();
            }}
            className="py-1 underline-offset-2 hover:underline"
          >
            {soundEnabled ? "Âm thanh: Bật" : "Âm thanh: Tắt"}
          </button>
        </div>
      </div>
    </header>
  );
}
