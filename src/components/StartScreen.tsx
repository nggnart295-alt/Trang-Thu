import { BookOpen, Play, Volume2, VolumeX } from "lucide-react";
import { motion } from "motion/react";
import { FAMILY_CHARACTERS, getPlayerProfile, type PlayerGender } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface StartScreenProps {
  playerGender: PlayerGender;
  soundEnabled: boolean;
  onSelectGender: (gender: PlayerGender) => void;
  onStartGame: () => void;
  onOpenGuide: () => void;
  onOpenSound: () => void;
}

export function StartScreen({
  playerGender,
  soundEnabled,
  onSelectGender,
  onStartGame,
  onOpenGuide,
  onOpenSound,
}: StartScreenProps) {
  const boyProfile = getPlayerProfile("boy");
  const girlProfile = getPlayerProfile("girl");

  return (
    <div className="min-h-screen bg-[#FAF4EA] text-[#2C1E16] flex flex-col">
      <header className="border-b border-[#E5D6C3] bg-[#FFFDF9]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
          <div className="font-display text-lg font-extrabold tracking-tight text-[#4A2E1B] whitespace-nowrap shrink-0">
            Biệt Đội Giải Mã
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenGuide();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEB8] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A2E1B] hover:bg-[#FAF4EA] min-h-[40px] whitespace-nowrap"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEB8] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A2E1B] hover:bg-[#FAF4EA] min-h-[40px] whitespace-nowrap"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-stone-400" aria-hidden="true" />
              )}
              Cài đặt âm thanh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-8 px-4 py-8 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="space-y-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8A5A32]">
            <span>Toán học lớp 9</span>
            <span aria-hidden="true">·</span>
            <span>Phương pháp thế</span>
            <span aria-hidden="true">·</span>
            <span>Phiêu lưu gia đình</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#D9B88F] bg-[#FFF8EB] shadow-sm">
              <svg viewBox="0 0 64 64" className="h-11 w-11" aria-hidden="true">
                <rect x="8" y="14" width="48" height="38" rx="8" fill="#8B5E3C" />
                <rect x="12" y="18" width="40" height="30" rx="5" fill="#FFFDF7" />
                <path d="M6 22L32 8L58 22" stroke="#D97706" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <text x="19" y="37" fill="#2E7D5B" fontSize="13" fontWeight="bold" fontFamily="monospace">x+y</text>
              </svg>
            </div>
            <div>
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#3E2414] sm:text-4xl text-balance">
                BIỆT ĐỘI GIẢI MÃ
              </h1>
              <p className="mt-1 font-display text-lg font-bold text-[#B45309]">
                Nhiệm vụ của gia đình
              </p>
            </div>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-[#4F3B2B]">
            Cửa hàng gia đình đang tất bật cho ngày hội ẩm thực khu phố! Hãy vào vai thành viên nhí, tự tay tìm đồ vật, cân nguyên liệu, giải mã đơn bánh và đối đáp trực tiếp cùng <strong>Bố AI</strong>.
          </p>

          <div className="rounded-2xl border border-[#E5D6C3] bg-[#FFFDF9] p-4 shadow-sm">
            <div className="text-sm font-bold text-[#4A2E1B]">
              Chọn nhân vật đồng hành của con
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onSelectGender("boy");
                }}
                className={`flex items-center gap-3 rounded-xl border-2 p-2.5 text-left transition-all min-h-[64px] ${
                  playerGender === "boy"
                    ? "border-amber-600 bg-amber-50/70 shadow-sm scale-[1.01]"
                    : "border-[#E8DAC6] bg-white hover:border-[#CBB499]"
                }`}
              >
                <CharacterAvatar character={boyProfile} size="sm" highlight={playerGender === "boy"} />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#2C1E16]">Nam sinh</div>
                  <div className="text-xs text-[#6B5340] truncate">Học sinh lớp 9</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onSelectGender("girl");
                }}
                className={`flex items-center gap-3 rounded-xl border-2 p-2.5 text-left transition-all min-h-[64px] ${
                  playerGender === "girl"
                    ? "border-amber-600 bg-amber-50/70 shadow-sm scale-[1.01]"
                    : "border-[#E8DAC6] bg-white hover:border-[#CBB499]"
                }`}
              >
                <CharacterAvatar character={girlProfile} size="sm" highlight={playerGender === "girl"} />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#2C1E16]">Nữ sinh</div>
                  <div className="text-xs text-[#6B5340] truncate">Học sinh lớp 9</div>
                </div>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundFX.playUnlock();
                onStartGame();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-7 py-3.5 font-display text-base font-bold text-white shadow-sm transition-transform hover:bg-[#B45309] active:scale-[0.98] min-h-[48px]"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              BẮT ĐẦU PHIÊU LƯU
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenGuide();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4BFA5] bg-white px-5 py-3.5 text-sm font-semibold text-[#4A2E1B] hover:bg-[#F5EBD9] min-h-[48px]"
            >
              Xem hướng dẫn
            </button>
          </div>
        </motion.div>

        {/* Right: Lively Animated 2D Storybook Storefront */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.32, delay: 0.05 }}
          className="lg:col-span-6"
        >
          <div className="overflow-hidden rounded-3xl border-2 border-[#D7BD9C] bg-[#FFF8EB] shadow-md">
            <div className="relative bg-gradient-to-b from-[#DCEEF9] via-[#FFF6E5] to-[#F4DFBE] px-5 pt-5 pb-6">
              {/* Festival bunting & storefront awning */}
              <svg viewBox="0 0 600 108" className="w-full drop-shadow-xs" aria-hidden="true">
                {/* Bunting wire */}
                <path d="M10 14 Q300 32 590 14" stroke="#8B5E3C" strokeWidth="2.5" fill="none" />
                {[45, 105, 165, 225, 285, 345, 405, 465, 525].map((x, idx) => (
                  <polygon
                    key={x}
                    points={`${x},19 ${x + 26},21 ${x + 13},42`}
                    fill={["#EA580C", "#F59E0B", "#2E7D5B", "#0284C7"][idx % 4]}
                  />
                ))}
                {/* Awning */}
                <rect x="0" y="34" width="600" height="46" fill="#8B5E3C" rx="10" />
                {[0, 60, 120, 180, 240, 300, 360, 420, 480, 540].map((x, idx) => (
                  <path
                    key={x}
                    d={`M${x} 48 H${x + 60} V88 Q${x + 30} 104 ${x} 88 Z`}
                    fill={idx % 2 === 0 ? "#EA580C" : "#FFFDF8"}
                  />
                ))}
                <rect x="140" y="38" width="320" height="32" rx="8" fill="#4A2E1B" />
                <text
                  x="300"
                  y="59"
                  textAnchor="middle"
                  fill="#FDE68A"
                  fontSize="14"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  CỬA HÀNG GIA ĐÌNH · NGÀY HỘI ẨM THỰC
                </text>
              </svg>

              {/* Family portraits inside shop */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(["father", "mother", "sister", "grandma"] as const).map((role, idx) => {
                  const char = FAMILY_CHARACTERS[role];
                  return (
                    <motion.div
                      key={role}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.1 + idx * 0.05 }}
                      className="flex flex-col items-center rounded-2xl border border-[#E5D3BC] bg-white/95 p-3 text-center shadow-sm"
                    >
                      <CharacterAvatar character={char} size="md" />
                      <div className="mt-2 font-display text-sm font-bold text-[#3E2414]">
                        {char.name}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[#6B5340]">
                        {role === "father" && "Trợ lý Gemini AI"}
                        {role === "mother" && "Kho nguyên liệu"}
                        {role === "sister" && "Quầy đóng gói"}
                        {role === "grandma" && "Trao huy hiệu"}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Illustrated Pastry & Gift Display Counter */}
              <div className="mt-4 rounded-2xl border border-[#B8926A] bg-[#8B5E3C] p-3 text-white shadow-inner">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-amber-100">
                      <span className="inline-block h-3 w-3 rounded-sm bg-amber-300" aria-hidden="true" />
                      20 bánh ngọt
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-100">
                      <span className="inline-block h-3 w-3 rounded-sm bg-emerald-300" aria-hidden="true" />
                      15 túi bột
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-orange-100">
                      <span className="inline-block h-3 w-3 rounded-sm bg-orange-300" aria-hidden="true" />
                      30 hộp quà
                    </span>
                  </div>
                  <span className="math-expr font-bold text-amber-200 hidden sm:inline">
                    {"{ x + y = ... }"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
