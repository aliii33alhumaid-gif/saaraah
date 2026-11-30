import ZAI from "z-ai-web-dev-sdk";
import { NextResponse } from "next/server";

export const maxDuration = 40;

const SYSTEM_PROMPT = `أنت مدرّس رياضيات عربي تشرح حل أنظمة المعادلات الخطية لطلاب السنة الأولى الجامعية.
اكتب بالعربية الفصحى الواضحة فقط، في 3 إلى 5 فقرات قصيرة، كل فقرة من جملة إلى ثلاث جمل.
لا تستخدم عناوين Markdown ولا الرموز # أو * ولا صيغة LaTeX.
استخدم الأرقام الغربية والرموز + - = / فقط، واكتب المعادلات بصيغة بسيطة مثل: 2x + 3y = 7.
ابدأ بتحديد نوع النظام (حل وحيد أو عدد لا نهائي من الحلول أو لا يوجد حل) وسبب ذلك.
ثم اشرح فكرة قاعدة كرامر والمحددات، ثم النتيجة العددية، واختم بتفسير هندسي للمستقيمات أو المستويات.
لا تذكر أنك نموذج ذكاء اصطناعي، ولا تضف مقدمات أو خواتم عامة.`;

type ExplainBody = {
  equations?: string[];
  vars?: number;
  kind?: string;
  values?: (number | null)[] | null;
  summary?: string;
  note?: string;
  steps?: string[];
};

export async function POST(request: Request) {
  let body: ExplainBody;
  try {
    body = (await request.json()) as ExplainBody;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const equations = body.equations ?? [];
  if (!equations.length) {
    return NextResponse.json({ error: "لا توجد معادلات" }, { status: 400 });
  }

  const values = (body.values ?? [])
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value))
    .map((value, index) => `${["x", "y", "z"][index]} = ${Number(value.toFixed(4))}`)
    .join("، ");

  const userPrompt = [
    "اشرح هذا النظام الخطي:",
    `المعادلات: ${equations.join(" ، ")}`,
    `عدد المجهولات: ${body.vars ?? equations.length}`,
    `نوع النظام: ${
      body.kind === "unique"
        ? "حل وحيد"
        : body.kind === "infinite"
          ? "عدد لا نهائي من الحلول"
          : "لا يوجد حل"
    }`,
    body.summary ? `النتيجة: ${body.summary}` : "",
    values ? `القيم: ${values}` : "",
    body.steps?.length ? `الخطوات المحسوبة: ${body.steps.join(" | ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      thinking: { type: "disabled" },
      stream: false,
    });

    const explanation = completion.choices?.[0]?.message?.content?.trim();
    if (!explanation) throw new Error("empty completion");

    // Split long model output into short readable paragraphs (max two sentences each).
    const sentences = explanation.split(/\n+/).flatMap((line) => line.split(/(?<=[.؟!])\s+/));
    const chunks: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) {
      chunks.push(sentences.slice(i, i + 2).join(" ").trim());
    }
    const formatted = chunks.filter(Boolean).join("\n\n");

    return NextResponse.json({ explanation: formatted });
  } catch (error) {
    console.error("explain failed:", error);
    return NextResponse.json({ error: "تعذّر توليد الشرح" }, { status: 502 });
  }
}
