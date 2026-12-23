import { EventEmitter } from "events";

const globalForBus = globalThis as unknown as {
  __nexusEventBus?: EventEmitter;
};

export const eventBus =
  globalForBus.__nexusEventBus ?? new EventEmitter();

eventBus.setMaxListeners(100);

if (process.env.NODE_ENV !== "production") {
  globalForBus.__nexusEventBus = eventBus;
}

export function emitStateUpdate(reason = "mutation") {
  eventBus.emit("state_update", {
    type: "STATE_UPDATED",
    reason,
    timestamp: Date.now(),
  });
}
