/** Starts a build of the site, which fetches the shows again. */
export default async function weeklyBuild() {
  const hook = process.env.WEEKLY_BUILD_HOOK_URL ?? "";
  // fetch would quote a malformed URL, and so the secret hook, in the log.
  if (!/^https:\/\/api\.netlify\.com\/build_hooks\/\w+$/.test(hook))
    throw new Error("WEEKLY_BUILD_HOOK_URL is missing or malformed");

  let res: Response;
  try {
    // Netlify stops a scheduled function after 30 seconds.
    res = await fetch(hook, {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    // The build may have started. Netlify can run a function that throws again,
    // and a second build would cost credits, so only log this.
    console.error(`No answer from the build hook: ${error}`);
    return new Response("No answer from the build hook");
  }
  if (!res.ok) throw new Error(`The build hook answered ${res.status}`);
  return new Response("Build started");
}

// Sundays at 06:00 UTC. Netlify runs it for the published deploy only.
export const config = { schedule: "0 6 * * 0" };
