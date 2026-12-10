import { GameEventsContext } from "@/contexts/GameEventsContext";
import { ReactNode, useCallback, useEffect, useState } from "react";
export default function GameEventsProvider({
  uuid,
  children,
}: {
  uuid: string;
  children: ReactNode;
}) {
  const [shouldFetch, setShouldFetch] = useState(true);

  const resetFetchTrigger = useCallback(() => setShouldFetch(false), []);

  useEffect(() => {
    const events = new EventSource(`/api/events/${uuid}`);

    events.addEventListener("message", (event) => {
      if (event.data === "update") setShouldFetch(true);
    });

    return () => events.close();
  }, [uuid]);
  return (
    <GameEventsContext.Provider value={{ uuid, shouldFetch, resetFetchTrigger }}>
      {children}
    </GameEventsContext.Provider>
  );
}
