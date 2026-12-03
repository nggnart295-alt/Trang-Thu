import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Gift } from "lucide-react";
import { motion } from "motion/react";
import { FAMILY_CHARACTERS, type ChatMessage, type FatherContextInfo, type PlayerGender } from "../types/game";
import { CharacterAvatar } from "./CharacterAvatar";
import { MissionLayout } from "./MissionLayout";
import { MathTokenBar } from "./MathTokenBar";
import { ConfettiBurst } from "./GameEffects";
import {
  validateIsolation,
  validateSingleValueEquation,
  validateSubstitutionEquation,
  validateSystemPair,
} from "../utils/mathValidator";
import { soundFX } from "../utils/sound";

interface Mission3PackagingProps {
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  hintsUsed: number;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  onComplete: (score: number, correctCount: number, attemptsCount: number) => void;
}

export function Mission3Packaging({
  playerGender,
  messages,
  aiAvailable,
  hintsUsed,
  onAddMessage,
  onHintUsed,
  onComplete,
}: Mission3PackagingProps) {
  const [varDef, setVarDef] = useState("");
  const [eq1, setEq1] = useState("");
  const [eq2, setEq2] = useState("");
  const [activeField, setActiveField] = useState<"eq1" | "eq2" | "iso" | "sub">("eq1");
  const [isoInput, setIsoInput] = useState("");
  const [subInput, setSubInput] = useState("");
  const [xInput, setXInput] = useState("");
  const [yInput, setYInput] = useState("");

  const [attemptsCount, setAttemptsCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; errors: string[]; message: string } | null>(
    null
  );
  const [solved, setSolved] = useState(false);

  const fatherContext: FatherContextInfo = {
    missionId: "mission3",
    missionTitle: "Màn 5 · Nhiệm vụ 3: Thử thách của Chị (Quầy đóng gói)",
    problemSummary:
      "Một cửa hàng bán hai loại hộp quà. Tổng số hộp là 30. Hộp loại 1 có giá 40 nghìn đồng, hộp loại 2 có giá 60 nghìn đồng. Tổng giá trị đơn hàng là 1.400 nghìn đồng. Hệ: x + y = 30 và 40x + 60y = 1400. Đáp án chuẩn: x = 20, y = 10. Đây là nhiệm vụ tự giải: Bố AI ưu tiên gợi mở, KHÔNG cho đáp án sẵn.",
    currentStepTitle: solved ? "Đã hoàn thành thử thách của Chị" : "Tự lập hệ và giải trọn vẹn bằng phương pháp thế",
    currentStepDetail: `Bài làm hiện tại: Hệ=[${eq1}; ${eq2}], Rút=[${isoInput}], Thế=[${subInput}], Nghiệm=(x=${xInput}, y=${yInput})`,
    playerAttempt: `Hệ: ${eq1} | ${eq2}; Rút: ${isoInput}; Thế: ${subInput}; x=${xInput}, y=${yInput}`,
    hintsUsedCount: hintsUsed,
  };

  function handleCheckAll() {
    const nextAttempt = attemptsCount + 1;
    setAttemptsCount(nextAttempt);
    const errors: string[] = [];

    if (varDef !== "correct") {
      errors.push("Bước đặt ẩn: Em hãy chọn cách đặt x, y là số hộp quà mỗi loại với điều kiện nguyên dương (x, y ∈ N*).");
    }

    const sysRes = validateSystemPair(eq1, eq2, "x + y = 30", "40x + 60y = 1400");
    if (!sysRes.valid) {
      errors.push(`Bước lập hệ phương trình: ${sysRes.message}`);
    }

    const isoRes = validateIsolation(isoInput, 30);
    if (!isoRes.valid) {
      errors.push(`Bước rút ẩn: ${isoRes.message}`);
    } else if (isoRes.detectedVar) {
      const subRes = validateSubstitutionEquation(
        subInput,
        isoRes.detectedVar,
        30,
        "40x + 60y = 1400",
        40,
        60,
        1400
      );
      if (!subRes.valid) {
        errors.push(`Bước thực hiện phép thế: ${subRes.message}`);
      }
    }

    const xRes = validateSingleValueEquation(xInput, "x", 20);
    if (!xRes.valid) {
      errors.push(`Giá trị x (hộp loại 1): ${xRes.message}`);
    }

    const yRes = validateSingleValueEquation(yInput, "y", 10);
    if (!yRes.valid) {
      errors.push(`Giá trị y (hộp loại 2): ${yRes.message}`);
    }

    if (errors.length === 0) {
      soundFX.playSuccess();
      setSolved(true);
      setFeedback({
        ok: true,
        errors: [],
        message:
          "Chị gái vỗ tay: Quá đỉnh luôn! Em đã tự mình lập hệ, thế đúng và tìm ra chính xác 20 hộp loại 1 và 10 hộp loại 2!",
      });
    } else {
      soundFX.playError();
      setFeedback({
        ok: false,
        errors,
        message: "Chị đã kiểm tra bài làm của em. Hãy rà lại những điểm sau nhé:",
      });
    }
  }

  function computeFinalScore() {
    const base = 250;
    const attemptPenalty = Math.max(0, (attemptsCount - 1) * 15);
    const hintPenalty = hintsUsed * 15;
    return Math.max(150, base - attemptPenalty - hintPenalty);
  }

  function insertToActiveField(tok: string) {
    const spacer = tok === "+" || tok === "-" || tok === "=" ? ` ${tok} ` : tok;
    if (activeField === "eq1") setEq1((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
    if (activeField === "eq2") setEq2((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
    if (activeField === "iso") setIsoInput((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
    if (activeField === "sub") setSubInput((p) => p + tok);
  }

  return (
    <MissionLayout
      fatherContext={fatherContext}
      playerGender={playerGender}
      messages={messages}
      aiAvailable={aiAvailable}
      onAddMessage={onAddMessage}
      onHintUsed={onHintUsed}
      quickPrompts={[
        "Bố gợi ý hướng lập hệ bài hộp quà giúp con",
        "Con rút ẩn vậy đúng chưa ạ?",
        "Con đang bị kẹt ở bước nhân phá ngoặc",
      ]}
    >
      <ConfettiBurst trigger={solved} />
      <div className="space-y-5">
        {/* Sister's Challenge Card */}
        <div className="rounded-2xl border border-[#F1C9A5] bg-[#FFF5EC] p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <CharacterAvatar character={FAMILY_CHARACTERS.sister} size="md" highlight />
            <div className="flex-1">
              <div className="text-xs font-bold text-[#C2410C]">
                Màn 5 · Nhiệm vụ 3 · Quầy đóng gói · +250 điểm tối đa
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold text-[#431407]">
                Thử thách tự giải của Chị gái
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#431407]">
                Chị gái: “Em đã hoàn thành hai nhiệm vụ rồi. Lần này chị sẽ không gợi ý trước đâu nhé! Em thử tự giải xem nào.”
              </p>

              <div className="mt-3 rounded-xl border border-[#F2D5B8] bg-white p-3.5 text-sm leading-relaxed text-[#2C1E16]">
                <strong>Đề bài:</strong> Một cửa hàng bán hai loại hộp quà. Tổng số hộp là <strong>30</strong>. Hộp loại 1 có giá <strong>40 nghìn đồng</strong>, hộp loại 2 có giá <strong>60 nghìn đồng</strong>. Tổng giá trị đơn hàng là <strong>1.400 nghìn đồng</strong>. Hỏi mỗi loại có bao nhiêu hộp?
              </div>

              {/* Gift packing visual preview */}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#7C2D12]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3.5 w-3.5 rounded-sm bg-[#EA580C]" aria-hidden="true" />
                  Hộp quà loại 1 (40 nghìn)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3.5 w-3.5 rounded-sm bg-[#0369A1]" aria-hidden="true" />
                  Hộp quà loại 2 (60 nghìn)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Independent Workspace */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm space-y-5">
          <h2 className="font-display text-lg font-bold text-[#3E2414]">
            Phiếu giải toán độc lập của em
          </h2>

          {/* 1. Đặt ẩn */}
          <div>
            <div className="text-xs font-bold text-[#4A2E1B]">
              1. Chọn cách đặt ẩn &amp; điều kiện:
            </div>
            <div className="mt-2 space-y-2">
              {[
                {
                  id: "correct",
                  text: "Gọi x, y lần lượt là số hộp quà loại 1 và loại 2 (x, y ∈ N* ; x, y < 30).",
                },
                {
                  id: "wrong",
                  text: "Gọi x, y lần lượt là giá tiền của hộp quà loại 1 và loại 2 (x, y > 0).",
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={solved}
                  onClick={() => {
                    soundFX.playClick();
                    setVarDef(opt.id);
                  }}
                  className={`w-full rounded-xl border-2 p-3 text-left text-sm font-medium ${
                    varDef === opt.id
                      ? "border-[#C2410C] bg-orange-50/70"
                      : "border-[#E4D5C1] bg-white hover:border-[#CBB499]"
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Lập hệ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="m3-eq1" className="block text-xs font-bold text-[#4A2E1B]">
                2a. Phương trình thứ nhất
              </label>
              <input
                id="m3-eq1"
                type="text"
                disabled={solved}
                value={eq1}
                onFocus={() => setActiveField("eq1")}
                onChange={(e) => setEq1(e.target.value)}
                placeholder="Nhập phương trình tổng số hộp..."
                className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
              />
            </div>
            <div>
              <label htmlFor="m3-eq2" className="block text-xs font-bold text-[#4A2E1B]">
                2b. Phương trình thứ hai (nghìn đồng)
              </label>
              <input
                id="m3-eq2"
                type="text"
                disabled={solved}
                value={eq2}
                onFocus={() => setActiveField("eq2")}
                onChange={(e) => setEq2(e.target.value)}
                placeholder="Nhập phương trình tổng giá trị..."
                className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          {/* 3. Rút ẩn */}
          <div>
            <label htmlFor="m3-iso" className="block text-xs font-bold text-[#4A2E1B]">
              3. Biểu thức rút một ẩn từ phương trình đơn giản
            </label>
            <input
              id="m3-iso"
              type="text"
              disabled={solved}
              value={isoInput}
              onFocus={() => setActiveField("iso")}
              onChange={(e) => setIsoInput(e.target.value)}
              placeholder="Ví dụ: x = ... hoặc y = ..."
              className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
            />
          </div>

          {/* 4. Thế */}
          <div>
            <label htmlFor="m3-sub" className="block text-xs font-bold text-[#4A2E1B]">
              4. Phương trình một ẩn sau khi thực hiện phép thế
            </label>
            <input
              id="m3-sub"
              type="text"
              disabled={solved}
              value={subInput}
              onFocus={() => setActiveField("sub")}
              onChange={(e) => setSubInput(e.target.value)}
              placeholder="Nhập phương trình sau khi thế vào phương trình còn lại..."
              className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
            />
          </div>

          {!solved && (
            <MathTokenBar
              tokens={["x", "y", "(", ")", "+", "-", "=", "30", "40", "60", "1400"]}
              onInsert={insertToActiveField}
            />
          )}

          {/* 5. Nghiệm */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="m3-x" className="block text-xs font-bold text-[#4A2E1B]">
                5a. Số hộp loại 1 (x)
              </label>
              <input
                id="m3-x"
                type="text"
                disabled={solved}
                value={xInput}
                onChange={(e) => setXInput(e.target.value)}
                placeholder="Nhập giá trị x..."
                className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
              />
            </div>
            <div>
              <label htmlFor="m3-y" className="block text-xs font-bold text-[#4A2E1B]">
                5b. Số hộp loại 2 (y)
              </label>
              <input
                id="m3-y"
                type="text"
                disabled={solved}
                value={yInput}
                onChange={(e) => setYInput(e.target.value)}
                placeholder="Nhập giá trị y..."
                className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#C2410C] focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          {!solved ? (
            <button
              type="button"
              onClick={handleCheckAll}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C2410C] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#9A3412] min-h-[44px]"
            >
              Nộp bài cho Chị kiểm tra
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <Gift className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-emerald-900">
                    Chốt đơn thành công: 20 hộp loại 1 và 10 hộp loại 2!
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Kiểm tra: 20 + 10 = 30 hộp · 40×20 + 60×10 = 800 + 600 = 1.400 nghìn đồng.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.playVictory();
                  onComplete(computeFinalScore(), 5, attemptsCount || 1);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2E7D5B] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
              >
                Đến Lễ tổng kết cùng Cả gia đình
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}

          {feedback && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                feedback.ok
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-rose-300 bg-rose-50 text-rose-900"
              }`}
            >
              <div className="flex items-start gap-2.5 font-semibold">
                {feedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
              {feedback.errors.length > 0 && (
                <ul className="mt-2.5 list-disc space-y-1 pl-6 text-xs leading-relaxed">
                  {feedback.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </MissionLayout>
  );
}
