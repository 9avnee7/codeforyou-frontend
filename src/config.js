const trimSlash = (value) => (value || "").replace(/\/$/, "");

export const API_URL = trimSlash(
  import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_IDENTITY_SERVICE_URL ||
    ""
);
