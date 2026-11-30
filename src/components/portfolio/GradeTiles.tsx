import type { GradeItem } from "@/types/portfolio";
import { BeforeAfterSlider } from "./BeforeAfterSlider";

const FALLBACK_GRADES: GradeItem[] = [
  {
    n: "01",
    label: "WARM DUSK",
    before:
      "https://images.unsplash.com/photo-1500043357865-c6b8827edf10?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1500043357865-c6b8827edf10?w=1200&auto=format&fit=crop",
  },
  {
    n: "02",
    label: "TEAL & ORANGE",
    before:
      "https://images.unsplash.com/photo-1519638831568-d9897f54ed69?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1519638831568-d9897f54ed69?w=1200&auto=format&fit=crop",
  },
  {
    n: "03",
    label: "MOODY FILM",
    before:
      "https://images.unsplash.com/photo-1502303756781-9b2775b64143?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1502303756781-9b2775b64143?w=1200&auto=format&fit=crop",
  },
];

export function GradeTiles({ localGradeTiles }: { localGradeTiles?: GradeItem[] }) {
  const grades = localGradeTiles && localGradeTiles.length > 0 ? localGradeTiles : FALLBACK_GRADES;

  const lgSpan =
    grades.length === 1
      ? "lg:col-span-12"
      : grades.length === 2
        ? "lg:col-span-6"
        : grades.length === 4
          ? "lg:col-span-3"
          : "lg:col-span-4";

  return (
    <>
      {grades.map((g, i) => (
        <section
          key={g.n}
          id={i === 0 ? "grade" : undefined}
          className={`tile col-span-6 p-3 md:col-span-2 ${lgSpan} lg:row-span-1`}
          style={{
            background: i % 2 === 0 ? "var(--teal)" : "var(--orange)",
            color: "var(--ink)",
          }}
        >
          <div className="mb-2 flex items-center justify-end">
            <span
              className="sticker"
              style={{ background: "var(--ink)", color: "var(--y)", fontSize: 9 }}
            >
              DRAG ↔
            </span>
          </div>
          <BeforeAfterSlider {...g} />
        </section>
      ))}
    </>
  );
}
