import { reactRouter } from "@react-router/dev/vite";
import { localHttps } from "@shopify/hydrogen/vite";
import { oxygen } from "@shopify/mini-oxygen/vite";
import tailwindcss from "@tailwindcss/vite";
import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";

// Workaround for a Hydrogen 2026.10 packaging bug: in dev, `@shopify/hydrogen`
// resolves to its development build, but `@shopify/hydrogen/customer-account`
// always loads the production build. Each build has its own copy of the cart
// buyer-identity marker, so the login handlers reject cart handlers made with
// `customerSession`. Load the production core on the server in dev so both
// entry points share one copy. Production builds already resolve this way.
function hydrogenServerCoreInDev(): Plugin {
  const productionCore = createRequire(import.meta.url).resolve("@shopify/hydrogen");
  return {
    name: "hydrogen-server-core-in-dev",
    apply: "serve",
    enforce: "pre",
    applyToEnvironment: (environment) => environment.name === "ssr",
    resolveId(id) {
      if (id === "@shopify/hydrogen") return productionCore;
    },
  };
}

const oxygenPlugins = oxygen();
const enabled = process.env.npm_lifecycle_event === "dev:https";
const httpsOptions = { enabled };

export default defineConfig({
  plugins: [hydrogenServerCoreInDev(), localHttps(httpsOptions), tailwindcss(), ...oxygenPlugins, reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    // Allow a strict Content-Security-Policy
    // without inlining assets as base64:
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      /**
       * Include dependencies here if they throw CJS<>ESM errors.
       * For example, for the following error:
       *
       * > ReferenceError: module is not defined
       * >   at /Users/.../node_modules/example-dep/index.js:1:1
       *
       * Include 'example-dep' in the array below.
       * @see https://vitejs.dev/config/dep-optimization-options
       */
      include: [
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom",
        "react-dom/server",
        "react-router > set-cookie-parser",
        "react-router > cookie",
        "react-router",
        // @sanity/client (and its rxjs dependency) must be pre-bundled for MiniOxygen.
        "@sanity/client",
      ],
    },
  },
  server: {
    allowedHosts: [".tryhydrogen.dev"],
  },
});
