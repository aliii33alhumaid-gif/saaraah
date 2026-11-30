const ARABIC_BLOCKS =
  "\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF";

const TOKEN_RE = new RegExp(`(\\*\\*[^*]+\\*\\*)|([^${ARABIC_BLOCKS}]+)`, "g");
const HAS_ARABIC_RE = new RegExp(`[${ARABIC_BLOCKS}]`);

/**
 * Renders mixed Arabic / Latin math text so that numbers and equations keep
 * left-to-right order inside a right-to-left paragraph.
 */
export function RichText({ text }: { text: string }) {
  const tokens = text
    .split(TOKEN_RE)
    .filter((token): token is string => typeof token === "string" && token.length > 0);

  return (
    <>
      {tokens.map((token, index) => {
        if (token.startsWith("**") && token.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-[var(--emerald)]">
              {token.slice(2, -2)}
            </strong>
          );
        }
        if (!HAS_ARABIC_RE.test(token)) {
          return (
            <span key={index} dir="ltr" className="math">
              {token}
            </span>
          );
        }
        return <span key={index}>{token}</span>;
      })}
    </>
  );
}
