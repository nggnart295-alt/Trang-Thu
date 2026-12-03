export interface ValidationResult {
  valid: boolean;
  message: string;
  detectedVar?: "x" | "y";
  normalizedExpr?: string;
}

type Token =
  | { type: "num"; value: number }
  | { type: "var"; name: "x" | "y" }
  | { type: "op"; op: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };

function normalizeMathString(raw: string): string {
  let s = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/×|·/g, "*")
    .replace(/÷|:/g, "/")
    .replace(/−|–|—/g, "-")
    .replace(/,/g, ".");

  // Convert Vietnamese thousand separators like 1.400 or 50.000 to 1400 / 50000
  s = s.replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2");
  return s;
}

function tokenize(expr: string): Token[] {
  const s = normalizeMathString(expr);
  if (!s) throw new Error("Empty expression");

  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if ((ch >= "0" && ch <= "9") || ch === ".") {
      let numStr = "";
      let dotCount = 0;
      while (i < s.length && ((s[i] >= "0" && s[i] <= "9") || s[i] === ".")) {
        if (s[i] === ".") dotCount++;
        numStr += s[i];
        i++;
      }
      if (dotCount > 1 || numStr === ".") throw new Error("Invalid number");
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error("Invalid number");
      tokens.push({ type: "num", value: val });
    } else if (ch === "x" || ch === "y") {
      tokens.push({ type: "var", name: ch });
      i++;
    } else if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", op: ch });
      i++;
    } else if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
    } else if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
    } else {
      throw new Error(`Unexpected char: ${ch}`);
    }
  }

  // Insert implicit multiplication: 2x, 2(y), (x)(y), x(2), )x
  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevEndsAtom = prev.type === "num" || prev.type === "var" || prev.type === "rparen";
      const currStartsAtom = curr.type === "var" || curr.type === "lparen" || (curr.type === "num" && prev.type !== "num");
      if (prevEndsAtom && currStartsAtom) {
        out.push({ type: "op", op: "*" });
      }
    }
    out.push(curr);
  }
  return out;
}

function evaluateTokens(tokens: Token[], xVal: number, yVal: number): number {
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (true) {
      const t = peek();
      if (t && t.type === "op" && (t.op === "+" || t.op === "-")) {
        consume();
        const right = parseTerm();
        left = t.op === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (true) {
      const t = peek();
      if (t && t.type === "op" && (t.op === "*" || t.op === "/")) {
        consume();
        const right = parseFactor();
        if (t.op === "/") {
          if (Math.abs(right) < 1e-12) throw new Error("Division by zero");
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseFactor(): number {
    const t = peek();
    if (!t) throw new Error("Unexpected end");

    if (t.type === "op" && (t.op === "+" || t.op === "-")) {
      consume();
      const v = parseFactor();
      return t.op === "-" ? -v : v;
    }
    if (t.type === "num") {
      consume();
      return t.value;
    }
    if (t.type === "var") {
      consume();
      return t.name === "x" ? xVal : yVal;
    }
    if (t.type === "lparen") {
      consume();
      const inner = parseExpr();
      const close = peek();
      if (!close || close.type !== "rparen") throw new Error("Missing )");
      consume();
      return inner;
    }
    throw new Error("Syntax error");
  }

  const result = parseExpr();
  if (pos !== tokens.length) throw new Error("Trailing tokens");
  if (!Number.isFinite(result)) throw new Error("Non-finite result");
  return result;
}

const TEST_POINTS: Array<[number, number]> = [
  [1.7, 2.3],
  [-3.1, 5.4],
  [7.2, -1.9],
  [0.5, 4.1],
  [11.3, 8.7],
  [-2.4, -6.5],
];

export function evaluateExpression(expr: string, xVal: number, yVal: number): number | null {
  try {
    const tokens = tokenize(expr);
    return evaluateTokens(tokens, xVal, yVal);
  } catch {
    return null;
  }
}

export function areExpressionsEquivalent(exprA: string, exprB: string): boolean {
  try {
    const tokA = tokenize(exprA);
    const tokB = tokenize(exprB);
    for (const [x, y] of TEST_POINTS) {
      const a = evaluateTokens(tokA, x, y);
      const b = evaluateTokens(tokB, x, y);
      if (Math.abs(a - b) > 1e-6) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function parseEquationSides(raw: string): { lhs: string; rhs: string } | null {
  const parts = raw.split("=");
  if (parts.length !== 2) return null;
  const lhs = parts[0].trim();
  const rhs = parts[1].trim();
  if (!lhs || !rhs) return null;
  return { lhs, rhs };
}

export function areEquationsEquivalent(eqA: string, eqB: string): boolean {
  const parsedA = parseEquationSides(eqA);
  const parsedB = parseEquationSides(eqB);
  if (!parsedA || !parsedB) return false;

  try {
    const tokAL = tokenize(parsedA.lhs);
    const tokAR = tokenize(parsedA.rhs);
    const tokBL = tokenize(parsedB.lhs);
    const tokBR = tokenize(parsedB.rhs);

    let ratio: number | null = null;
    for (const [x, y] of TEST_POINTS) {
      const diffA = evaluateTokens(tokAL, x, y) - evaluateTokens(tokAR, x, y);
      const diffB = evaluateTokens(tokBL, x, y) - evaluateTokens(tokBR, x, y);

      if (Math.abs(diffB) < 1e-9) {
        if (Math.abs(diffA) > 1e-6) return false;
        continue;
      }
      const r = diffA / diffB;
      if (Math.abs(r) < 1e-9) return false;
      if (ratio === null) {
        ratio = r;
      } else if (Math.abs(r - ratio) > 1e-5 * Math.max(1, Math.abs(ratio))) {
        return false;
      }
    }
    return ratio !== null;
  } catch {
    return false;
  }
}

export function usesOnlyVariable(raw: string, allowedVar: "x" | "y"): boolean {
  const s = normalizeMathString(raw);
  const forbidden = allowedVar === "x" ? "y" : "x";
  return !s.includes(forbidden) && s.includes(allowedVar);
}

export function validateSystemPair(
  input1: string,
  input2: string,
  expected1: string,
  expected2: string
): ValidationResult {
  if (!input1.trim() || !input2.trim()) {
    return { valid: false, message: "Con hãy nhập đầy đủ cả hai phương trình của hệ nhé!" };
  }

  if (!parseEquationSides(input1) || !parseEquationSides(input2)) {
    return { valid: false, message: "Mỗi phương trình cần có một dấu '=' ở giữa hai vế (ví dụ: x + y = 20)." };
  }

  if (areEquationsEquivalent(input1, input2)) {
    return { valid: false, message: "Hai phương trình con nhập đang biểu diễn cùng một dữ kiện. Hãy kiểm tra lại phương trình còn lại nhé!" };
  }

  const directMatch =
    areEquationsEquivalent(input1, expected1) && areEquationsEquivalent(input2, expected2);
  const swappedMatch =
    areEquationsEquivalent(input1, expected2) && areEquationsEquivalent(input2, expected1);

  if (directMatch || swappedMatch) {
    return { valid: true, message: "Tuyệt vời! Hệ phương trình con lập hoàn toàn chính xác." };
  }

  const eq1Ok = areEquationsEquivalent(input1, expected1) || areEquationsEquivalent(input1, expected2);
  const eq2Ok = areEquationsEquivalent(input2, expected1) || areEquationsEquivalent(input2, expected2);

  if (eq1Ok && !eq2Ok) {
    return { valid: false, message: "Phương trình thứ nhất đúng rồi, nhưng phương trình thứ hai chưa khớp dữ kiện bài toán. Con đọc lại số liệu nhé!" };
  }
  if (!eq1Ok && eq2Ok) {
    return { valid: false, message: "Phương trình thứ hai đúng rồi, nhưng phương trình thứ nhất chưa khớp dữ kiện bài toán." };
  }

  return { valid: false, message: "Cả hai phương trình chưa đúng với dữ kiện đề bài. Con kiểm tra lại hệ số của x, y và vế phải nhé!" };
}

export function validateIsolation(
  input: string,
  sumTotal: number
): ValidationResult {
  const parsed = parseEquationSides(input);
  if (!parsed) {
    return { valid: false, message: "Con hãy viết dạng rút ẩn có dấu '=', ví dụ x = ... hoặc y = ..." };
  }

  const lhs = normalizeMathString(parsed.lhs);
  const rhs = normalizeMathString(parsed.rhs);

  if (lhs !== "x" && lhs !== "y") {
    return { valid: false, message: "Con hãy đưa một ẩn đứng riêng ở vế trái (ví dụ: x = ... hoặc y = ...)." };
  }

  const isolatedVar = lhs as "x" | "y";
  const otherVar = isolatedVar === "x" ? "y" : "x";

  if (!usesOnlyVariable(rhs, otherVar)) {
    return { valid: false, message: `Vế phải phải biểu diễn ${isolatedVar} theo ẩn ${otherVar} nhé.` };
  }

  const correctExpr = `${sumTotal} - ${otherVar}`;
  const signMistakeExpr = `${sumTotal} + ${otherVar}`;

  if (areExpressionsEquivalent(rhs, signMistakeExpr)) {
    return {
      valid: false,
      message: `Con kiểm tra lại phép chuyển vế nhé! Khi chuyển +${otherVar} sang vế phải, dấu của ${otherVar} phải đổi thành -${otherVar}.`,
    };
  }

  if (areExpressionsEquivalent(rhs, correctExpr)) {
    return {
      valid: true,
      detectedVar: isolatedVar,
      normalizedExpr: `${isolatedVar} = ${sumTotal} - ${otherVar}`,
      message: `Chính xác! Con đã rút được ${isolatedVar} = ${sumTotal} - ${otherVar}.`,
    };
  }

  return {
    valid: false,
    message: `Biểu thức chưa đúng với phương trình tổng x + y = ${sumTotal}. Con thử biến đổi lại nhé!`,
  };
}

export function validateSubstitutionEquation(
  input: string,
  isolatedVar: "x" | "y",
  sumTotal: number,
  secondEq: string,
  coeffX: number,
  coeffY: number,
  rhsTotal: number
): ValidationResult {
  const parsed = parseEquationSides(input);
  if (!parsed) {
    return { valid: false, message: "Con hãy nhập phương trình có dấu '=' sau khi thực hiện phép thế." };
  }

  const remainingVar: "x" | "y" = isolatedVar === "x" ? "y" : "x";

  // Check if student substituted back into x + y = sumTotal (gives identity sumTotal = sumTotal)
  const testLeft = evaluateExpression(parsed.lhs, 3, 7);
  const testRight = evaluateExpression(parsed.rhs, 3, 7);
  const testLeft2 = evaluateExpression(parsed.lhs, 10, 2);
  const testRight2 = evaluateExpression(parsed.rhs, 10, 2);
  if (
    testLeft !== null &&
    testRight !== null &&
    testLeft2 !== null &&
    testRight2 !== null &&
    Math.abs(testLeft - testRight) < 1e-6 &&
    Math.abs(testLeft2 - testRight2) < 1e-6
  ) {
    return {
      valid: false,
      message: "Hình như con vừa thế ngược lại vào chính phương trình ban đầu nên hai vế triệt tiêu hết ẩn! Hãy thế vào phương trình thứ hai nhé.",
    };
  }

  if (!usesOnlyVariable(input, remainingVar)) {
    return {
      valid: false,
      message: `Sau khi thế ${isolatedVar}, phương trình mới chỉ được chứa một ẩn duy nhất là ${remainingVar} thôi nhé!`,
    };
  }

  const expectedSub =
    isolatedVar === "x"
      ? `${coeffX}*(${sumTotal} - y) + ${coeffY}*y = ${rhsTotal}`
      : `${coeffX}*x + ${coeffY}*(${sumTotal} - x) = ${rhsTotal}`;

  // Detect forgetting distributive multiplication: e.g. 2(20-y) -> 40 - y instead of 40 - 2y
  const forgotDistribute =
    isolatedVar === "x"
      ? `${coeffX * sumTotal} - y + ${coeffY}*y = ${rhsTotal}`
      : `${coeffX}*x + ${coeffY * sumTotal} - x = ${rhsTotal}`;

  if (areEquationsEquivalent(input, forgotDistribute)) {
    const coeff = isolatedVar === "x" ? coeffX : coeffY;
    return {
      valid: false,
      message: `Cẩn thận lỗi nhân phân phối nhé! Khi nhân ${coeff} vào (${sumTotal} - ${remainingVar}), con phải nhân ${coeff} với cả ${remainingVar} nữa!`,
    };
  }

  if (areEquationsEquivalent(input, expectedSub)) {
    return {
      valid: true,
      message: `Chuẩn xác! Con đã thế đúng biểu thức vào phương trình ${secondEq}.`,
    };
  }

  return {
    valid: false,
    message: `Phương trình một ẩn chưa khớp với phép thế vào ${secondEq}. Con kiểm tra lại dấu ngoặc và các hệ số nhé!`,
  };
}

export function parseVietnameseNumber(raw: string): number | null {
  const cleaned = normalizeMathString(raw);
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function validateSingleValueEquation(
  raw: string,
  expectedVar: "x" | "y",
  expectedValue: number
): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, message: "Con hãy nhập giá trị tìm được nhé!" };
  }

  // Accept either plain number "10" or "y = 10"
  const eq = parseEquationSides(trimmed);
  if (eq) {
    const lhs = normalizeMathString(eq.lhs);
    if (lhs !== expectedVar) {
      return { valid: false, message: `Ở bước này mình đang tìm giá trị của ẩn ${expectedVar} con nhé.` };
    }
    const val = parseVietnameseNumber(eq.rhs);
    if (val === null) {
      return { valid: false, message: "Vế phải cần là một số cụ thể." };
    }
    if (Math.abs(val - expectedValue) < 1e-6) {
      return { valid: true, message: `Đúng rồi! ${expectedVar} = ${expectedValue}.` };
    }
    return { valid: false, message: `Giá trị ${expectedVar} = ${val} chưa đúng. Con kiểm tra lại phép tính thu gọn và chia hệ số nhé!` };
  }

  const num = parseVietnameseNumber(trimmed);
  if (num === null) {
    return { valid: false, message: `Con hãy nhập một số hoặc viết ${expectedVar} = ...` };
  }
  if (Math.abs(num - expectedValue) < 1e-6) {
    return { valid: true, message: `Chính xác! ${expectedVar} = ${expectedValue}.` };
  }
  return { valid: false, message: `Kết quả ${num} chưa chính xác, con tính lại cẩn thận nhé!` };
}
