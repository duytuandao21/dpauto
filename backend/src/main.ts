import { createApp } from "./app";
import { loadConfig } from "./config";

async function main() {
  const config = loadConfig(),
    { app, api } = await createApp(config);
  await app.listen(config.port, config.host);
  console.log(`DPAuto API listening on ${config.host}:${config.port}`);
  // Zalo Bot alerts need the outbox drained every few seconds; leases keep this safe next to a cron worker.
  if (config.zaloBot.token) {
    let busy = false;
    setInterval(async () => {
      if (busy) return;
      busy = true;
      try {
        await api.notifications.work();
      } catch {
        console.error("Notification batch failed; will retry.");
      } finally {
        busy = false;
      }
    }, 20_000).unref();
  }
}
main().catch((error) => {
  console.error(
    error instanceof Error && error.message.startsWith("Invalid environment:")
      ? error.message
      : "API could not start. Check configuration and database access.",
  );
  process.exitCode = 1;
});
