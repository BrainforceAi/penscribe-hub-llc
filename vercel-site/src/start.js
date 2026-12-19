import { createMiddleware, createStart } from "@tanstack/react-start";

// Every server function and server route gets `context.getBase44()`, the database layer in src/server/db.js.
// The import is inside .server() so the database code never reaches the browser bundle.
const withDatabase = async (next) => {
  const { getBase44 } = await import("@/server/db");
  return next({ context: { getBase44 } });
};

export const startInstance = createStart(() => ({
  requestMiddleware: [createMiddleware({ type: "request" }).server(({ next }) => withDatabase(next))],
  functionMiddleware: [createMiddleware({ type: "function" }).server(({ next }) => withDatabase(next))],
}));
