import type { IdGeneratorPort } from "../application/ports/id-generator-port";

export class CryptoIdGenerator implements IdGeneratorPort {
  nextId(): string {
    return crypto.randomUUID();
  }
}
