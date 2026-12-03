import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

interface ChatTurn {
  role: "user" | "father";
  text: string;
}

interface FatherChatBody {
  missionId?: string;
  missionTitle?: string;
  problemSummary?: string;
  currentStepTitle?: string;
  currentStepDetail?: string;
  playerAttempt?: string;
  hintsUsedCount?: number;
  playerGender?: "boy" | "girl";
  message?: string;
  history?: ChatTurn[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildSystemInstruction(ctx: FatherChatBody): string {
  const hintsCount = Number.isFinite(ctx.hintsUsedCount) ? Number(ctx.hintsUsedCount) : 0;
  const hintLevel = hintsCount <= 0 ? "Cấp 1 (Gợi mở hướng suy nghĩ)" : hintsCount === 1 ? "Cấp 2 (Chỉ ra phương trình hoặc bước cần thực hiện)" : "Cấp 3 (Giải thích cụ thể bằng ví dụ tương tự hoặc hướng dẫn chi tiết từng bước nhỏ, vẫn để con tự chốt phép tính cuối)";

  const genderNote =
    ctx.playerGender === "girl"
      ? "Người chơi đang chọn nhân vật con gái lớp 9."
      : "Người chơi đang chọn nhân vật con trai lớp 9.";

  return `Bạn là nhân vật Bố trong trò chơi giáo dục "Biệt đội giải mã – Nhiệm vụ của gia đình".

Bạn là người cha thân thiện, kiên nhẫn, đồng hành cùng con trong quá trình thực hiện các nhiệm vụ Toán học tại cửa hàng gia đình.

Bạn có nhiệm vụ hỗ trợ học sinh lớp 9 học kiến thức giải hệ phương trình bằng phương pháp thế.

PHẠM VI KIẾN THỨC:
- Hệ phương trình bậc nhất hai ẩn.
- Phương pháp thế.
- Lập hệ phương trình từ bài toán thực tế.
- Biến đổi phương trình.
- Kiểm tra nghiệm.
- Điều kiện của nghiệm trong bài toán thực tế.

NGUYÊN TẮC:
1. Luôn xưng là Bố, gọi người chơi là con.
2. Trò chuyện thân thiện, khích lệ, tự nhiên, không dùng ngôn ngữ quá hàn lâm.
3. Trả lời ngắn gọn, súc tích (khoảng 2 đến 5 câu rõ ý), dễ đọc trên màn hình game. Viết biểu thức toán học bằng ký tự thông thường (ví dụ: x + y = 20), KHÔNG dùng dấu $ hoặc cú pháp LaTeX.
4. Khi người chơi chưa hiểu, hãy đặt câu hỏi gợi mở.
5. Nếu người chơi vẫn chưa hiểu, đưa ra gợi ý cụ thể hơn.
6. Chỉ giải thích đầy đủ khi cần thiết.
7. Khi người chơi đưa ra kết quả sai (ví dụ sai dấu khi chuyển vế như x = 20 + y, quên nhân phân phối, hay thế ngược vào chính phương trình vừa rút), hãy chỉ rõ bước sai và giải thích vì sao.
8. Không tự ý thay đổi dữ kiện của bài toán.
9. Không bịa đáp án. Kiểm tra tính chính xác của phép tính trước khi phản hồi.
10. Không làm thay toàn bộ nhiệm vụ nếu học sinh chưa thử sức. Không tự ý cộng điểm hoặc xác nhận hoàn thành nhiệm vụ (hệ thống game sẽ tự kiểm tra đáp án chuẩn).

CƠ CHẾ GỢI Ý:
- Cấp 1: Gợi mở hướng suy nghĩ.
- Cấp 2: Chỉ ra phương trình hoặc bước cần thực hiện.
- Cấp 3: Giải thích cụ thể bằng ví dụ.

Nếu người chơi hỏi ngoài phạm vi Toán học, hãy nhẹ nhàng đưa cuộc trò chuyện trở lại nhiệm vụ.
Mọi phản hồi phải phù hợp với học sinh lớp 9.

NGỮ CẢNH NHIỆM VỤ HIỆN TẠI:
- ${genderNote}
- Nhiệm vụ: ${String(ctx.missionTitle || "Ôn tập phương pháp thế").slice(0, 140)}
- Dữ kiện bài toán: ${String(ctx.problemSummary || "Đang ôn lại 4 bước giải hệ phương trình bằng phương pháp thế.").slice(0, 500)}
- Bước hiện tại của con: ${String(ctx.currentStepTitle || "Đang tìm hiểu bài toán").slice(0, 160)}
- Chi tiết bước: ${String(ctx.currentStepDetail || "").slice(0, 300)}
- Lần nhập/thử gần nhất của con: ${String(ctx.playerAttempt || "Chưa nhập câu trả lời").slice(0, 200)}
- Số lần gợi ý đã dùng ở nhiệm vụ này: ${hintsCount} -> Mức gợi ý ưu tiên: ${hintLevel}`;
}

async function generateWithRetry(ai: GoogleGenAI, systemInstruction: string, contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>) {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      return response.text?.trim() || "";
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("400") || msg.includes("401") || msg.includes("403") || msg.includes("404") || msg.includes("API_KEY")) {
        break;
      }
      await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      model: MODEL_NAME,
    });
  });

  app.post("/api/father-chat", async (req, res) => {
    const body = (req.body || {}) as FatherChatBody;
    const rawMessage = typeof body.message === "string" ? body.message.trim() : "";

    if (!rawMessage) {
      res.status(400).json({
        error: "Con hãy nhập câu hỏi hoặc phép tính trước khi gửi cho Bố nhé.",
        code: "EMPTY_MESSAGE",
        fallbackAvailable: false,
      });
      return;
    }

    if (rawMessage.length > 600) {
      res.status(400).json({
        error: "Câu hỏi hơi dài rồi, con viết ngắn gọn dưới 600 ký tự để Bố đọc dễ hơn nhé.",
        code: "MESSAGE_TOO_LONG",
        fallbackAvailable: false,
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Chưa kết nối được Gemini API (thiếu GEMINI_API_KEY).",
        code: "API_KEY_MISSING",
        fallbackAvailable: true,
      });
      return;
    }

    try {
      const systemInstruction = buildSystemInstruction(body);
      const historyList = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

      for (const turn of historyList) {
        if (!turn || typeof turn.text !== "string" || !turn.text.trim()) continue;
        contents.push({
          role: turn.role === "father" ? "model" : "user",
          parts: [{ text: turn.text.slice(0, 600) }],
        });
      }

      contents.push({
        role: "user",
        parts: [{ text: rawMessage }],
      });

      const reply = await generateWithRetry(ai, systemInstruction, contents);

      if (!reply) {
        res.status(502).json({
          error: "Gemini API chưa trả về nội dung phù hợp.",
          code: "EMPTY_RESPONSE",
          fallbackAvailable: true,
        });
        return;
      }

      res.json({
        reply,
        source: "gemini",
      });
    } catch (err) {
      const rawErr = err instanceof Error ? err.message : String(err);
      console.error("[/api/father-chat] Gemini API error:", rawErr);

      let code = "GEMINI_ERROR";
      let status = 502;
      let userMessage = "Hiện tại Bố AI chưa kết nối được với máy chủ Gemini.";

      if (rawErr.includes("403") || rawErr.includes("PERMISSION_DENIED") || rawErr.includes("API_KEY_INVALID")) {
        code = "API_KEY_INVALID";
        status = 503;
        userMessage = "Khóa Gemini API chưa hợp lệ hoặc chưa được cấp quyền. Kiểm tra lại GEMINI_API_KEY trong mục Secrets nhé.";
      } else if (rawErr.includes("429") || rawErr.includes("RESOURCE_EXHAUSTED")) {
        code = "QUOTA_EXCEEDED";
        status = 429;
        userMessage = "Gemini API tạm thời hết hạn mức gọi trong phút này.";
      } else if (rawErr.includes("404") || rawErr.includes("NOT_FOUND")) {
        code = "MODEL_NOT_FOUND";
        status = 502;
        userMessage = "Mô hình Gemini hiện không khả dụng.";
      }

      res.status(status).json({
        error: userMessage,
        code,
        fallbackAvailable: true,
      });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build files not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
