import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Max 100 characters"),
  email: z.string().trim().email("Invalid email").max(255, "Max 255 characters"),
  projectType: z.enum(["Photography", "Videography", "Video Editing", "Colour Grading", "Other"]),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")
    .optional()
    .or(z.literal("")),
  budget: z.enum(["<₹25k", "₹25–75k", "₹75k–2L", "2L+", "Not sure"]),
  message: z.string().trim().min(1, "Message is required").max(1000, "Max 1000 characters"),
});

type InquiryForm = z.infer<typeof inquirySchema>;

const EMAIL_ADDRESS = "Nandannabodit.work@gmail.com";

export function ContactTile() {
  const formId = useId();
  const [form, setForm] = useState<InquiryForm>({
    name: "",
    email: "",
    projectType: "Photography",
    eventDate: "",
    budget: "Not sure",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryForm, string>>>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const set = <K extends keyof InquiryForm>(k: K, v: InquiryForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const copyEmail = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        setCopyStatus("copied");
      } else {
        setCopyStatus("failed");
      }
    } catch {
      setCopyStatus("failed");
    }
    copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 2500);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsed = inquirySchema.safeParse(form);
    if (!parsed.success) {
      const errs: Partial<Record<keyof InquiryForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof InquiryForm;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setSubmittedNotice(true);
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    submitTimerRef.current = setTimeout(() => setIsSubmitting(false), 3000);

    const d = parsed.data;
    const subject = `Inquiry · ${d.projectType} · ${d.name}`;
    const body = [
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Project type: ${d.projectType}`,
      d.eventDate ? `Date: ${d.eventDate}` : null,
      `Budget: ${d.budget}`,
      "",
      "Brief:",
      d.message,
    ]
      .filter(Boolean)
      .join("\n");

    window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  const fieldStyle: CSSProperties = {
    width: "100%",
    background: "var(--canvas)",
    color: "var(--ink)",
    border: "3px solid var(--y)",
    padding: "10px 12px",
    fontFamily: "var(--font-mono)",
    fontSize: 14,
    outline: "none",
  };
  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: 6,
    color: "var(--y)",
  };
  const errStyle: CSSProperties = {
    color: "var(--orange)",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    marginTop: 4,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  };

  return (
    <section
      id="contact"
      className="tile col-span-6 p-5 sm:p-8 lg:col-span-12 lg:row-span-2"
      style={{ background: "var(--ink)", color: "var(--canvas)" }}
    >
      <div
        className="grid gap-8"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          alignItems: "start",
        }}
      >
        <div className="flex h-full flex-col justify-between space-y-6">
          <div>
            <h3
              className="display mt-1"
              style={{
                fontSize: "clamp(2rem, 3.6vw, 3.2rem)",
                color: "var(--canvas)",
                lineHeight: 1.1,
              }}
            >
              LET'S MAKE
              <br />
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontStyle: "italic",
                  fontWeight: 400,
                  textTransform: "none",
                  color: "var(--orange)",
                }}
              >
                something honest.
              </span>
            </h3>
            <p
              className="mt-4 text-sm sm:text-base"
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                color: "var(--canvas)",
                opacity: 0.85,
                maxWidth: 440,
                lineHeight: 1.6,
              }}
            >
              Photography, videography, editing and colour grading. Tell me about the shoot — the
              mood, the frame, the deadline — and I'll come back within 48 hours.
            </p>
          </div>

          <div className="max-w-md space-y-3 rounded-xl border border-white/20 bg-black/40 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <span className="mono-label text-[11px] font-bold uppercase tracking-wider text-[var(--y)]">
                ✦ Direct Contact
              </span>
              <span className="mono-label rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/50">
                Responds &lt; 48h
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/60 p-2.5">
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="mono-label truncate text-xs font-bold text-white transition-colors hover:text-[var(--y)] sm:text-sm"
              >
                {EMAIL_ADDRESS}
              </a>
              <button
                type="button"
                data-no-tap-target
                onClick={copyEmail}
                className="shrink-0 cursor-pointer rounded bg-[var(--y)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ink)] transition-all hover:scale-105 active:scale-95"
              >
                {copyStatus === "copied"
                  ? "COPIED! ✓"
                  : copyStatus === "failed"
                    ? "SELECT & COPY"
                    : "COPY"}
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}
          >
            <div>
              <label htmlFor={`${formId}-name`} className="mono-label" style={labelStyle}>
                NAME
              </label>
              <input
                id={`${formId}-name`}
                type="text"
                value={form.name}
                maxLength={100}
                onChange={(e) => set("name", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
                placeholder="Your name"
              />
              {errors.name && <div style={errStyle}>{errors.name}</div>}
            </div>
            <div>
              <label htmlFor={`${formId}-email`} className="mono-label" style={labelStyle}>
                EMAIL
              </label>
              <input
                id={`${formId}-email`}
                type="email"
                value={form.email}
                maxLength={255}
                onChange={(e) => set("email", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
                placeholder="you@studio.com"
              />
              {errors.email && <div style={errStyle}>{errors.email}</div>}
            </div>
          </div>

          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}
          >
            <div>
              <label htmlFor={`${formId}-type`} className="mono-label" style={labelStyle}>
                PROJECT TYPE
              </label>
              <select
                id={`${formId}-type`}
                value={form.projectType}
                onChange={(e) => set("projectType", e.target.value as InquiryForm["projectType"])}
                className="cursor-target"
                style={fieldStyle}
              >
                <option>Photography</option>
                <option>Videography</option>
                <option>Video Editing</option>
                <option>Colour Grading</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label htmlFor={`${formId}-date`} className="mono-label" style={labelStyle}>
                SHOOT DATE (OPTIONAL)
              </label>
              <input
                id={`${formId}-date`}
                type="date"
                value={form.eventDate ?? ""}
                onChange={(e) => set("eventDate", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
              />
              {errors.eventDate && <div style={errStyle}>{errors.eventDate}</div>}
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-budget`} className="mono-label" style={labelStyle}>
              BUDGET
            </label>
            <select
              id={`${formId}-budget`}
              value={form.budget}
              onChange={(e) => set("budget", e.target.value as InquiryForm["budget"])}
              className="cursor-target"
              style={fieldStyle}
            >
              <option value="<₹25k">Under ₹25,000</option>
              <option value="₹25–75k">₹25,000 – ₹75,000</option>
              <option value="₹75k–2L">₹75,000 – ₹2,00,000</option>
              <option value="2L+">₹2,00,000+</option>
              <option value="Not sure">Not sure yet</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${formId}-message`} className="mono-label" style={labelStyle}>
              BRIEF
            </label>
            <textarea
              id={`${formId}-message`}
              value={form.message}
              maxLength={1000}
              rows={4}
              onChange={(e) => set("message", e.target.value)}
              className="cursor-target"
              style={{ ...fieldStyle, resize: "vertical", minHeight: 110 }}
              placeholder="Dates, location, references, deliverables…"
            />
            {errors.message && <div style={errStyle}>{errors.message}</div>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="mono-label text-xs" style={{ color: "var(--canvas)", opacity: 0.6 }}>
              {form.message.length} / 1000
            </div>
            <div className="flex items-center gap-3">
              {isSubmitting && (
                <span className="mono-label animate-pulse text-xs text-[var(--y)]">
                  Opening mail app…
                </span>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="brut-btn cursor-target disabled:opacity-60"
                style={{
                  background: "var(--y)",
                  color: "var(--ink)",
                  boxShadow: "4px 4px 0 var(--orange)",
                  border: "3px solid var(--y)",
                  padding: "12px 24px",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                }}
              >
                SEND INQUIRY ↗
              </button>
            </div>
          </div>
          {submittedNotice && (
            <p className="mono-label text-[11px] text-white/70">
              If your mail app did not open, copy {EMAIL_ADDRESS} on the left.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
