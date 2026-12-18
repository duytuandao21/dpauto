"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  addDays,
  stationToday,
  validateCustomer,
  type CustomerFields,
  vehicleName,
  displayDate,
  type CustomerErrors,
  bookingServices,
  type BookingService,
} from "@/lib/public-booking/mock";
import { apiEnabled, request, command, ApiFailure } from "@/lib/api/client";
import type { PublicCatalog } from "@/lib/api/types";
import {
  BookingSummary,
  CustomerStep,
  ServicesStep,
  StepIntro,
} from "./booking-steps";
import { BookingSchedule } from "./booking-schedule";
import { useContactPhone, useSite } from "@/components/site/site-content";
import { bookingMessage } from "@/lib/booking-message";
import { bookingPreset } from "./booking-preset";
import "./booking-dialog.css";

const initialCustomer: CustomerFields = {
  name: "",
  phone: "",
  plate: "",
  brand: "",
  model: "",
};
const steps = ["Thông tin", "Dịch vụ", "Thời gian", "Xem lại"];

// Cloudflare Turnstile; empty key = widget hidden and the backend check is expected off too.
const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
type Turnstile = {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
};
let turnstileScript: Promise<Turnstile> | null = null;
function loadTurnstile() {
  turnstileScript ||= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () =>
      resolve((window as unknown as { turnstile: Turnstile }).turnstile);
    script.onerror = () => {
      turnstileScript = null;
      script.remove();
      reject(new Error("turnstile"));
    };
    document.head.appendChild(script);
  });
  return turnstileScript;
}

export function BookingLauncher({
  label = "Đặt lịch hẹn",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <Button
        className={className}
        onClick={(event) => {
          // Safari does not focus a button on pointer activation by default.
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        {label}
      </Button>
      <BookingDialog open={open} onClose={close} />
    </>
  );
}

function BookingDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [customer, setCustomer] = useState<CustomerFields>(initialCustomer);
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [serviceError, setServiceError] = useState("");
  const [timeError, setTimeError] = useState("");
  const [today, setToday] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  // After booking: code from the API and whether the Zalo message reached the clipboard.
  const [bookingCode, setBookingCode] = useState("");
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);
  const [closing, setClosing] = useState(false);
  const [catalog, setCatalog] = useState<PublicCatalog | null>(null);
  const [catalogError, setCatalogError] = useState("");
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [acknowledged, setAcknowledged] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileId = useRef("");
  // Callback ref: the review step mounts after the step animation, so render when the box exists.
  const turnstileBox = useCallback((box: HTMLDivElement | null) => {
    if (!box) return;
    let gone = false,
      id = "";
    loadTurnstile().then(
      (t) => {
        if (gone) return;
        id = turnstileId.current = t.render(box, {
          sitekey: turnstileKey,
          language: "vi",
          theme: "light",
          size: "flexible",
          callback: setTurnstileToken,
          "expired-callback": () => setTurnstileToken(""),
          "error-callback": () => setTurnstileToken(""),
        });
      },
      () =>
        !gone &&
        setTimeError("Chưa tải được bước xác minh. Vui lòng tải lại trang."),
    );
    return () => {
      gone = true;
      setTurnstileToken("");
      if (id) loadTurnstile().then((t) => t.remove(id));
    };
  }, []);
  // Customers pick the services shown on the website; each has a mirrored operations
  // service (synced when the admin publishes it) that bookings are filed under.
  const site = useSite();
  const { zalo } = useContactPhone();
  const services: BookingService[] = apiEnabled
    ? catalog
      ? site.services.map((s) => {
          const op = catalog.services.find((o) => o.marketingSlug === s.key);
          return {
            id: s.slug,
            name: s.title,
            description: s.description,
            durationLabel: op?.estimatedDurationLabel || "",
            icon: "tool",
            image: s.image,
            opId: op?.id,
            disabled: !op,
          };
        })
      : []
    : bookingServices;
  const opIds = apiEnabled
    ? [
        ...new Set(
          serviceIds.flatMap(
            (id) => services.find((s) => s.id === id)?.opId || [],
          ),
        ),
      ]
    : serviceIds;
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const submitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  const onReady = useCallback((value: boolean) => setReady(value), []);

  useEffect(() => {
    setMounted(true);
  }, []);
  // Once per opening, as soon as the service list is ready: tick the services of the page being
  // viewed (kept alongside earlier picks) and suggest its note if the customer has not written one.
  const presetApplied = useRef(false);
  const presetNote = useRef("");
  useEffect(() => {
    if (!open) {
      presetApplied.current = false;
      return;
    }
    if (presetApplied.current || !services.length) return;
    presetApplied.current = true;
    const preset = bookingPreset();
    if (!preset) return;
    const ids = site.services
      .filter((s) => s.key && preset.serviceKeys.includes(s.key))
      .map((s) => s.slug)
      .filter((id) => services.some((x) => x.id === id && !x.disabled));
    if (ids.some((id) => !serviceIds.includes(id))) {
      setServiceIds((prev) => [...new Set([...prev, ...ids])]);
      setTime("");
      setReady(false);
    }
    // A note we suggested earlier (another product) is replaced; one the customer wrote is kept.
    if (preset.note)
      setNote((prev) =>
        !prev.trim() || prev === presetNote.current ? preset.note! : prev,
      );
    presetNote.current = preset.note || "";
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when opened / when services arrive
  }, [open, services.length]);
  useEffect(() => {
    if (!apiEnabled || !open) return;
    const controller = new AbortController();
    setCatalogError("");
    request<PublicCatalog>("public/services", { signal: controller.signal })
      .then((r) => {
        setCatalog(r.data);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setCatalog(null);
          setCatalogError(e.message);
        }
      });
    return () => controller.abort();
  }, [open, catalogRetry]);
  useEffect(() => {
    if (!mounted || !open || !dialog.current) return;
    const element = dialog.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;
    const currentToday = stationToday();
    setToday(currentToday);
    setDate((value) =>
      !value || value < currentToday ? addDays(currentToday, 1) : value,
    );
    setClosing(false);
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    element.showModal();
    const viewport = window.visualViewport;
    function resize() {
      element.style.setProperty(
        "--pb-viewport-height",
        `${viewport?.height ?? window.innerHeight}px`,
      );
      element.style.setProperty(
        "--pb-viewport-top",
        `${viewport?.offsetTop ?? 0}px`,
      );
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        /INPUT|TEXTAREA|SELECT/.test(active.tagName)
      )
        active.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    const frame = requestAnimationFrame(() =>
      element
        .querySelector<HTMLElement>("[data-step-heading]")
        ?.focus({ preventScroll: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      if (submitTimer.current) clearTimeout(submitTimer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
      setSubmitting(false);
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      element.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open, mounted]);

  function reset() {
    setStep(1);
    setCustomer(initialCustomer);
    setErrors({});
    setServiceIds([]);
    setServiceError("");
    setTimeError("");
    setTime("");
    setNote("");
    setReady(false);
    setDate(addDays(stationToday(), 1));
    setSuccess(false);
    setAcknowledged(false);
    setBookingCode("");
    setCopied(null);
  }
  function requestClose() {
    if (closing || submitting) return;
    if (submitTimer.current) clearTimeout(submitTimer.current);
    setSubmitting(false);
    setClosing(true);
    closeTimer.current = setTimeout(
      () => {
        onClose();
        if (success) reset();
      },
      reduced ? 0 : 180,
    );
  }
  function goTo(next: number) {
    if (next < 4) setAcknowledged(false);
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }
  function focusStep() {
    content.current?.scrollTo({ top: 0, behavior: "instant" });
    content.current
      ?.querySelector<HTMLElement>("[data-step-heading]")
      ?.focus({ preventScroll: true });
  }
  function changeCustomer(field: keyof CustomerFields, value: string) {
    const next = { ...customer, [field]: value };
    // A new make clears the model picked for the previous one.
    if (field === "brand") next.model = "";
    setCustomer(next);
    if (errors[field])
      setErrors((previous) => ({
        ...previous,
        [field]: validateCustomer(next)[field],
      }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting || closing || success) return;
    if (step === 1) {
      const nextErrors = validateCustomer(customer);
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) {
        dialog.current?.querySelector<HTMLElement>(`#pb-${first}`)?.focus();
        return;
      }
      goTo(2);
    } else if (step === 2) {
      if (!serviceIds.length || (apiEnabled && !catalog)) {
        setServiceError("Chọn ít nhất một dịch vụ để tiếp tục.");
        dialog.current
          ?.querySelector<HTMLElement>('input[name="services"]')
          ?.focus();
        return;
      }
      goTo(3);
    } else if (step === 3) {
      if (!time || !ready) {
        setTimeError("Bạn vui lòng chọn buổi sáng hoặc buổi chiều.");
        return;
      }
      setTimeError("");
      goTo(4);
    } else {
      if (!serviceIds.length || (apiEnabled && !catalog)) {
        setServiceError("Chọn ít nhất một dịch vụ để tiếp tục.");
        goTo(2);
        return;
      }
      if (!time || !ready) {
        setTimeError("Bạn vui lòng chọn buổi sáng hoặc buổi chiều.");
        goTo(3);
        return;
      }
      if (apiEnabled) {
        if (!catalog || !acknowledged) {
          setTimeError("Vui lòng xác nhận thông tin đặt lịch.");
          return;
        }
        if (turnstileKey && !turnstileToken) {
          setTimeError("Vui lòng chờ bước xác minh hoàn tất.");
          return;
        }
        setSubmitting(true);
        try {
          const channelToken = new URLSearchParams(window.location.search).get(
            "channelToken",
          );
          const created = await command<{ bookingCode: string }>("public/bookings", {
            customer: { name: customer.name.trim(), phone: customer.phone },
            vehicle:
              vehicleName(customer) || customer.plate.trim()
                ? {
                    ...(vehicleName(customer)
                      ? { model: vehicleName(customer) }
                      : {}),
                    ...(customer.plate.trim()
                      ? { plate: customer.plate.trim() }
                      : {}),
                  }
                : null,
            serviceIds: opIds,
            // Day + period only; the advisor agrees the exact time with the customer.
            requestedDate: date,
            requestedPeriod: time === "morning" ? "MORNING" : "AFTERNOON",
            catalogVersion: catalog.catalogVersion,
            notice: {
              privacyNoticeVersion: catalog.bookingPolicy.privacyNoticeVersion,
              privacyNoticeAcknowledged: true,
              marketingConsent: false,
            },
            ...(note.trim() ? { note: note.trim() } : {}),
            ...(channelToken ? { channelToken } : {}),
          }, "POST", undefined, turnstileToken ? { "X-Turnstile-Token": turnstileToken } : undefined);
          setBookingCode(created.data?.bookingCode || "");
          setSuccess(true);
          requestAnimationFrame(focusStep);
        } catch (e) {
          setTimeError(e instanceof Error ? e.message : "Chưa thể đặt lịch.");
          // Tokens are single-use: get a fresh one for the next attempt.
          if (turnstileId.current) {
            setTurnstileToken("");
            loadTurnstile().then((t) => t.reset(turnstileId.current));
          }
          if (
            e instanceof ApiFailure &&
            [
              "PERIOD_UNAVAILABLE",
              "POLICY_VERSION_CONFLICT",
              "CATALOG_VERSION_CONFLICT",
              "NOTICE_VERSION_CONFLICT",
            ].includes(e.code)
          ) {
            setTime("");
            setReady(false);
            setCatalogRetry((n) => n + 1);
            setAcknowledged(false);
            goTo(e.code === "CATALOG_VERSION_CONFLICT" ? 2 : 3);
          }
        } finally {
          setSubmitting(false);
        }
        return;
      }
      // Deliberately no fetch, persistence, admin booking mutation or analytics payload.
      setSubmitting(true);
      submitTimer.current = setTimeout(
        () => {
          setSubmitting(false);
          setSuccess(true);
          requestAnimationFrame(focusStep);
        },
        reduced ? 100 : 650,
      );
    }
  }
  const count = serviceIds.length,
    periodText =
      time === "morning"
        ? "Buổi sáng"
        : time === "afternoon"
          ? "Buổi chiều"
          : "";
  // Zalo links cannot prefill text, so the booking is copied for the customer to paste.
  const message = success
    ? bookingMessage({
        code: bookingCode,
        name: customer.name,
        phone: customer.phone,
        vehicle: [vehicleName(customer), customer.plate.trim()]
          .filter(Boolean)
          .join(" · "),
        services: services
          .filter((s) => serviceIds.includes(s.id))
          .map((s) => s.name),
        date: date ? displayDate(date, true) : "",
        period: periodText,
        note,
      })
    : "";
  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied("ok");
    } catch {
      // Blocked clipboard (in-app browsers, no https): show the text to copy by hand.
      setCopied("fail");
    }
  };
  const sendZalo = () => {
    void copyMessage();
    window.open(zalo, "_blank", "noopener");
  };
  if (!mounted) return null;
  return createPortal(
    <dialog
      ref={dialog}
      className={`pb-dialog ${closing ? "is-closing" : ""}`}
      data-step={success ? undefined : step}
      lang="vi"
      aria-labelledby="pb-dialog-title"
      aria-describedby={apiEnabled ? undefined : "pb-demo-notice"}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(
          dialog.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], summary, [tabindex="0"]',
          ) ?? [],
        ).filter(
          (element) =>
            element.getClientRects().length > 0 && !element.closest("[inert]"),
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            !controls.includes(document.activeElement as HTMLElement))
        ) {
          event.preventDefault();
          last?.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !controls.includes(document.activeElement as HTMLElement))
        ) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <form className="pb-shell" onSubmit={submit} noValidate>
        <header className="pb-header">
          <h2 id="pb-dialog-title">Đặt lịch dịch vụ</h2>
          <button
            type="button"
            className="pb-icon-button pb-close"
            aria-label="Đóng đặt lịch"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </header>
        {!success && (
          <nav className="pb-progress" aria-label="Các bước đặt lịch">
            <ol>
              {steps.map((label, index) => (
                <li
                  key={label}
                  className={
                    step === index + 1
                      ? "is-current"
                      : step > index + 1
                        ? "is-complete"
                        : ""
                  }
                  aria-current={step === index + 1 ? "step" : undefined}
                >
                  <button
                    type="button"
                    disabled={index + 1 >= step || submitting}
                    onClick={() => goTo(index + 1)}
                    aria-label={`Bước ${index + 1}: ${label}${step > index + 1 ? ", chỉnh sửa" : ""}`}
                  >
                    <span className="pb-progress-number">
                      {step > index + 1 ? <Icon name="check" /> : index + 1}
                    </span>
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="pb-scroll" ref={content} data-native-scroll>
          {apiEnabled && catalogError && (
            <p className="pb-error" role="alert">
              {catalogError}{" "}
              <button
                type="button"
                className="pb-text-button"
                onClick={() => setCatalogRetry((n) => n + 1)}
              >
                Thử lại
              </button>
            </p>
          )}
          <AnimatePresence
            initial={false}
            mode="wait"
            onExitComplete={focusStep}
          >
            <motion.div
              key={success ? "success" : step}
              className="pb-step"
              initial={{ opacity: 0, x: reduced ? 0 : direction * 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduced ? 0 : direction * -10 }}
              transition={{ duration: reduced ? 0 : 0.15, ease: "easeOut" }}
              onAnimationComplete={focusStep}
            >
              {success ? (
                <div className="pb-success">
                  <motion.div
                    className="pb-success-icon"
                    aria-hidden="true"
                    initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Icon name="check" />
                  </motion.div>
                  <h3 tabIndex={-1} data-step-heading>
                    Đã tiếp nhận yêu cầu đặt lịch!
                  </h3>
                  <p>
                    Cố vấn dịch vụ sẽ liên hệ với bạn để xác nhận giờ hẹn cụ
                    thể.
                  </p>
                  {/* Optional: hand the booking to the advisor on duty over Zalo. */}
                  <div className="pb-zalo">
                    <p>
                      Gửi thông tin đặt lịch cho cố vấn qua Zalo để được xác
                      nhận nhanh hơn.
                    </p>
                    <div className="pb-zalo-actions">
                      <Button icon="zalo" onClick={sendZalo}>
                        Gửi qua Zalo cho cố vấn
                      </Button>
                      <Button variant="secondary" onClick={copyMessage}>
                        Sao chép nội dung
                      </Button>
                    </div>
                    <p className="pb-zalo-status" role="status">
                      {copied === "ok"
                        ? "Đã sao chép. Trong Zalo, nhấn giữ ô chat → Dán → Gửi."
                        : copied === "fail"
                          ? "Chưa sao chép tự động được. Nhấn giữ nội dung dưới đây để sao chép:"
                          : ""}
                    </p>
                    {copied === "fail" && (
                      <textarea
                        className="pb-zalo-text"
                        readOnly
                        rows={7}
                        value={message}
                        aria-label="Nội dung đặt lịch"
                        onFocus={(e) => e.currentTarget.select()}
                      />
                    )}
                  </div>
                  <BookingSummary
                    services={services}
                    customer={customer}
                    serviceIds={serviceIds}
                    date={date}
                    time={periodText}
                    note={note}
                    success
                  />
                </div>
              ) : step === 1 ? (
                <CustomerStep
                  customer={customer}
                  errors={errors}
                  onChange={changeCustomer}
                  onBlur={(field) =>
                    setErrors((previous) => ({
                      ...previous,
                      [field]: validateCustomer(customer)[field],
                    }))
                  }
                />
              ) : step === 2 ? (
                <ServicesStep
                  services={services}
                  selected={serviceIds}
                  error={serviceError}
                  onChange={(ids) => {
                    setServiceIds(ids);
                    setServiceError("");
                    setTime("");
                    setReady(false);
                  }}
                />
              ) : step === 3 ? (
                <>
                  <StepIntro title="Chọn thời gian phù hợp" />
                  <BookingSchedule
                    catalog={catalog}
                    today={today}
                    date={date}
                    serviceIds={opIds}
                    selectedTime={time}
                    error={timeError}
                    onDate={setDate}
                    onTime={(value) => {
                      setTime(value);
                      setTimeError("");
                    }}
                    onReady={onReady}
                  />
                  <div className="pb-field pb-note">
                    <label htmlFor="pb-note">
                      Ghi chú{" "}
                      <span className="pb-optional">(không bắt buộc)</span>
                    </label>
                    <textarea
                      id="pb-note"
                      name="note"
                      rows={3}
                      maxLength={1000}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Mô tả tình trạng xe hoặc yêu cầu thêm…"
                    />
                  </div>
                </>
              ) : (
                <>
                  <StepIntro title="Xem lại thông tin đặt lịch" />
                  <BookingSummary
                    services={services}
                    customer={customer}
                    serviceIds={serviceIds}
                    date={date}
                    time={periodText}
                    note={note}
                    onEdit={goTo}
                  />
                  {apiEnabled && catalog && (
                    <label className="pb-consent">
                      <input
                        type="checkbox"
                        checked={acknowledged}
                        onChange={(e) => {
                          setAcknowledged(e.target.checked);
                          setTimeError("");
                        }}
                      />
                      <span>
                        Tôi đã đọc{" "}
                        <a
                          href={catalog.bookingPolicy.privacyNoticeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          thông tin đặt lịch
                        </a>{" "}
                        và đồng ý để trạm liên hệ xác nhận.
                      </span>
                    </label>
                  )}
                  {apiEnabled && catalog && turnstileKey && (
                    <div ref={turnstileBox} className="pb-turnstile" />
                  )}
                  {timeError && (
                    <p className="pb-error" role="alert">
                      {timeError}
                    </p>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <footer className="pb-footer">
          {!success && (
            <div className="pb-footer-meta">
              <span>
                Bước {step}/{steps.length}
              </span>
              <span aria-live="polite">
                {step === 1
                  ? "* Thông tin bắt buộc"
                  : step === 2
                    ? count
                      ? `Đã chọn ${count} dịch vụ`
                      : "Có thể chọn nhiều dịch vụ"
                    : time
                      ? `${periodText} · ${date.split("-").reverse().join("/")}`
                      : "Chọn buổi để tiếp tục"}
              </span>
            </div>
          )}
          <div className="pb-footer-actions">
            {success ? (
              <Button className="pb-next" onClick={requestClose}>
                Hoàn tất
              </Button>
            ) : (
              <>
                {step > 1 && (
                  <Button
                    className="pb-back"
                    variant="secondary"
                    onClick={() => goTo(step - 1)}
                    disabled={submitting}
                  >
                    Quay lại
                  </Button>
                )}
                <Button
                  type="submit"
                  className="pb-next"
                  disabled={
                    submitting ||
                    closing ||
                    (step === 2 &&
                      apiEnabled &&
                      (!catalog || !services.length)) ||
                    (step === 3 && (!time || !ready)) ||
                    (step === 4 &&
                      (!time ||
                        !ready ||
                        (apiEnabled &&
                          (!catalog ||
                            !acknowledged ||
                            (!!turnstileKey && !turnstileToken)))))
                  }
                >
                  {submitting ? (
                    <>
                      <span className="pb-spinner" aria-hidden="true" />
                      {apiEnabled ? "Đang gửi yêu cầu…" : "Đang xác nhận mẫu…"}
                    </>
                  ) : step === 4 ? (
                    "Xác nhận đặt lịch"
                  ) : step === 3 ? (
                    "Xem lại thông tin"
                  ) : (
                    "Tiếp tục"
                  )}
                </Button>
              </>
            )}
          </div>
        </footer>
      </form>
    </dialog>,
    document.body,
  );
}
