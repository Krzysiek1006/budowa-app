import "server-only";
import { randomBytes, randomUUID } from "node:crypto";

export function newId(): string {
  return randomUUID();
}

/** Losowy token do linku dla klienta: 128 bitów, 22 znaki base64url. */
export function newPublicToken(): string {
  return randomBytes(16).toString("base64url");
}
