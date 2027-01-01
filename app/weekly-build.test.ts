import { http, HttpResponse } from "msw";
import { beforeEach, expect, test, vi } from "vitest";
import weeklyBuild, { config } from "../netlify/functions/weekly-build";
import { server } from "./test/tmdb-api";

const HOOK = "https://api.netlify.com/build_hooks/abc123";

beforeEach(() => {
  vi.stubEnv("WEEKLY_BUILD_HOOK_URL", HOOK);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  return () => warn.mockRestore();
});

/** Answers the hook with these statuses in turn, and counts the calls. */
function answer(...statuses: number[]) {
  const calls = { count: 0 };
  server.use(
    http.post(HOOK, () => {
      const status = statuses[calls.count++];
      return status ? new HttpResponse(null, { status }) : HttpResponse.error();
    }),
  );
  return calls;
}

test("runs on Sundays at 06:00", () => {
  expect(config.schedule).toBe("0 6 * * 0");
});

test("starts one build", async () => {
  const calls = answer(200);
  expect((await weeklyBuild()).ok).toBe(true);
  expect(calls.count).toBe(1);
});

test("tries again after a failure", async () => {
  const calls = answer(503, 200);
  expect((await weeklyBuild()).ok).toBe(true);
  expect(calls.count).toBe(2);
});

test("gives up after three attempts, without repeating the hook", async () => {
  const calls = answer(500, 0, 404);
  const error = await weeklyBuild().catch((e: Error) => e);
  expect(String(error)).toBe("Error: The build hook failed: it answered 404");
  expect(calls.count).toBe(3);
  expect(JSON.stringify(vi.mocked(console.warn).mock.calls)).not.toContain(
    "abc123",
  );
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
