const ATTEMPTS = 3;

/** Starts a build of the site, which fetches the shows again. */
export default async function weeklyBuild() {
  const hook = process.env.WEEKLY_BUILD_HOOK_URL ?? "";
  // fetch would quote a malformed URL, and so the secret hook, in the log.
  if (!/^https:\/\/api\.netlify\.com\/build_hooks\/\w+$/.test(hook))
    throw new Error("WEEKLY_BUILD_HOOK_URL is missing or malformed");

  let failure = "";
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      // Netlify stops a scheduled function after 30 seconds.
      const res = await fetch(hook, {
        method: "POST",
        signal: AbortSignal.timeout(8_000),
      });
      if (res.ok) return new Response("Build started");
      failure = `it answered ${res.status}`;
    } catch (error) {
      failure = String(error);
    }
    console.warn(`Build hook, attempt ${attempt}: ${failure}`);
  }
  throw new Error(`The build hook failed: ${failure}`);
}

// Sundays at 06:00 UTC. Netlify runs it for the published deploy only.
export const config = { schedule: "0 6 * * 0" };
