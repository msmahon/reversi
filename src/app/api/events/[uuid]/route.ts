import prisma from "@/app/client";
import { subscribe } from "@/services/eventService";

// Streams must never be cached or prerendered
export const dynamic = "force-dynamic";

const HEARTBEAT_MS = 25000;

export async function GET(
  request: Request,
  { params }: { params: { uuid: string } }
) {
  // Accepts a game id or either player id
  const game = await prisma.game.findFirst({
    where: {
      OR: [
        { id: params.uuid },
        { player1Id: params.uuid },
        { player2Id: params.uuid },
      ],
    },
    select: { id: true },
  });

  if (!game) {
    return new Response("Game not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));

      const unsubscribe = subscribe(game.id, (message) =>
        send(`data: ${message}\n\n`)
      );

      // Comment lines keep proxies from closing an idle connection
      const heartbeat = setInterval(() => send(": heartbeat\n\n"), HEARTBEAT_MS);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };

      // Tell the client the connection is open
      send(": connected\n\n");

      request.signal.addEventListener("abort", () => {
        cleanup();
        controller.close();
      });
    },
    cancel() {
      cleanup();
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
