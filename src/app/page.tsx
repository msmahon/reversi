"use client";
import { useRouter } from "next/navigation";
import Tools from "@/components/Tools";
import GameListLinks from "@/components/GameListLinks";

export default function Home() {
  const router = useRouter();

  function handleNewGame(uuid: string) {
    router.push(`/${uuid}`);
  }

  return (
    <>
      <Tools onNewGame={handleNewGame} />
      <GameListLinks />
    </>
  );
}
