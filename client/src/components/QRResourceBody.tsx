import { parseQRContentSections, sanitizeQRContent } from "@shared/qrParse";
import { stripAiFormatting } from "@shared/aiText";

interface Props {
  content: string;
  className?: string;
}

/** Youth-friendly sectioned QR body — never shows raw LINKS: text dumps */
export default function QRResourceBody({ content, className = "" }: Props) {
  const sections = parseQRContentSections(sanitizeQRContent(content));

  if (sections.length === 0) {
    return (
      <p className={`text-sm whitespace-pre-line leading-relaxed ${className}`}>
        {stripAiFormatting(sanitizeQRContent(content))}
      </p>
    );
  }

  // Single unstructured blob
  if (sections.length === 1 && sections[0].id === "overview") {
    return (
      <p className={`text-sm whitespace-pre-line leading-relaxed ${className}`}>
        {stripAiFormatting(sections[0].body)}
      </p>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {sections.map((section) => (
        <section key={section.id} className="space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-primary">{section.title}</h3>
          <p className="text-sm whitespace-pre-line leading-relaxed text-foreground">
            {stripAiFormatting(section.body)}
          </p>
        </section>
      ))}
    </div>
  );
}
