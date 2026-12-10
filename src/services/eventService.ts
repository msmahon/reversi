// Keeps track of the clients watching each game and tells them to refetch.
//
// The registry is stored on globalThis because Next.js can bundle each API
// route separately, which would give every route its own copy of a normal
// module-level variable.

type Subscriber = (message: string) => void;

const globalForEvents = globalThis as unknown as {
  gameSubscribers?: Map<string, Set<Subscriber>>;
};

const gameSubscribers =
  globalForEvents.gameSubscribers ?? new Map<string, Set<Subscriber>>();
globalForEvents.gameSubscribers = gameSubscribers;

// Starts sending messages for a game to the subscriber.
// Returns a function that stops them.
export function subscribe(gameId: string, subscriber: Subscriber) {
  let group = gameSubscribers.get(gameId);
  if (!group) {
    group = new Set();
    gameSubscribers.set(gameId, group);
  }
  group.add(subscriber);

  return function unsubscribe() {
    group.delete(subscriber);
    if (group.size === 0) gameSubscribers.delete(gameId);
  };
}

// Tells everyone watching the game to refetch it.
export function publish(gameId: string) {
  const group = gameSubscribers.get(gameId);
  if (!group) return;

  group.forEach((subscriber) => subscriber("update"));
}
