"use client";
import { useRouter } from "next/navigation";
import App from "@/components/App";
import GameListLinks from "@/components/GameListLinks";
import GameEventsProvider from "@/providers/GameEventsProvider";

export default function Home({ params }: { params: { uuid: string } }) {
  const { uuid } = params;

  const router = useRouter();

  function handleNewGame(uuid: string) {
    router.push(`/${uuid}`);
  }

  return (
    <>
      <GameEventsProvider uuid={uuid}>
        <App uuid={uuid} onNewGame={handleNewGame}>
          <GameListLinks />
        </App>
      </GameEventsProvider>
    </>
  );
}
