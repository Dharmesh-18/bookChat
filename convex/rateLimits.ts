import { RateLimiter, HOUR } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";

const DAY = 24 * HOUR;

export const rateLimiter = new RateLimiter(components.rateLimiter, {
  freeChatLimit: { kind: "fixed window", rate: 10, period: HOUR },
  proChatLimit: { kind: "fixed window", rate: 100, period: HOUR },
  freeUploadLimit: { kind: "fixed window", rate: 1, period: DAY },
  proUploadLimit: { kind: "fixed window", rate: 10, period: DAY },
});