// Text the customer pastes into the advisor's Zalo chat after booking online.

export function bookingMessage(b: {
  code?: string;
  name: string;
  phone: string;
  vehicle?: string;
  services: string[];
  /** e.g. "Thứ Tư, 02/12/2026". */
  date: string;
  /** e.g. "Buổi sáng". */
  period: string;
  note?: string;
}) {
  const line = (label: string, value?: string) =>
    value?.trim() ? [`• ${label}: ${value.trim()}`] : [];
  return [
    "Tôi vừa đặt lịch trên website:",
    ...line("Mã lịch hẹn", b.code),
    ...line("Khách hàng", [b.name.trim(), b.phone.trim()].filter(Boolean).join(" – ")),
    ...line("Xe", b.vehicle),
    ...line("Dịch vụ", b.services.join(", ")),
    ...line("Ngày", [b.date, b.period].filter(Boolean).join(" – ")),
    ...line("Ghi chú", b.note),
  ].join("\n");
}
