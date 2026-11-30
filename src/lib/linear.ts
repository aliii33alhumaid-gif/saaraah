export type Fraction = { num: number; den: number };

export type DetMatrix = {
  label: string;
  replace: "x" | "y" | "z" | null;
  matrix: number[][];
  value: number;
};

export type SolveStep = {
  title: string;
  body: string;
};

export type LinearResult = {
  valid: boolean;
  errors: string[];
  vars: 2 | 3;
  rows: number[][];
  equationTexts: string[];
  kind: "unique" | "infinite" | "none";
  dets: DetMatrix[];
  values: number[] | null;
  fractions: (Fraction | null)[] | null;
  residuals: number[] | null;
  rankA: number;
  rankAug: number;
  summary: string;
  note: string;
  steps: SolveStep[];
};

const EPS = 1e-9;

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function det2(m: number[][]): number {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

export function det3(m: number[][]): number {
  const [a, b, c] = m[0];
  const [d, e, f] = m[1];
  const [g, h, i] = m[2];
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

function rankOf(matrix: number[][]): number {
  const a = matrix.map((row) => [...row]);
  const rows = a.length;
  const cols = a[0]?.length ?? 0;
  let r = 0;
  for (let col = 0; col < cols && r < rows; col++) {
    let pivot = r;
    for (let i = r + 1; i < rows; i++) {
      if (Math.abs(a[i][col]) > Math.abs(a[pivot][col])) pivot = i;
    }
    if (Math.abs(a[pivot][col]) < EPS) continue;
    [a[r], a[pivot]] = [a[pivot], a[r]];
    const pivotVal = a[r][col];
    for (let c = col; c < cols; c++) a[r][c] /= pivotVal;
    for (let i = 0; i < rows; i++) {
      if (i === r) continue;
      const factor = a[i][col];
      if (Math.abs(factor) < EPS) continue;
      for (let c = col; c < cols; c++) a[i][c] -= factor * a[r][c];
    }
    r++;
  }
  return r;
}

export function formatNumber(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) < 1e-9) return "0";
  if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
  return String(parseFloat(value.toFixed(digits)));
}

/** Approximate a decimal by a "nice" fraction (denominator <= 100). */
export function toFraction(value: number, maxDen = 100): Fraction | null {
  if (!Number.isFinite(value) || Math.abs(value) > 1e8) return null;
  const sign = value < 0 ? -1 : 1;
  let x = Math.abs(value);
  let hPrev = 1;
  let hPrev2 = 0;
  let kPrev = 0;
  let kPrev2 = 1;

  for (let i = 0; i < 24; i++) {
    const a = Math.floor(x);
    const h = a * hPrev + hPrev2;
    const k = a * kPrev + kPrev2;
    if (k > maxDen) break;
    hPrev2 = hPrev;
    hPrev = h;
    kPrev2 = kPrev;
    kPrev = k;
    if (k > 0 && Math.abs(h / k - Math.abs(value)) < 1e-6) {
      const g = gcd(h, k);
      return { num: (sign * h) / g, den: k / g };
    }
    if (Math.abs(x - a) < 1e-12) break;
    x = 1 / (x - a);
    if (!Number.isFinite(x) || x > 1e9) break;
  }
  return null;
}

export function fractionText(f: Fraction): string {
  return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`;
}

function term(coef: number, variable: string): string {
  const abs = Math.abs(coef);
  const magnitude = Math.abs(abs - 1) < 1e-12 ? "" : formatNumber(abs);
  return `${magnitude}${variable}`;
}

function linearTerm(coef: number, variable: string, isFirst: boolean): string {
  const abs = Math.abs(coef);
  const magnitude = Math.abs(abs - 1) < 1e-12 ? "" : formatNumber(abs);
  if (isFirst) return `${coef < 0 ? "−" : ""}${magnitude}${variable}`;
  return `${coef < 0 ? "−" : "+"} ${magnitude}${variable}`;
}

export function formatEquation(row: number[], vars: 2 | 3): string {
  const coefCount = vars;
  const constant = row[coefCount];
  const parts: string[] = [];
  for (let i = 0; i < coefCount; i++) {
    const coef = row[i];
    if (Math.abs(coef) < EPS) continue;
    const variable = ["x", "y", "z"][i];
    const isFirst = parts.length === 0;
    const sign = coef < 0 ? "− " : isFirst ? "" : "+ ";
    parts.push(`${sign}${term(coef, variable)}`);
  }
  const left = parts.length ? parts.join(" ") : "0";
  const right = formatNumber(constant);
  return `${left} = ${right}`;
}

function systemText(rows: number[][], vars: 2 | 3): string {
  return rows.map((row) => formatEquation(row, vars)).join(" ، ");
}

function validate(rows: number[][], vars: 2 | 3): string[] {
  const errors: string[] = [];
  if (rows.length !== vars) errors.push("عدد المعادلات لا يطابق عدد المجهولات.");
  rows.forEach((row, i) => {
    if (row.length !== vars + 1) errors.push(`المعادلة رقم ${i + 1} غير مكتملة.`);
    const coefs = row.slice(0, vars);
    if (coefs.every((c) => Math.abs(c) < EPS)) {
      errors.push(`المعادلة رقم ${i + 1} جميع معاملاتها صفر.`);
    }
    if (row.some((c) => !Number.isFinite(c))) {
      errors.push(`المعادلة رقم ${i + 1} تحتوي على قيمة غير صالحة.`);
    }
  });
  return errors;
}

function augmented(rows: number[][]): number[][] {
  return rows.map((row) => [...row]);
}

export function solveLinearSystem(rows: number[][], vars: 2 | 3): LinearResult {
  const equationTexts = rows.map((row) => formatEquation(row, vars));
  const errors = validate(rows, vars);

  const base: LinearResult = {
    valid: errors.length === 0,
    errors,
    vars,
    rows,
    equationTexts,
    kind: "none",
    dets: [],
    values: null,
    fractions: null,
    residuals: null,
    rankA: 0,
    rankAug: 0,
    summary: "",
    note: "",
    steps: [],
  };

  if (!base.valid) {
    base.summary = "أدخل معاملات صالحة لحل النظام.";
    base.note = errors[0] ?? "تعذّر حساب النظام.";
    base.steps = [
      { title: "تحقق من المدخلات", body: "كل معادلة تحتاج معاملًا واحدًا على الأقل لا يساوي صفرًا." },
    ];
    return base;
  }

  const coefMatrix = rows.map((row) => row.slice(0, vars));
  const aug = augmented(rows);
  const rankA = rankOf(coefMatrix);
  const rankAug = rankOf(aug);

  const steps: SolveStep[] = [];
  steps.push({
    title: "ترتيب النظام",
    body: `${equationTexts.join(" ، ")}. نرتب المعاملات في مصفوفة، والثوابت في عمود مستقل.`,
  });

  if (vars === 2) {
    const [a1, b1, c1] = rows[0];
    const [a2, b2, c2] = rows[1];

    const D = a1 * b2 - a2 * b1;
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;

    const dets: DetMatrix[] = [
      { label: "D", replace: null, matrix: [[a1, b1], [a2, b2]], value: D },
      { label: "Dx", replace: "x", matrix: [[c1, b1], [c2, b2]], value: Dx },
      { label: "Dy", replace: "y", matrix: [[a1, c1], [a2, c2]], value: Dy },
    ];

    steps.push({
      title: "حساب المحددات",
      body: `D = ${formatNumber(D)} ، Dx = ${formatNumber(Dx)} ، Dy = ${formatNumber(Dy)}.`,
    });

    if (Math.abs(D) > EPS) {
      const x = Dx / D;
      const y = Dy / D;
      const values = [x, y];
      const fractions = values.map((v) => toFraction(v));
      const residuals = rows.map((row) => row[0] * x + row[1] * y - row[2]);

      steps.push({
        title: "تطبيق قاعدة كرامر",
        body: `x = Dx ÷ D = ${formatNumber(Dx)} ÷ ${formatNumber(D)} = ${formatNumber(x)} ، و y = Dy ÷ D = ${formatNumber(Dy)} ÷ ${formatNumber(D)} = ${formatNumber(y)}.`,
      });
      steps.push({
        title: "التحقق بالتعويض",
        body: `بالتعويض في المعادلتين نحصل على باقي يساوي ${residuals.map((r) => formatNumber(r)).join(" و ")}، ما يؤكد صحة الحل.`,
      });

      return {
        ...base,
        kind: "unique",
        dets,
        values,
        fractions,
        residuals,
        rankA,
        rankAug,
        summary: "حل وحيد — المستقيمان يتقاطعان في نقطة واحدة",
        note: "المستقيمان يتقاطعان في نقطة واحدة، لذلك للنظام حل وحيد.",
        steps,
      };
    }

    if (Math.abs(Dx) <= EPS && Math.abs(Dy) <= EPS) {
      const line =
        Math.abs(b1) > EPS
          ? `x = t ، y = ${formatNumber(c1 / b1)} ${linearTerm(-a1 / b1, "t", false)}`
          : `x = ${formatNumber(c1 / a1)} ، y = t`;
      steps.push({
        title: "قراءة النتيجة",
        body: "المحدد الأساسي يساوي صفرًا ومحددا Dx و Dy يساويان صفرًا أيضًا، والمعادلتان تمثلان المستقيم نفسه.",
      });
      return {
        ...base,
        kind: "infinite",
        dets,
        rankA,
        rankAug,
        summary: "لا نهائي من الحلول — المستقيمان منطبقان",
        note: `كل نقطة على المستقيم ${formatEquation(rows[0], vars)} تُعدّ حلًا. صيغة الحل العام: ${line}.`,
        steps,
      };
    }

    steps.push({
      title: "قراءة النتيجة",
      body: "المحدد الأساسي يساوي صفرًا بينما أحد المحددين Dx أو Dy لا يساوي صفرًا، ما يعني أن المستقيمين متوازيان ولا يتقاطعان.",
    });
    return {
      ...base,
      kind: "none",
      dets,
      rankA,
      rankAug,
      summary: "لا يوجد حل — المستقيمان متوازيان",
      note: "المستقيمان لهما الميل نفسه لكنهما يقطعان المحور في نقطتين مختلفتين، فلا توجد أي نقطة مشتركة.",
      steps,
    };
  }

  // 3 × 3
  const [a1, b1, c1, d1] = rows[0];
  const [a2, b2, c2, d2] = rows[1];
  const [a3, b3, c3, d3] = rows[2];

  const mD = [
    [a1, b1, c1],
    [a2, b2, c2],
    [a3, b3, c3],
  ];
  const mDx = [
    [d1, b1, c1],
    [d2, b2, c2],
    [d3, b3, c3],
  ];
  const mDy = [
    [a1, d1, c1],
    [a2, d2, c2],
    [a3, d3, c3],
  ];
  const mDz = [
    [a1, b1, d1],
    [a2, b2, d2],
    [a3, b3, d3],
  ];

  const D = det3(mD);
  const Dx = det3(mDx);
  const Dy = det3(mDy);
  const Dz = det3(mDz);

  const dets: DetMatrix[] = [
    { label: "D", replace: null, matrix: mD, value: D },
    { label: "Dx", replace: "x", matrix: mDx, value: Dx },
    { label: "Dy", replace: "y", matrix: mDy, value: Dy },
    { label: "Dz", replace: "z", matrix: mDz, value: Dz },
  ];

  steps.push({
    title: "حساب المحددات",
    body: `D = ${formatNumber(D)} ، Dx = ${formatNumber(Dx)} ، Dy = ${formatNumber(Dy)} ، Dz = ${formatNumber(Dz)}.`,
  });

  if (Math.abs(D) > EPS) {
    const values = [Dx / D, Dy / D, Dz / D];
    const fractions = values.map((v) => toFraction(v));
    const residuals = rows.map(
      (row) => row[0] * values[0] + row[1] * values[1] + row[2] * values[2] - row[3]
    );

    steps.push({
      title: "تطبيق قاعدة كرامر",
      body: `x = Dx ÷ D = ${formatNumber(values[0])} ، y = Dy ÷ D = ${formatNumber(values[1])} ، z = Dz ÷ D = ${formatNumber(values[2])}.`,
    });
    steps.push({
      title: "التحقق بالتعويض",
      body: `بالتعويض في المعادلات الثلاث يتحقق كل من القيود الثلاثة، وباقي التعويض يقارب الصفر.`,
    });

    return {
      ...base,
      kind: "unique",
      dets,
      values,
      fractions,
      residuals,
      rankA,
      rankAug,
      summary: "حل وحيد — المستويات الثلاثة تلتقي في نقطة واحدة",
      note: "المستويات الثلاثة تلتقي في نقطة واحدة، لذلك للنظام حل وحيد.",
      steps,
    };
  }

  if (rankA === rankAug) {
    steps.push({
      title: "قراءة النتيجة",
      body: `رتبة مصفوفة المعاملات (${rankA}) تساوي رتبة المصفوفة المعززة (${rankAug})، والمحدد الأساسي يساوي صفرًا، فالنظام له عدد لا نهائي من الحلول.`,
    });
    return {
      ...base,
      kind: "infinite",
      dets,
      rankA,
      rankAug,
      summary: "لا نهائي من الحلول — المستويات تتقاطع على خطّ",
      note: "المستويات الثلاثة لا تلتقي في نقطة واحدة بل تشترك في خطّ مستقيم، وكل نقطة عليه تُعدّ حلًا للنظام.",
      steps,
    };
  }

  steps.push({
    title: "قراءة النتيجة",
    body: `رتبة مصفوفة المعاملات (${rankA}) تختلف عن رتبة المصفوفة المعززة (${rankAug})، ما يعني أن النظام غير متّسق.`,
  });
  return {
    ...base,
    kind: "none",
    dets,
    rankA,
    rankAug,
    summary: "لا يوجد حل — المستويات لا تلتقي",
    note: "المستويات الثلاثة لا تشترك في أي نقطة، فلا توجد قيم للمتغيرات تحقق المعادلات معًا.",
    steps,
  };
}

export function systemLabel(rows: number[][], vars: 2 | 3): string {
  return systemText(rows, vars);
}
