import { eventBus } from "@/lib/eventBus";

export async function GET() {
  const encoder = new TextEncoder();

  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // Stream already closed
        }
      };

      send({ type: "CONNECTED", timestamp: Date.now() });

      const onUpdate = (payload: unknown) => {
        send(payload);
      };

      eventBus.on("state_update", onUpdate);

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(`: keepalive\n\n`));
        } catch {
          // Stream closed
        }
      }, 20000);

      cleanup = () => {
        clearInterval(keepAlive);
        eventBus.off("state_update", onUpdate);
      };
    },
    cancel() {
      if (cleanup) cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
