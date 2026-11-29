// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const [repositoryOwner, repositoryName] =
  process.env["GITHUB_REPOSITORY"]?.split("/") ?? [];
const defaultBase =
  process.env["GITHUB_ACTIONS"] === "true" &&
  repositoryName &&
  repositoryName !== `${repositoryOwner}.github.io`
    ? `/${repositoryName}/`
    : "/";
const basePath = process.env["VITE_BASE_PATH"] || defaultBase;
const routerBasePath = basePath.replace(/\/$/, "") || "/";

export default defineConfig({
  vite: {
    base: basePath,
  },
  tanstackStart: {
    spa: {
      enabled: true,
      maskPath: routerBasePath,
      prerender: { outputPath: "/index.html" },
    },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
