"use client";

import { useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ReviewQuote = {
  id: string;
  rating: number;
  text: string;
};

export function ReviewCarousel({ reviews, sourceUrl }: { reviews: readonly ReviewQuote[]; sourceUrl: string }) {
  const [index, setIndex] = useState(0);
  const count = reviews.length;
  const review = reviews[index];
  if (!review || count === 0) return null;

  function show(next: number) {
    setIndex((next + count) % count);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
    }
  }

  return (
    <div className="review-carousel" onKeyDown={onKeyDown}>
      <div className="review-stage">
        <button type="button" className="review-arrow" onClick={() => show(index - 1)} aria-label="Previous review">
          <ChevronLeft aria-hidden="true" size={22} />
        </button>
        <article className="review-card" aria-live="polite">
          <p className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
            <span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span>
          </p>
          <blockquote>
            <span className="review-mark review-mark-start" aria-hidden="true">“</span>
            <p>{review.text}</p>
            <span className="review-mark review-mark-end" aria-hidden="true">”</span>
          </blockquote>
          <a className="review-read" href={sourceUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            <span>Read on Google</span>
            <span aria-hidden="true">↗</span>
          </a>
        </article>
        <button type="button" className="review-arrow" onClick={() => show(index + 1)} aria-label="Next review">
          <ChevronRight aria-hidden="true" size={22} />
        </button>
      </div>
      <div className="review-dots">
        {reviews.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            className="review-dot"
            aria-current={itemIndex === index ? "true" : undefined}
            aria-label={`Show review ${itemIndex + 1}`}
            onClick={() => show(itemIndex)}
          />
        ))}
      </div>
    </div>
  );
}
