import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

import { revalidateTag } from "next/cache";
import { POST } from "./route";

const makeRequest = (body: unknown) =>
  new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const ORIGINAL_SECRET = process.env.SANITY_REVALIDATE_SECRET;

beforeEach(() => {
  process.env.SANITY_REVALIDATE_SECRET = "test-secret";
});

afterEach(() => {
  if (ORIGINAL_SECRET === undefined) {
    delete process.env.SANITY_REVALIDATE_SECRET;
  } else {
    process.env.SANITY_REVALIDATE_SECRET = ORIGINAL_SECRET;
  }
  vi.clearAllMocks();
});

describe("POST /api/revalidate", () => {
  it("rejects requests without a valid Sanity signature", async () => {
    const res = await POST(makeRequest({ _type: "product" }) as never);
    expect(res.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

describe("POST /api/revalidate (mocked parseBody)", () => {
  afterEach(() => {
    vi.doUnmock("next-sanity/webhook");
    vi.resetModules();
  });

  const loadRoute = async (
    parseBodyImpl: () => Promise<{ isValidSignature: boolean; body: unknown }>,
  ) => {
    vi.resetModules();
    vi.doMock("next-sanity/webhook", () => ({
      parseBody: vi.fn(parseBodyImpl),
    }));
    const route = await import("./route");
    const cache = await import("next/cache");
    return {
      post: route.POST,
      revalidateTagMock: vi.mocked(cache.revalidateTag),
    };
  };

  it("revalidates and returns 200 on a valid signature", async () => {
    const { post, revalidateTagMock } = await loadRoute(async () => ({
      isValidSignature: true,
      body: { _type: "product" },
    }));

    const res = await post(makeRequest({ _type: "product" }) as never);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ revalidated: true, type: "product" });
    expect(revalidateTagMock).toHaveBeenCalledTimes(1);
    expect(revalidateTagMock).toHaveBeenCalledWith("sanity", "max");
  });

  it("returns 400 when parseBody throws", async () => {
    const { post, revalidateTagMock } = await loadRoute(async () => {
      throw new Error("boom");
    });

    const res = await post(makeRequest({ _type: "product" }) as never);

    expect(res.status).toBe(400);
    expect(await res.text()).toBe("boom");
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});
