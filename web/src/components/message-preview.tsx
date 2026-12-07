"use client";

import { useRef, useState } from "react";
import { getHandoffDecision } from "@/lib/inquiry";
import type { HandoffDecision } from "@/lib/types";
import { useRequest } from "./request-provider";

export function MessagePreview({ message, decision }: { message: string; decision: HandoffDecision }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLPreElement>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [handoffError, setHandoffError] = useState("");
  const { draft, snapshot, contact, checkedAt, needsReview, refreshing, refreshCatalog, error, issues, acknowledgeCatalog } = useRequest();
  const offer = draft.purpose === "meals" || draft.purpose === "plan";
  const sample = snapshot.isPreview || (draft.purpose === "meals"
    ? draft.items.some((item) => snapshot.meals.find((meal) => meal.id === item.mealId)?.isSample)
    : draft.purpose === "plan" && snapshot.plans.find((plan) => plan.id === draft.planId)?.isSample);
  const blockedTitle = offer && sample ? "Sample preview only." : needsReview ? "Review menu changes." : "WhatsApp is not ready yet.";

  function close() { dialog.current?.close(); }
  async function copy() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(message);
      setCopyStatus("Draft copied to your clipboard. Nothing has been sent.");
    } catch {
      setCopyStatus("Copy was not available. Choose “Select message”, then use your device’s Copy command.");
    }
  }

  return <>
    <button ref={trigger} id="preview-message" type="button" className="button" disabled={!message} onClick={() => {
      setCopyStatus("");
      setHandoffError("");
      const realOffer = !snapshot.isPreview && (draft.purpose === "meals"
        ? draft.items.length > 0 && draft.items.every((item) => snapshot.meals.find((meal) => meal.id === item.mealId)?.isSample === false)
        : draft.purpose === "plan" && snapshot.plans.find((plan) => plan.id === draft.planId)?.isSample === false);
      const fresh = checkedAt !== null && Date.now() - checkedAt < 60000 && !needsReview;
      if (realOffer && !fresh && !refreshing) void refreshCatalog();
      dialog.current?.showModal();
      title.current?.focus();
    }}>Preview message <span aria-hidden="true">↗</span></button>
    <dialog ref={dialog} className="message-dialog" aria-labelledby="message-preview-title" aria-describedby="message-preview-description" onClose={() => trigger.current?.focus()}>
      <div className="dialog-content">
        <div className="dialog-heading"><div><span className="eyebrow">Nothing has been sent</span><h2 id="message-preview-title" ref={title} tabIndex={-1}>Review your message</h2></div><button type="button" className="icon-button" aria-label="Close message preview" onClick={close}>×</button></div>
        <p id="message-preview-description">Nothing has been sent. Review this draft, then copy it or open an eligible inquiry in WhatsApp. Opening a message is not an accepted order.</p>
        <pre ref={text} tabIndex={0} aria-label="Your message draft" className="message-text">{message}</pre>
        <div className="button-row"><button type="button" className="button secondary" onClick={copy}>Copy draft</button><button type="button" className="text-button" onClick={() => {
          if (!text.current) return;
          text.current.focus({ preventScroll: true });
          const selection = window.getSelection();
          if (!selection) { setCopyStatus("Selection is unavailable. Touch and hold the message to use your device’s Copy command."); return; }
          const range = document.createRange();
          range.selectNodeContents(text.current);
          selection.removeAllRanges();
          selection.addRange(range);
          setCopyStatus("Message selected. Use your device’s Copy command.");
        }}>Select message</button></div>
        <p role="status" aria-live="polite" className="small-note">{copyStatus}</p>
        <div className="notice" id="message-preview-privacy">
          {refreshing ? <p role="status">Checking the latest menu before preparing your WhatsApp link…</p> : decision.allowed ? <p><strong>WhatsApp opens in a new tab.</strong> Opening the link shares the prepared draft with WhatsApp before you press Send. Only you send it to the team; the team still needs to confirm availability, final price, and delivery.</p> : <p><strong>{blockedTitle}</strong> {decision.reason || "This request cannot be sent yet."} You can still copy the draft or go back to change your selection.</p>}
        </div>
        {needsReview && <section aria-label="Review menu changes" className="catalog-issues">
          <h3>Menu changes</h3>
          <ul>{issues.map((issue, index) => <li key={`${index}:${issue}`}>{issue}</li>)}</ul>
          {!checkedAt && <p>Check the menu again before confirming these changes.</p>}
          <button type="button" className="button secondary" disabled={!checkedAt || refreshing} onClick={acknowledgeCatalog}>I reviewed the menu changes</button>
        </section>}
        {error && <p role="alert" className="form-error">{error}</p>}
        {handoffError && <p role="alert" className="form-error">{handoffError}</p>}
        {(draft.purpose === "meals" || draft.purpose === "plan") && <button type="button" className="text-button" disabled={refreshing} onClick={() => { setHandoffError(""); void refreshCatalog(); }}>{refreshing ? "Checking menu…" : "Check menu again"}</button>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={close}>Back to request</button>
          {decision.allowed && decision.url && <a href={decision.url} className="button" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" aria-describedby="message-preview-privacy" onClick={(event) => {
            const fresh = checkedAt !== null && Date.now() - checkedAt < 60000 && !needsReview;
            const current = getHandoffDecision(draft, snapshot, contact, { fresh, now: new Date() });
            if (!current.allowed || current.url !== decision.url) {
              event.preventDefault();
              setHandoffError(current.reason || "The request changed or its menu check expired. Choose Check menu again, then review the message.");
            }
          }}>Open WhatsApp <span aria-hidden="true">↗</span></a>}
        </div>
      </div>
    </dialog>
  </>;
}
