'use client';

import { useState } from 'react';

export interface WhiteGloveFaqItem {
  question: string;
  answer: string;
}

export default function WhiteGloveFaq({ items }: { items: WhiteGloveFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="wg-faq-list">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className={`wg-faq-item ${isOpen ? 'is-open' : ''}`}>
            <button
              id={`wg-faq-btn-${idx}`}
              type="button"
              className="wg-faq-btn"
              aria-expanded={isOpen}
              aria-controls={`wg-faq-panel-${idx}`}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
            >
              <span>{item.question}</span>
              <svg
                className="wg-faq-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
            <div
              id={`wg-faq-panel-${idx}`}
              className="wg-faq-answer"
              role="region"
              aria-labelledby={`wg-faq-btn-${idx}`}
              style={{ display: isOpen ? 'block' : 'none' }}
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
