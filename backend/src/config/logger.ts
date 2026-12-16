import { getRequestId } from "../middleware/requestId";

function prefix(level: string, msg: string): string {
  const reqId = getRequestId();
  return reqId !== "-" ? `[${level}] [req=${reqId}] ${msg}` : `[${level}] ${msg}`;
}

export const logger = {
  info: (msg: string, ...args: unknown[]) => console.log(prefix("INFO", msg), ...args),
  warn: (msg: string, ...args: unknown[]) => console.warn(prefix("WARN", msg), ...args),
  error: (msg: string, ...args: unknown[]) => console.error(prefix("ERROR", msg), ...args),
  debug: (msg: string, ...args: unknown[]) => {
    if (process.env.NODE_ENV === "development") {
      console.debug(prefix("DEBUG", msg), ...args);
    }
  },
};
