import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it.each(["/", "/subscribe", "/checkout"])("matches %s without requiring an account", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.map((match) => match.routeId)).not.toContain("/_authenticated");
  });

  it("still gates /account behind the authenticated layout", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/account").map((match) => match.routeId)).toContain(
      "/_authenticated",
    );
  });
});
