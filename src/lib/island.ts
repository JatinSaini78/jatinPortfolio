/** Lets any component show a short confirmation in the navigation island. */
const EVENT = "island:say";
export const sayInIsland = (message: string) => window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
export function onIslandMessage(handler: (message: string) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
