import { createContext, useContext } from "./react.js";

/** The logged-in account: undefined while loading, null when logged out. */
export const Session = createContext({ user: undefined });
export const useSession = () => useContext(Session);
