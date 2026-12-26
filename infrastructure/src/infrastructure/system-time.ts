import type { TimePort } from "../application/ports/time-port";

export class SystemTime implements TimePort {
  now(): number {
    return Date.now();
  }
}
