import ZAI from "z-ai-web-dev-sdk";

async function main() {
  const zai = await ZAI.create();
  const res = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: "أنت مدرّس رياضيات. أجب بالعربية في سطرين فقط." },
      { role: "user", content: "اشرح باختصار قاعدة كرامر." },
    ],
    thinking: { type: "disabled" },
    stream: false,
  });
  console.log(res.choices?.[0]?.message?.content);
}
main().catch((e) => { console.error("ERR", e?.message || e); process.exit(1); });
