import { useState } from 'react';

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState(-1);

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question} className="overflow-hidden rounded-2xl bg-neutral-100">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : index)}
              className="flex w-full items-center gap-4 px-6 py-5 text-left font-semibold text-neutral-900"
            >
              <span className="w-4 text-lg font-normal text-[#008DF5]">{isOpen ? '−' : '+'}</span>
              {item.question}
            </button>
            {isOpen && (
              <div className="px-6 pb-6 pl-14 text-[14.5px] leading-relaxed text-neutral-600">{item.answer}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
