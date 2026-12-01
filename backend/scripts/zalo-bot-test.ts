// Trial for Zalo Bot group notifications (bot.zaloplatforms.com). Needs ZALO_BOT_TOKEN in backend/.env.
//   npm run zalo:test -- me                 check the token
//   npm run zalo:test -- updates            list chats that recently messaged / @mentioned the bot
//   npm run zalo:test -- send <chat_id>     send an unprompted test message to that chat
const token = process.env.ZALO_BOT_TOKEN?.trim();

async function call(method: string, body?: object) {
  const res = await fetch(`https://bot-api.zaloplatforms.com/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = (await res.json().catch(() => null)) as {
    ok?: boolean;
    result?: unknown;
    error_code?: number;
    description?: string;
  } | null;
  if (!data?.ok)
    throw new Error(`${method} failed: ${data?.error_code ?? res.status} ${data?.description ?? ""}`.trim());
  return data.result;
}

async function main() {
  if (!token) throw new Error("Missing ZALO_BOT_TOKEN in backend/.env");
  const [cmd, chatId] = process.argv.slice(2);
  if (cmd === "me") return console.log(await call("getMe"));
  if (cmd === "updates") {
    // getUpdates returns one event per call and fails while a webhook is set.
    const r = (await call("getUpdates", { timeout: "30" })) as {
      message?: { chat?: { id?: string; chat_type?: string }; from?: { display_name?: string }; text?: string };
    } | null;
    const m = r?.message;
    if (!m) return console.log("Không có tin mới. @nhắc bot trong nhóm rồi chạy lại.");
    return console.log({ chat_id: m.chat?.id, chat_type: m.chat?.chat_type, from: m.from?.display_name, text: m.text });
  }
  if (cmd === "send" && chatId) {
    await call("sendMessage", {
      chat_id: chatId,
      text: [
        "🗓 TIN THỬ – LỊCH HẸN MỚI TỪ WEBSITE",
        "• Mã lịch hẹn: DL-TEST",
        "• Khách hàng: Khách thử – 0900 000 000",
        "• Dịch vụ: Bảo dưỡng định kỳ",
        "• Ngày: Thứ Tư, 02/12/2026 – Buổi sáng",
      ].join("\n"),
    });
    return console.log("Đã gửi. Kiểm tra trong nhóm Zalo.");
  }
  console.log("Dùng: me | updates | send <chat_id>");
}

main().catch((e: Error) => {
  // Never print the token: error text only carries the API code and description.
  console.error(e.message);
  process.exitCode = 1;
});
