// Browser side of the same calls the site used on Base44, now sent to this site's own /api routes.
const json = async (response) => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error || "Request failed"), { status: response.status });
  return body;
};

export const base44 = {
  entities: new Proxy(
    {},
    {
      get: (_, name) => ({
        create: (data) =>
          fetch(`/api/entities/${String(name)}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(data),
          }).then(json),
      }),
    }
  ),
  integrations: {
    Core: {
      UploadPrivateFile: async ({ file }) => {
        const form = new FormData();
        form.append("file", file);
        return fetch("/api/upload", { method: "POST", body: form }).then(json);
      },
    },
  },
};
