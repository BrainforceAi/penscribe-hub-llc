import { createFileRoute } from "@tanstack/react-router";
import { syncOffshoreJobs } from "@/lib/jobs-sync.server";
import { runJobspipeAfterSync } from "@/lib/jobs-sync-jobspipe.server";
import { fillRigzoneDetails } from "@/lib/jobs-sync-rigzone-detail.server";

// Anyone can call this, so it only ever says whether the daily refresh ran. The detail of each run
// (what every source returned, and any error) is saved on the JobSync record, which only admins can read.
export const Route = createFileRoute("/api/jobs/refresh")({
  server: {
    handlers: {
      // Vercel Cron calls GET with "Authorization: Bearer $CRON_SECRET".
      GET: async ({ request, context }) => {
        const expected = process.env.CRON_SECRET;
        if (!expected || request.headers.get("authorization") !== `Bearer ${expected}`) return new Response("Unauthorized", { status: 401 });
        return refresh(context);
      },
      POST: async ({ context }) => refresh(context),
    },
  },
});

async function refresh(context) {
        try {
          const base44 = context.getBase44();
          const result = await syncOffshoreJobs(base44);
          if (!result.skipped) {
            // The extra steps are added on top and can never stop the main refresh from reporting.
            const notes = [];
            try {
              notes.push((await runJobspipeAfterSync(base44)).summary);
            } catch (error) {
              console.error("JobsPipe refresh failed", error);
            }
            try {
              notes.push((await fillRigzoneDetails(base44)).summary);
            } catch (error) {
              console.error("Rigzone detail step failed", error);
            }
            try {
              const syncs = base44.asServiceRole.entities.JobSync;
              const runs = await syncs.list({ sort: "-created_date", limit: 1 });
              const latest = runs?.items?.[0] || (Array.isArray(runs) ? runs[0] : null);
              const last = notes[notes.length - 1];
              if (latest && last && notes.length > 1) await syncs.update(latest.id, { sources: `${latest.sources || ""} | ${last}`.slice(0, 1400) });
              else if (latest && last && !String(latest.sources || "").includes("rigzone full texts")) await syncs.update(latest.id, { sources: `${latest.sources || ""} | ${last}`.slice(0, 1400) });
            } catch (error) {
              console.error("Run summary update failed", error);
            }
          }
          return Response.json({ ok: Boolean(result.ok), skipped: Boolean(result.skipped) });
        } catch (error) {
          console.error("Job refresh failed", error);
          return Response.json({ ok: false }, { status: 500 });
        }
}
