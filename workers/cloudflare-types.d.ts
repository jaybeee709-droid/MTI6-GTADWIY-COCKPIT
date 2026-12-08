/* Minimal local declarations for the exact Cloudflare Workers
 * surface this Worker uses — NOT the official
 * @cloudflare/workers-types package (not installed in this repo).
 * These structural declarations let tsc check workers/control-plane.ts
 * without inventing API surface. Replace with the official types
 * when Wrangler is set up (F2/deploy). Only the members this Worker
 * actually calls are declared; the real runtime objects carry more.
 */

interface DurableObjectId {
  toString(): string;
}

interface DurableObjectStub {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

interface DurableObjectNamespace {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): DurableObjectStub;
}

interface DurableObjectStorage {
  get<T = unknown>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<boolean>;
  list<T = unknown>(opts?: { prefix?: string }): Promise<Map<string, T>>;
}

interface DurableObjectState {
  storage: DurableObjectStorage;
}

interface Queue {
  send(message: unknown): Promise<void>;
}

interface MessageBatch {
  messages: Array<{ body: unknown }>;
}
