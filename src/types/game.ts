export type PlayerGender = "boy" | "girl";

export type ScreenId =
  | "start"
  | "story"
  | "map"
  | "warmup"
  | "knowledge"
  | "mission1"
  | "mission2"
  | "mission3"
  | "summary";

export type MissionKey = "warmup" | "knowledge" | "mission1" | "mission2" | "mission3";

export type CharacterRole = "father" | "mother" | "sister" | "grandma" | "player";

export interface CharacterProfile {
  id: CharacterRole;
  name: string;
  roleTitle: string;
  image: string;
  accentBg: string;
  accentText: string;
  initials: string;
}

export const FAMILY_CHARACTERS: Record<Exclude<CharacterRole, "player">, CharacterProfile> = {
  father: {
    id: "father",
    name: "Bố",
    roleTitle: "Người đồng hành AI · Chủ cửa hàng",
    image: "/src/assets/images/char_father_portrait_1796283427349.jpg",
    accentBg: "bg-sky-50",
    accentText: "text-sky-800",
    initials: "B",
  },
  mother: {
    id: "mother",
    name: "Mẹ",
    roleTitle: "Bếp trưởng · Nhắc kiến thức & động viên",
    image: "/src/assets/images/char_mother_portrait_1796283428894.jpg",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-800",
    initials: "M",
  },
  sister: {
    id: "sister",
    name: "Chị gái",
    roleTitle: "Quản lý đơn hàng · Người ra thử thách",
    image: "/src/assets/images/char_sister_portrait_1796283432392.jpg",
    accentBg: "bg-orange-50",
    accentText: "text-orange-800",
    initials: "C",
  },
  grandma: {
    id: "grandma",
    name: "Bà",
    roleTitle: "Người ghi nhận thành tích & trao thưởng",
    image: "/src/assets/images/char_grandma_portrait_1796283429221.jpg",
    accentBg: "bg-amber-50",
    accentText: "text-amber-800",
    initials: "Bà",
  },
};

export function getPlayerProfile(gender: PlayerGender): CharacterProfile {
  if (gender === "girl") {
    return {
      id: "player",
      name: "Con (Nữ sinh lớp 9)",
      roleTitle: "Thành viên Biệt đội giải mã",
      image: "/src/assets/images/char_player_girl_1796283430378.jpg",
      accentBg: "bg-amber-50",
      accentText: "text-amber-900",
      initials: "Nữ",
    };
  }
  return {
    id: "player",
    name: "Con (Nam sinh lớp 9)",
    roleTitle: "Thành viên Biệt đội giải mã",
    image: "/src/assets/images/char_player_boy_1796283429554.jpg",
    accentBg: "bg-sky-50",
    accentText: "text-sky-900",
    initials: "Nam",
  };
}

export interface MissionProgress {
  completed: boolean;
  score: number;
  maxScore: number;
  correctCount: number;
  attemptsCount: number;
  hintsUsed: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "father";
  text: string;
  source?: "gemini" | "fallback";
  isError?: boolean;
  timestamp: number;
}

export interface FatherContextInfo {
  missionId: MissionKey;
  missionTitle: string;
  problemSummary: string;
  currentStepTitle: string;
  currentStepDetail: string;
  playerAttempt: string;
  hintsUsedCount: number;
}
