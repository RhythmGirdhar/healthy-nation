"use client";

import { useState, type KeyboardEvent } from "react";

type ReviewQuote = {
  id: string;
  author: string;
  rating: number;
  shownAs: string;
  text: string;
};

export function ReviewCarousel({ reviews }: { reviews: readonly ReviewQuote[] }) {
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
      <article className="review-card" aria-live="polite">
        <p className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
          <span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span>
        </p>
        <blockquote>
          <p>{review.text}</p>
        </blockquote>
        <footer>
          <strong>{review.author}</strong>
          <span>{review.shownAs} on Google</span>
        </footer>
      </article>
      <div className="review-controls">
        <button type="button" className="review-arrow" onClick={() => show(index - 1)} aria-label="Previous review">Previous</button>
        <div className="review-dots">
          {reviews.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              className="review-dot"
              aria-current={itemIndex === index ? "true" : undefined}
              aria-label={`Show review by ${item.author}`}
              onClick={() => show(itemIndex)}
            />
          ))}
        </div>
        <button type="button" className="review-arrow" onClick={() => show(index + 1)} aria-label="Next review">Next</button>
      </div>
    </div>
  );
}
