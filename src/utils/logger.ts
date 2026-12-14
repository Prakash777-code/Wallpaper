export const logger = {
  log: (...args: unknown[]) => console.log("[APP]", ...args),
  error: (...args: unknown[]) => console.error(...args),
};
