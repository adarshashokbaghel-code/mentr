"use client";

import { FAQ_CATEGORIES, faqsByCategory, type FaqCategoryId } from "@/lib/faqs";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";

export function FAQ() {
  const [category, setCategory] = useState<FaqCategoryId>("all");
  const [openQuestion, setOpenQuestion] = useState<string | null>(
    faqsByCategory("all")[0]?.question ?? null,
  );
  const faqs = useMemo(() => faqsByCategory(category), [category]);

  return (
    <section
      id="faq"
      className="scroll-mt-28 bg-lavender py-10 short:py-6 shorter:py-4 sm:py-14 short:sm:py-8"
    >
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold text-coral">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Short answers about free tutor search, fees, verification, and how
            parents and faculty connect on Mentr.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {FAQ_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCategory(item.id);
                setOpenQuestion(faqsByCategory(item.id)[0]?.question ?? null);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                category === item.id
                  ? "border-ink bg-ink text-white"
                  : "border-hairline bg-white text-muted hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {faqs.map((faq) => {
            const isOpen = openQuestion === faq.question;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-lg border border-hairline bg-white shadow-sm"
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-cream"
                  onClick={() =>
                    setOpenQuestion(isOpen ? null : faq.question)
                  }
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-semibold text-ink">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div
                  hidden={!isOpen}
                  className="border-t border-hairline bg-butter/40 px-5 py-4"
                >
                  <p className="text-base leading-relaxed text-muted">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
