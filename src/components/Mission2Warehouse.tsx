import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Minus, PackageCheck, Plus, Scale } from "lucide-react";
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

interface Mission2WarehouseProps {
  playerGender: PlayerGender;
  messages: ChatMessage[];
  aiAvailable: boolean | null;
  hintsUsed: number;
  onAddMessage: (msg: ChatMessage) => void;
  onHintUsed: () => void;
  onComplete: (score: number, correctCount: number, attemptsCount: number) => void;
}

export function Mission2Warehouse({
  playerGender,
  messages,
  aiAvailable,
  hintsUsed,
  onAddMessage,
  onHintUsed,
  onComplete,
}: Mission2WarehouseProps) {
  const [step, setStep] = useState<number>(1);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [firstTryWrong, setFirstTryWrong] = useState<Record<number, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Interactive scale sandbox
  const [bag2, setBag2] = useState(5);
  const [bag4, setBag4] = useState(5);

  const [varChoice, setVarChoice] = useState("");
  const [eq1, setEq1] = useState("");
  const [eq2, setEq2] = useState("");
  const [activeEqField, setActiveEqField] = useState<1 | 2>(1);
  const [isoInput, setIsoInput] = useState("");
  const [isolatedVar, setIsolatedVar] = useState<"x" | "y">("x");
  const [subInput, setSubInput] = useState("");
  const [firstValInput, setFirstValInput] = useState("");
  const [secondValInput, setSecondValInput] = useState("");
  const [completed, setCompleted] = useState(false);

  const remainingVar: "x" | "y" = isolatedVar === "x" ? "y" : "x";
  const expectedFirstValue = remainingVar === "y" ? 6 : 9;
  const expectedSecondValue = isolatedVar === "x" ? 9 : 6;

  const motherEncouragement =
    step <= 2
      ? "Con giúp mẹ kiểm tra nhé! Kho có hai loại túi nguyên liệu. Tổng cộng có 15 túi. Loại thứ nhất nặng 2 kg, loại thứ hai nặng 4 kg. Tổng khối lượng là 42 kg."
      : step <= 4
      ? "Mẹ thấy con lập hệ rất chắc chắn rồi đấy! Cứ bình tĩnh rút ẩn và thế cẩn thận vào phương trình khối lượng nhé."
      : "Sắp xong rồi con ơi! Chỉ cần tính nốt số lượng mỗi loại túi và kiểm tra lại trên bàn cân là hoàn thành!";

  const stepTitles: Record<number, string> = {
    1: "Bước 1: Xác định hai ẩn và điều kiện",
    2: "Bước 2: Lập hệ phương trình",
    3: "Bước 3: Rút một ẩn theo ẩn còn lại",
    4: "Bước 4: Thực hiện phép thế",
    5: `Bước 5: Giải phương trình tìm ${remainingVar}`,
    6: `Bước 6: Tìm ${isolatedVar} và kiểm tra kết quả`,
  };

  const currentAttemptText =
    step === 1
      ? varChoice
      : step === 2
      ? `${eq1} ; ${eq2}`
      : step === 3
      ? isoInput
      : step === 4
      ? subInput
      : step === 5
      ? firstValInput
      : secondValInput;

  const fatherContext: FatherContextInfo = {
    missionId: "mission2",
    missionTitle: "Màn 4 · Nhiệm vụ 2: Kiểm tra nguyên liệu (Kho nguyên liệu)",
    problemSummary:
      "Kho có 15 túi nguyên liệu gồm 2 loại: loại 1 nặng 2 kg/túi, loại 2 nặng 4 kg/túi. Tổng khối lượng là 42 kg. Hệ: x + y = 15 và 2x + 4y = 42. Đáp án: x = 9 (túi 2 kg), y = 6 (túi 4 kg). Bố AI chỉ đưa gợi ý khi con hỏi, không giải sẵn.",
    currentStepTitle: stepTitles[step] || "Hoàn thành",
    currentStepDetail: `Học sinh đang làm ${stepTitles[step]}`,
    playerAttempt: currentAttemptText || "Chưa nhập",
    hintsUsedCount: hintsUsed,
  };

  function markSuccess(stepNum: number, msg: string) {
    soundFX.playSuccess();
    setCorrectCount((c) => c + 1);
    setFeedback({ ok: true, text: msg });
    if (stepNum < 6) {
      setStep(stepNum + 1);
    } else {
      setBag2(9);
      setBag4(6);
      setCompleted(true);
    }
  }

  function markError(stepNum: number, msg: string) {
    soundFX.playError();
    setFirstTryWrong((prev) => ({ ...prev, [stepNum]: true }));
    setFeedback({ ok: false, text: msg });
  }

  function handleStep1() {
    setAttemptsCount((a) => a + 1);
    if (varChoice === "correct") {
      markSuccess(1, "Đúng rồi! x là số túi loại 2 kg, y là số túi loại 4 kg (x, y ∈ N*).");
    } else {
      markError(1, "Con hãy xem kỹ câu hỏi: mình đang cần tìm số lượng túi loại 2 kg và loại 4 kg nhé!");
    }
  }

  function handleStep2() {
    setAttemptsCount((a) => a + 1);
    const res = validateSystemPair(eq1, eq2, "x + y = 15", "2x + 4y = 42");
    if (res.valid) {
      markSuccess(2, res.message);
    } else {
      markError(2, res.message);
    }
  }

  function handleStep3() {
    setAttemptsCount((a) => a + 1);
    const res = validateIsolation(isoInput, 15);
    if (res.valid && res.detectedVar) {
      setIsolatedVar(res.detectedVar);
      markSuccess(3, res.message);
    } else {
      markError(3, res.message);
    }
  }

  function handleStep4() {
    setAttemptsCount((a) => a + 1);
    const res = validateSubstitutionEquation(
      subInput,
      isolatedVar,
      15,
      "2x + 4y = 42",
      2,
      4,
      42
    );
    if (res.valid) {
      markSuccess(4, res.message);
    } else {
      markError(4, res.message);
    }
  }

  function handleStep5() {
    setAttemptsCount((a) => a + 1);
    const res = validateSingleValueEquation(firstValInput, remainingVar, expectedFirstValue);
    if (res.valid) {
      markSuccess(5, res.message);
    } else {
      markError(5, res.message);
    }
  }

  function handleStep6() {
    setAttemptsCount((a) => a + 1);
    const res = validateSingleValueEquation(secondValInput, isolatedVar, expectedSecondValue);
    if (res.valid) {
      markSuccess(6, "Tuyệt vời! Kho có đúng 9 túi loại 2 kg và 6 túi loại 4 kg.");
    } else {
      markError(6, res.message);
    }
  }

  function computeFinalScore() {
    const firstTryBonuses = [1, 2, 3, 4, 5, 6].filter((s) => !firstTryWrong[s]).length;
    const base = 140 + firstTryBonuses * 10;
    const hintPenalty = hintsUsed * 10;
    return Math.max(120, Math.min(200, base - hintPenalty));
  }

  const totalBags = bag2 + bag4;
  const totalKg = bag2 * 2 + bag4 * 4;
  const tiltAngle = Math.max(-12, Math.min(12, (42 - totalKg) * 0.8));

  return (
    <MissionLayout
      fatherContext={fatherContext}
      playerGender={playerGender}
      messages={messages}
      aiAvailable={aiAvailable}
      onAddMessage={onAddMessage}
      onHintUsed={onHintUsed}
      quickPrompts={[
        "Con lập phương trình khối lượng thế nào ạ?",
        "Kiểm tra giúp con phép thế ở bước này",
        "Làm sao kiểm tra lại nghiệm vừa tìm?",
      ]}
    >
      <ConfettiBurst trigger={completed} />
      <div className="space-y-5">
        {/* Mother's Briefing + Live 2D Scale */}
        <div className="rounded-2xl border border-[#C7DFCE] bg-[#F2FBF5] p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <CharacterAvatar character={FAMILY_CHARACTERS.mother} size="md" highlight />
            <div className="flex-1">
              <div className="text-xs font-bold text-emerald-800">
                Màn 4 · Nhiệm vụ 2 · Kho nguyên liệu · +200 điểm tối đa
              </div>
              <h1 className="mt-0.5 font-display text-xl font-extrabold text-[#1E3A2B]">
                Kiểm tra nguyên liệu cùng Mẹ
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#254434]">
                Mẹ: “{motherEncouragement}”
              </p>
            </div>
          </div>

          {/* 2D Animated Weighing Scale Simulator */}
          <div className="mt-4 rounded-xl border border-[#BFE0CA] bg-white p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#254434]">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Bàn cân thử nghiệm ({totalBags}/15 túi)
              </span>
              <span className="math-expr tabular-nums">
                Đang cân: {totalKg} kg / Mục tiêu: 42 kg
              </span>
            </div>

            <div className="mt-3 flex items-center justify-center py-2">
              <div className="relative w-56">
                <div
                  className="flex items-center justify-between border-b-4 border-[#5C3D2E] pb-1 transition-transform duration-200"
                  style={{ transform: `rotate(${tiltAngle}deg)` }}
                >
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums">
                    {totalKg} kg
                  </span>
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900 tabular-nums">
                    Chuẩn 42 kg
                  </span>
                </div>
                <div className="mx-auto h-4 w-2 bg-[#5C3D2E]" />
                <div className="mx-auto h-2 w-16 rounded-full bg-[#8B5E3C]" />
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-lg border border-[#DCEADF] bg-[#F8FCF9] px-3 py-1.5">
                <span className="text-xs font-bold text-[#254434]">Túi 2 kg</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={completed || bag2 <= 0}
                    onClick={() => {
                      soundFX.playClick();
                      setBag2((v) => Math.max(0, v - 1));
                    }}
                    className="rounded border border-[#BFE0CA] bg-white p-1 disabled:opacity-40"
                    aria-label="Giảm túi 2kg"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="math-expr w-5 text-center text-sm font-bold tabular-nums">{bag2}</span>
                  <button
                    type="button"
                    disabled={completed || bag2 >= 15}
                    onClick={() => {
                      soundFX.playClick();
                      setBag2((v) => Math.min(15, v + 1));
                    }}
                    className="rounded border border-[#BFE0CA] bg-white p-1 disabled:opacity-40"
                    aria-label="Tăng túi 2kg"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#DCEADF] bg-[#F8FCF9] px-3 py-1.5">
                <span className="text-xs font-bold text-[#254434]">Túi 4 kg</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={completed || bag4 <= 0}
                    onClick={() => {
                      soundFX.playClick();
                      setBag4((v) => Math.max(0, v - 1));
                    }}
                    className="rounded border border-[#BFE0CA] bg-white p-1 disabled:opacity-40"
                    aria-label="Giảm túi 4kg"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="math-expr w-5 text-center text-sm font-bold tabular-nums">{bag4}</span>
                  <button
                    type="button"
                    disabled={completed || bag4 >= 15}
                    onClick={() => {
                      soundFX.playClick();
                      setBag4((v) => Math.min(15, v + 1));
                    }}
                    className="rounded border border-[#BFE0CA] bg-white p-1 disabled:opacity-40"
                    aria-label="Tăng túi 4kg"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Card */}
        <div className="rounded-2xl border border-[#E2D2BC] bg-[#FFFDF9] p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#6B5340] tabular-nums">
            <span>Tiến độ kiểm kho</span>
            <span>Bước {completed ? 6 : step}/6</span>
          </div>
          <div className="mt-2 grid grid-cols-6 gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-colors ${
                  completed || idx < step
                    ? "bg-[#2E7D5B]"
                    : idx === step
                    ? "bg-[#D97706]"
                    : "bg-[#E9DCC9]"
                }`}
              />
            ))}
          </div>

          {step > 1 && (
            <div className="mt-4 space-y-1 rounded-xl border border-[#E5D8C5] bg-[#FAF4EA]/70 p-3.5 text-xs text-[#4A2E1B]">
              <div className="font-bold">Tiến trình đã xác nhận:</div>
              {step > 1 && <div>• Đặt ẩn: x là số túi loại 2 kg, y là số túi loại 4 kg (x, y ∈ N*)</div>}
              {step > 2 && <div className="math-expr">• Hệ: x + y = 15 và 2x + 4y = 42</div>}
              {step > 3 && <div className="math-expr">• Rút ẩn: {isolatedVar} = 15 - {remainingVar}</div>}
              {step > 4 && (
                <div className="math-expr">
                  • Phép thế: {isolatedVar === "x" ? "2(15 - y) + 4y = 42" : "2x + 4(15 - x) = 42"}
                </div>
              )}
              {step > 5 && <div className="math-expr">• Tìm được: {remainingVar} = {expectedFirstValue}</div>}
              {completed && <div className="math-expr">• Tìm được: {isolatedVar} = {expectedSecondValue}</div>}
            </div>
          )}

          {!completed ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-5 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#3E2414]">
                {stepTitles[step]}
              </h2>

              {step === 1 && (
                <div className="space-y-2.5">
                  {[
                    {
                      id: "correct",
                      label: "Gọi x là số túi loại 2 kg, y là số túi loại 4 kg (x, y ∈ N* ; x, y < 15).",
                    },
                    {
                      id: "wrong1",
                      label: "Gọi x là khối lượng túi loại 1, y là khối lượng túi loại 2.",
                    },
                    {
                      id: "wrong2",
                      label: "Gọi x là số túi loại 2 kg, y là tổng khối lượng 42 kg.",
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setVarChoice(opt.id);
                      }}
                      className={`w-full rounded-xl border-2 p-3.5 text-left text-sm font-medium ${
                        varChoice === opt.id
                          ? "border-emerald-700 bg-emerald-50/70"
                          : "border-[#E4D5C1] bg-white hover:border-[#CBB499]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={!varChoice}
                    onClick={handleStep1}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] disabled:bg-stone-300 min-h-[44px]"
                  >
                    Kiểm tra Bước 1
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Từ dữ kiện 15 túi và tổng khối lượng 42 kg, con hãy nhập hoặc chạm ghép 2 phương trình:
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="m2-eq1" className="block text-xs font-bold text-[#4A2E1B]">
                        Phương trình theo số túi
                      </label>
                      <input
                        id="m2-eq1"
                        type="text"
                        value={eq1}
                        onFocus={() => setActiveEqField(1)}
                        onChange={(e) => setEq1(e.target.value)}
                        placeholder="Nhập phương trình 1..."
                        className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-emerald-700 focus:outline-none min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="m2-eq2" className="block text-xs font-bold text-[#4A2E1B]">
                        Phương trình theo khối lượng (kg)
                      </label>
                      <input
                        id="m2-eq2"
                        type="text"
                        value={eq2}
                        onFocus={() => setActiveEqField(2)}
                        onChange={(e) => setEq2(e.target.value)}
                        placeholder="Nhập phương trình 2..."
                        className="math-expr mt-1 w-full rounded-xl border border-[#D4BFA5] bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-emerald-700 focus:outline-none min-h-[44px]"
                      />
                    </div>
                  </div>
                  <MathTokenBar
                    tokens={["x", "y", "+", "-", "=", "2", "4", "15", "42"]}
                    onInsert={(tok) => {
                      const spacer = tok === "+" || tok === "-" || tok === "=" ? ` ${tok} ` : tok;
                      if (activeEqField === 1) setEq1((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
                      else setEq2((p) => (p + spacer).replace(/\s+/g, " ").trimStart());
                    }}
                    onClear={() => (activeEqField === 1 ? setEq1("") : setEq2(""))}
                  />
                  <button
                    type="button"
                    onClick={handleStep2}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
                  >
                    Kiểm tra Hệ phương trình
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Từ <span className="math-expr font-bold">x + y = 15</span>, con hãy rút một ẩn (<span className="math-expr font-bold">x = ...</span> hoặc <span className="math-expr font-bold">y = ...</span>):
                  </p>
                  <input
                    type="text"
                    value={isoInput}
                    onChange={(e) => setIsoInput(e.target.value)}
                    placeholder="Ví dụ: x = 15 - y"
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-emerald-700 focus:outline-none min-h-[46px]"
                  />
                  <MathTokenBar
                    tokens={["x", "y", "=", "15", "-", "+"]}
                    onInsert={(tok) => setIsoInput((p) => (p + (tok === "=" || tok === "-" || tok === "+" ? ` ${tok} ` : tok)).trimStart())}
                    onClear={() => setIsoInput("")}
                  />
                  <button
                    type="button"
                    onClick={handleStep3}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
                  >
                    Kiểm tra phép rút ẩn
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Thế <span className="math-expr font-bold">{isolatedVar} = 15 - {remainingVar}</span> vào phương trình{" "}
                    <span className="math-expr font-bold">2x + 4y = 42</span>:
                  </p>
                  <input
                    type="text"
                    value={subInput}
                    onChange={(e) => setSubInput(e.target.value)}
                    placeholder="Nhập phương trình một ẩn sau khi thế..."
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-emerald-700 focus:outline-none min-h-[46px]"
                  />
                  <MathTokenBar
                    tokens={["2", "4", "x", "y", "(", ")", "+", "-", "=", "15", "42"]}
                    onInsert={(tok) => setSubInput((p) => p + tok)}
                    onClear={() => setSubInput("")}
                  />
                  <button
                    type="button"
                    onClick={handleStep4}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
                  >
                    Kiểm tra phép thế
                  </button>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Giải phương trình một ẩn ở bước 4 để tìm giá trị của <span className="math-expr font-bold">{remainingVar}</span>:
                  </p>
                  <input
                    type="text"
                    value={firstValInput}
                    onChange={(e) => setFirstValInput(e.target.value)}
                    placeholder={`Nhập giá trị ${remainingVar}...`}
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-emerald-700 focus:outline-none min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={handleStep5}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
                  >
                    Kiểm tra giá trị {remainingVar}
                  </button>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3">
                  <p className="text-sm text-[#5A4332]">
                    Thay <span className="math-expr font-bold">{remainingVar} = {expectedFirstValue}</span> vào biểu thức ở bước 3 để tìm{" "}
                    <span className="math-expr font-bold">{isolatedVar}</span>:
                  </p>
                  <input
                    type="text"
                    value={secondValInput}
                    onChange={(e) => setSecondValInput(e.target.value)}
                    placeholder={`Nhập giá trị ${isolatedVar}...`}
                    className="math-expr w-full rounded-xl border border-[#D4BFA5] bg-white px-4 py-3 text-base font-semibold focus:border-emerald-700 focus:outline-none min-h-[46px]"
                  />
                  <button
                    type="button"
                    onClick={handleStep6}
                    className="rounded-xl bg-[#2E7D5B] px-6 py-2.5 font-display text-sm font-bold text-white hover:bg-[#236347] min-h-[44px]"
                  >
                    Xác nhận kết quả kho hàng
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-5 rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <PackageCheck className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-emerald-900">
                    Mẹ khen ngợi: Cân bằng 42 kg chuẩn xác!
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Kiểm tra lại: 9 + 6 = 15 túi · 2×9 + 4×6 = 18 + 24 = 42 kg.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 border border-emerald-200 tabular-nums">
                <div>
                  <div className="text-xs text-[#6B5340]">Túi loại 2 kg (x)</div>
                  <div className="font-display text-xl font-bold text-[#2C1E16]">9 túi</div>
                </div>
                <div>
                  <div className="text-xs text-[#6B5340]">Túi loại 4 kg (y)</div>
                  <div className="font-display text-xl font-bold text-[#2C1E16]">6 túi</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.playUnlock();
                  onComplete(computeFinalScore(), correctCount, attemptsCount);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#B45309] min-h-[44px]"
              >
                Mở khóa Quầy đóng gói (Nhiệm vụ 3)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}

          {feedback && (
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm font-medium ${
                feedback.ok
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-rose-300 bg-rose-50 text-rose-900"
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      </div>
    </MissionLayout>
  );
}
