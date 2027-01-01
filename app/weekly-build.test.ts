import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import weeklyBuild, { config } from "../netlify/functions/weekly-build";
import { server } from "./test/tmdb-api";

const HOOK = "https://api.netlify.com/build_hooks/abc123";

beforeEach(() => {
  vi.stubEnv("WEEKLY_BUILD_HOOK_URL", HOOK);
});
afterEach(() => {
  vi.restoreAllMocks();
});

/** Makes the hook answer this way, and counts the calls. */
function answer(response: () => Response) {
  const hook = vi.fn(response);
  server.use(http.post(HOOK, hook));
  return hook;
}

test("runs on Sundays at 06:00", () => {
  expect(config.schedule).toBe("0 6 * * 0");
});

test("starts one build", async () => {
  const hook = answer(() => new HttpResponse());
  expect(await (await weeklyBuild()).text()).toBe("Build started");
  expect(hook).toHaveBeenCalledOnce();
});

test("fails when the hook is refused, without repeating it", async () => {
  const hook = answer(() => new HttpResponse(null, { status: 404 }));
  await expect(weeklyBuild()).rejects.toThrow(/^The build hook answered 404$/);
  expect(hook).toHaveBeenCalledOnce();
});

test("a lost connection does not start a second build", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const hook = answer(() => HttpResponse.error());
  await weeklyBuild();
  expect(hook).toHaveBeenCalledOnce();
  expect(log).toHaveBeenCalledOnce();
  expect(String(log.mock.calls)).not.toContain("abc123");
});

test("stops waiting before Netlify stops the function", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const timeout = vi
    .spyOn(AbortSignal, "timeout")
    .mockReturnValue(AbortSignal.abort());
  answer(() => new HttpResponse());
  await weeklyBuild();
  expect(timeout.mock.calls[0]?.[0]).toBeLessThan(30_000);
  expect(log).toHaveBeenCalledOnce();
});

test.each(["", "abc123", `${HOOK}\n`, "https://example.com/abc123"])(
  "rejects the hook %j without repeating it",
  async (hook) => {
    vi.stubEnv("WEEKLY_BUILD_HOOK_URL", hook);
    await expect(weeklyBuild()).rejects.toThrow(
      /^WEEKLY_BUILD_HOOK_URL is missing or malformed$/,
    );
  },
);
