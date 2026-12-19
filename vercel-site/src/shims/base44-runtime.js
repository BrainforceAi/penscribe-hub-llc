// The site's server code reads secrets with `secrets.get("NAME")` (a Base44 habit).
// Outside Base44 the values come from environment variables with the same names.
export const secrets = {
  get: (name) => (typeof process !== "undefined" ? process.env[name] : undefined),
};
