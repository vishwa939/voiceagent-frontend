export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:5000/ws/call";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      payload?.error?.message || `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  return payload;
}

export const api = {
  health: () => request("/health"),

  listOrders: async () => {
    const res = await request("/orders");
    return res.data;
  },

  resetOrders: async () => {
    const res = await request("/orders/reset", { method: "POST" });
    return res.data;
  },

  getSettings: async () => {
    const res = await request("/settings");
    return res.data;
  },

  updateSettings: async (updates) => {
    const res = await request("/settings", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    return res.data;
  },

  resetSettings: async () => {
    const res = await request("/settings/reset", { method: "POST" });
    return res.data;
  },

  previewVoice: async (params) => {
    const res = await request("/settings/preview", {
      method: "POST",
      body: JSON.stringify(params),
    });
    return res.data;
  },

  listCalls: async () => {
    return request("/calls");
  },

  getCallById: async (callId) => {
    const res = await request(`/calls/${encodeURIComponent(callId)}`);
    return res.data;
  },
};
