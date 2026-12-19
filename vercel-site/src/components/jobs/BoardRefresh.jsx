import { useEffect } from "react";

/**
 * Once a day, the first visitor to the job board asks the server to pull
 * currently open vacancies. The route itself refuses a second run on the
 * same day, so this costs one short request per tab per day.
 */
export function BoardRefresh() {
  useEffect(() => {
    const key = `board-refresh-${new Date().toISOString().slice(0, 10)}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage unavailable: still let the server decide
    }
    fetch("/api/jobs/refresh", { method: "POST" }).catch(() => {});
  }, []);

  return null;
}