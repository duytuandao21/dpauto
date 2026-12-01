"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";

/** Collapsed height; keep in sync with .accessory-body-wrap[data-collapsed] in accessory-detail.css. */
const LIMIT = 520;

/**
 * Long rich text that starts collapsed under a fade with a "Xem thêm" toggle (the toggle only
 * appears when the text overflows). Collapsing again scrolls back to `anchorId`.
 */
export function ReadMore({
  html,
  className,
  anchorId,
}: {
  /** Generated from validated rich text with every value escaped. */
  html: string;
  className: string;
  anchorId: string;
}) {
  const body = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const check = () => setLong(el.scrollHeight > LIMIT + 80);
    const ro = new ResizeObserver(check);
    ro.observe(el.firstElementChild || el);
    check();
    return () => ro.disconnect();
  }, [html]);
  const toggle = () => {
    if (expanded)
      document.getElementById(anchorId)?.scrollIntoView({ block: "start" });
    setExpanded(!expanded);
  };
  return (
    <>
      <div
        ref={body}
        className="accessory-body-wrap"
        data-collapsed={long && !expanded}
      >
        <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      {long && (
        <div className="accessory-body-toggle" data-collapsed={!expanded}>
          <button type="button" aria-expanded={expanded} onClick={toggle}>
            {expanded ? "Thu gọn" : "Xem thêm"}
            <Icon name="chevron" />
          </button>
        </div>
      )}
    </>
  );
}
