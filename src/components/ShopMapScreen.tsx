import { useState } from "react";
import { Award, CheckCircle2, Lock, Sparkles, ArrowRight, Eye, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import {
  FAMILY_CHARACTERS,
  getPlayerProfile,
  type MissionKey,
  type MissionProgress,
  type PlayerGender,
  type ScreenId,
} from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { soundFX } from "../utils/sound";

interface ShopMapScreenProps {
  playerGender: PlayerGender;
  progress: Record<MissionKey, MissionProgress>;
  unlocked: Record<MissionKey | "summary", boolean>;
  totalScore: number;
  onEnterScreen: (screen: ScreenId) => void;
}

interface ShopZone {
  id: MissionKey;
  screen: ScreenId;
  stepNum: number;
  areaName: string;
  missionTitle: string;
  npcRole: "father" | "mother" | "sister" | "grandma";
  npcChatter: string;
  reward: number;
  floorBg: string;
  borderColor: string;
}

const SHOP_ZONES: ShopZone[] = [
  {
    id: "warmup",
    screen: "warmup",
    stepNum: 1,
    areaName: "Khu vực gia đình",
    missionTitle: "Khởi động · Ngày hội của gia đình",
    npcRole: "grandma",
    npcChatter: "Cả nhà đang đợi cháu ở phòng sinh hoạt chung nè!",
    reward: 50,
    floorBg: "bg-[#FFF8EB]",
    borderColor: "border-[#E4C28E]",
  },
  {
    id: "knowledge",
    screen: "knowledge",
    stepNum: 2,
    areaName: "Góc học tập",
    missionTitle: "Ôn kiến thức · Chiếc chìa khóa của Bố",
    npcRole: "father",
    npcChatter: "Lại đây Bố chỉ bí kíp 4 bước phương pháp thế nhé!",
    reward: 100,
    floorBg: "bg-[#EEF7FD]",
    borderColor: "border-[#A9CDE5]",
  },
  {
    id: "mission1",
    screen: "mission1",
    stepNum: 3,
    areaName: "Quầy bánh",
    missionTitle: "Nhiệm vụ 1 · Giải mã đơn hàng",
    npcRole: "father",
    npcChatter: "Đơn 20 chiếc bánh đầu tiên đang chờ xử lý!",
    reward: 150,
    floorBg: "bg-[#FEF2EA]",
    borderColor: "border-[#E9BA9B]",
  },
  {
    id: "mission2",
    screen: "mission2",
    stepNum: 4,
    areaName: "Kho nguyên liệu",
    missionTitle: "Nhiệm vụ 2 · Kiểm tra nguyên liệu",
    npcRole: "mother",
    npcChatter: "Giúp Mẹ cân 15 túi bột 2kg và 4kg nha con!",
    reward: 200,
    floorBg: "bg-[#ECF8F0]",
    borderColor: "border-[#A9D5B9]",
  },
  {
    id: "mission3",
    screen: "mission3",
    stepNum: 5,
    areaName: "Quầy đóng gói",
    missionTitle: "Nhiệm vụ 3 · Thử thách của Chị",
    npcRole: "sister",
    npcChatter: "30 hộp quà 1.400k, em có tự giải nổi không nào?",
    reward: 250,
    floorBg: "bg-[#FFF3E8]",
    borderColor: "border-[#E7B68A]",
  },
];

const SHOP_PROPS = [
  {
    id: "oven",
    label: "Lò nướng bánh thơm lừng",
    detail: "Mẻ bánh 2 nghìn đồng và 3 nghìn đồng vừa ra lò nóng hổi, thơm nức cả góc phố!",
  },
  {
    id: "scale",
    label: "Cân đĩa đồng trong kho",
    detail: "Mẹ dùng chiếc cân này kiểm tra các túi bột 2 kg và 4 kg trước khi nhào bột.",
  },
  {
    id: "ribbon",
    label: "Ruy-băng gói hộp quà",
    detail: "Chị gái cột nơ đỏ cho hộp quà 40k và nơ vàng cho hộp quà 60k.",
  },
  {
    id: "ledger",
    label: "Sổ ghi chép của Bố",
    detail: "Bí quyết của Bố: luôn chọn phương trình có hệ số 1 để rút ẩn cho thật gọn!",
  },
];

function ZoneRoomIllustration({ id }: { id: MissionKey }) {
  if (id === "warmup") {
    return (
      <svg viewBox="0 0 120 72" className="h-14 w-24 shrink-0 rounded-lg border border-[#E5D3BC] bg-white/80" aria-hidden="true">
        <rect x="0" y="50" width="120" height="22" fill="#E6C9A2" />
        <rect x="26" y="34" width="68" height="10" rx="3" fill="#8B5E3C" />
        <rect x="34" y="44" width="6" height="14" fill="#6F472B" />
        <rect x="80" y="44" width="6" height="14" fill="#6F472B" />
        <circle cx="48" cy="30" r="5" fill="#F59E0B" />
        <rect x="64" y="25" width="16" height="9" rx="2" fill="#2E7D5B" />
      </svg>
    );
  }
  if (id === "knowledge") {
    return (
      <svg viewBox="0 0 120 72" className="h-14 w-24 shrink-0 rounded-lg border border-[#C6DCEB] bg-white/80" aria-hidden="true">
        <rect x="0" y="52" width="120" height="20" fill="#D4E6F2" />
        <rect x="22" y="36" width="76" height="8" rx="2" fill="#7C5338" />
        <rect x="28" y="44" width="6" height="14" fill="#5D3D28" />
        <rect x="86" y="44" width="6" height="14" fill="#5D3D28" />
        <rect x="34" y="14" width="34" height="20" rx="2" fill="#1E3A5F" />
        <text x="39" y="28" fill="#FDE68A" fontSize="9" fontFamily="monospace">x=20-y</text>
        <path d="M84 36 L88 20 L96 20 L92 26" stroke="#D97706" strokeWidth="3" fill="none" />
      </svg>
    );
  }
  if (id === "mission1") {
    return (
      <svg viewBox="0 0 120 72" className="h-14 w-24 shrink-0 rounded-lg border border-[#ECCAB3] bg-white/80" aria-hidden="true">
        <rect x="14" y="24" width="92" height="34" rx="4" fill="#A06B43" />
        <rect x="20" y="14" width="80" height="22" rx="4" fill="#E3F2FA" stroke="#8B5E3C" strokeWidth="2" />
        <circle cx="38" cy="27" r="6" fill="#F59E0B" />
        <circle cx="56" cy="27" r="6" fill="#EA580C" />
        <circle cx="76" cy="26" r="7" fill="#D97706" />
      </svg>
    );
  }
  if (id === "mission2") {
    return (
      <svg viewBox="0 0 120 72" className="h-14 w-24 shrink-0 rounded-lg border border-[#BFE0CA] bg-white/80" aria-hidden="true">
        <rect x="14" y="44" width="92" height="16" rx="3" fill="#8B5E3C" />
        <rect x="22" y="24" width="22" height="20" rx="5" fill="#D97706" />
        <text x="27" y="37" fill="#FFF" fontSize="8" fontWeight="bold">2kg</text>
        <rect x="48" y="18" width="26" height="26" rx="5" fill="#2E7D5B" />
        <text x="54" y="34" fill="#FFF" fontSize="8" fontWeight="bold">4kg</text>
        <path d="M84 44 V24 M76 28 H96" stroke="#4A2E1B" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="h-14 w-24 shrink-0 rounded-lg border border-[#ECC9A8] bg-white/80" aria-hidden="true">
      <rect x="12" y="46" width="96" height="14" rx="3" fill="#9A6842" />
      <rect x="24" y="24" width="26" height="22" rx="3" fill="#EA580C" />
      <rect x="35" y="24" width="4" height="22" fill="#FDE68A" />
      <rect x="64" y="18" width="30" height="28" rx="3" fill="#0369A1" />
      <rect x="77" y="18" width="4" height="28" fill="#FDE68A" />
    </svg>
  );
}

export function ShopMapScreen({
  playerGender,
  progress,
  unlocked,
  totalScore,
  onEnterScreen,
}: ShopMapScreenProps) {
  const [inspectedProp, setInspectedProp] = useState<string | null>(null);
  const [mapBubble, setMapBubble] = useState<string>(
    "Chọn khu vực đang sáng trên sơ đồ cửa hàng để bắt đầu hoặc nhấn vào các đồ vật xung quanh để khám phá!"
  );

  const playerProfile = getPlayerProfile(playerGender);
  const completedCount = (Object.keys(progress) as MissionKey[]).filter(
    (k) => progress[k].completed
  ).length;
  const percent = Math.round((completedCount / 5) * 100);

  // Determine the player's current frontier room
  const activeZoneId: MissionKey | "summary" = unlocked.summary
    ? "summary"
    : unlocked.mission3 && !progress.mission3.completed
    ? "mission3"
    : unlocked.mission2 && !progress.mission2.completed
    ? "mission2"
    : unlocked.mission1 && !progress.mission1.completed
    ? "mission1"
    : unlocked.knowledge && !progress.knowledge.completed
    ? "knowledge"
    : "warmup";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-5">
      {/* Header + Progress */}
      <div className="rounded-2xl border border-[#D7BD9C] bg-[#FFFDF9] p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <CharacterAvatar character={playerProfile} size="md" highlight />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#3E2414]">
                Bản đồ phiêu lưu cửa hàng gia đình
              </h1>
              <p className="mt-0.5 text-sm text-[#6B5340]">
                Sơ đồ 5 khu vực chuẩn bị cho Ngày hội ẩm thực · Hoàn thành tuần tự để mở khóa lễ vinh danh
              </p>
            </div>
          </div>

          <div className="w-full md:w-72 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#4A2E1B] tabular-nums">
              <span>Tiến trình: {completedCount}/5 chặng</span>
              <span>{percent}% · {totalScore} điểm</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#EDE0CE]">
              <div
                className="h-full rounded-full bg-[#2E7D5B] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live atmospheric speech bar on map */}
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#EADBC7] bg-[#FAF4EA] px-4 py-2.5 text-sm text-[#4A2E1B]">
          <MessageCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>{mapBubble}</span>
        </div>

        {/* Interactive Props */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#5A4332]">Khám phá vật thể trong tiệm:</span>
          {SHOP_PROPS.map((prop) => (
            <button
              key={prop.id}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setInspectedProp(prop.id);
                setMapBubble(`${prop.label}: ${prop.detail}`);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold transition-colors min-h-[34px] ${
                inspectedProp === prop.id
                  ? "border-amber-600 bg-amber-50 text-amber-900"
                  : "border-[#DFCEB8] bg-white text-[#4A2E1B] hover:bg-[#FAF4EA]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {prop.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2D Architectural Wooden Floorplan Frame */}
      <div className="rounded-3xl border-4 border-[#8B5E3C] bg-[#EFE3D1] p-4 shadow-md sm:p-6">
        <div className="mb-4 flex items-center justify-between text-xs font-bold text-[#5C3D2E]">
          <span>SƠ ĐỒ MẶT BẰNG CỬA HÀNG GIA ĐÌNH</span>
          <span>Đi theo mũi tên 1 → 2 → 3 → 4 → 5 → 6</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SHOP_ZONES.map((zone, idx) => {
            const isUnlocked = unlocked[zone.id];
            const zoneProg = progress[zone.id];
            const isCompleted = zoneProg.completed;
            const isPlayerHere = activeZoneId === zone.id;
            const npc = FAMILY_CHARACTERS[zone.npcRole];

            return (
              <motion.div
                key={zone.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 transition-all ${
                  isPlayerHere
                    ? "border-amber-600 bg-white shadow-md ring-2 ring-amber-300/70"
                    : isCompleted
                    ? "border-emerald-600/70 bg-white shadow-sm"
                    : isUnlocked
                    ? `${zone.borderColor} ${zone.floorBg} shadow-sm`
                    : "border-[#D6C5B0] bg-[#E8DDD0]/80 opacity-80"
                }`}
              >
                <div>
                  {/* Room top header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#7A5B43]">
                        <span>Chặng {zone.stepNum} · {zone.areaName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">+{zone.reward}đ</span>
                      </div>
                      <h2 className="mt-1 font-display text-base font-extrabold text-[#2C1E16]">
                        {zone.missionTitle}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isPlayerHere && (
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{ repeat: Infinity, duration: 1.8 }}
                          title="Vị trí hiện tại của con"
                        >
                          <CharacterAvatar character={playerProfile} size="xs" highlight />
                        </motion.div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playMessagePop();
                          setMapBubble(`${npc.name}: “${zone.npcChatter}”`);
                        }}
                        title={`Nghe ${npc.name} nói`}
                        className="rounded-xl transition-transform hover:scale-105"
                      >
                        <CharacterAvatar character={npc} size="sm" highlight={isUnlocked && !isCompleted} />
                      </button>
                    </div>
                  </div>

                  {/* Visual room miniature + NPC line */}
                  <div className="mt-3 flex items-center gap-3">
                    <ZoneRoomIllustration id={zone.id} />
                    <p className="text-xs leading-relaxed text-[#5A4332]">
                      “{zone.npcChatter}”
                    </p>
                  </div>
                </div>

                {/* Room action bar */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6D8C5] pt-3">
                  <div className="text-xs font-bold">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Xong ({zoneProg.score}đ)
                      </span>
                    ) : isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-amber-800">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        {isPlayerHere ? "Đang chờ con" : "Đã mở"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#7A6A5C]">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        Đang khóa
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      soundFX.playClick();
                      onEnterScreen(zone.screen);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors min-h-[40px] whitespace-nowrap ${
                      !isUnlocked
                        ? "cursor-not-allowed bg-[#D4C5B4] text-[#7A6A5C]"
                        : isCompleted
                        ? "border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50"
                        : "bg-[#D97706] text-white hover:bg-[#B45309]"
                    }`}
                  >
                    {isCompleted ? "Chơi lại" : isUnlocked ? "Vào khu vực" : "Khóa"}
                    {isUnlocked && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                  </button>
                </div>
              </motion.div>
            );
          })}

          {/* Chặng 6: Grandma's Award Podium directly inside the 6-room floorplan */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.22 }}
            className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 transition-all ${
              unlocked.summary
                ? "border-amber-500 bg-gradient-to-br from-[#FFF6D6] to-[#FFFDF8] shadow-md ring-2 ring-amber-300"
                : "border-[#D6C5B0] bg-[#E8DDD0]/80 opacity-80"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#7A5B43]">
                    Chặng 6 · Sảnh vinh danh của Bà
                  </div>
                  <h2 className="mt-1 font-display text-base font-extrabold text-[#2C1E16]">
                    Tổng kết · Thành viên của Biệt đội
                  </h2>
                </div>
                <CharacterAvatar character={FAMILY_CHARACTERS.grandma} size="sm" highlight={unlocked.summary} />
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-amber-50">
                  <Award className={`h-8 w-8 ${unlocked.summary ? "text-amber-600" : "text-stone-400"}`} aria-hidden="true" />
                </div>
                <p className="text-xs leading-relaxed text-[#5A4332]">
                  {unlocked.summary
                    ? "Cháu giỏi lắm! Vào nhận huy hiệu Thành viên Biệt đội giải mã nào!"
                    : "Hoàn thành cả 3 nhiệm vụ giải toán (3, 4, 5) để mở khóa lễ trao huy hiệu."}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6D8C5] pt-3">
              <span className="text-xs font-bold text-[#7A6A5C]">
                {unlocked.summary ? "Sẵn sàng trao thưởng!" : "Cần xong Màn 5"}
              </span>
              <button
                type="button"
                disabled={!unlocked.summary}
                onClick={() => {
                  soundFX.playVictory();
                  onEnterScreen("summary");
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap ${
                  unlocked.summary
                    ? "bg-[#2E7D5B] text-white hover:bg-[#236347]"
                    : "cursor-not-allowed bg-[#D4C5B4] text-[#7A6A5C]"
                }`}
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {unlocked.summary ? "Nhận huy hiệu" : "Khóa"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
