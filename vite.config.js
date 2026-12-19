import usage from "./api/usage.js";
function mount(server) {
  server.middlewares.use("/api/usage", usage);
}
export default {
  plugins: [
    {
      name: "usage-api",
      configureServer: mount,
      configurePreviewServer: mount,
    },
  ],
  build: { assetsInlineLimit: 100000 },
};
