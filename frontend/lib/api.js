// api.js - every request to the backend goes through this one function

// Online: the address comes from NEXT_PUBLIC_API_URL (set in Vercel).
// On our computer: the same computer name as the website, but port 5000.
export function getApiUrl() {
  const onlineUrl = process.env.NEXT_PUBLIC_API_URL;
  if (onlineUrl) return onlineUrl;
  return `http://${window.location.hostname}:5000/api`;
}

// The API Inspector must never show a password or a token
function hideSecrets(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return data;
  const copy = { ...data };
  if (copy.password) copy.password = "(hidden)";
  if (copy.token) copy.token = "(hidden)";
  if (copy.photo) copy.photo = "(image)"; // images are very long text
  if (copy.afterPhoto) copy.afterPhoto = "(image)";
  return copy;
}

// Sends the details of a finished request to the ApiInspector component
function reportToInspector(details) {
  window.dispatchEvent(new CustomEvent("api-call", { detail: details }));
}

// silent = true: do not show this request in the Inspector (used by the auto refresh)
export function apiRequest(method, path, body, silent = false) {
  const start = performance.now();
  const token = localStorage.getItem("token");
  const request = { method, path, body: hideSecrets(body) };
  let status = 0; // 0 means the server did not answer

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(getApiUrl() + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
    .then((response) => {
      status = response.status;
      return response.json();
    })
    .then((data) => {
      const time = Math.round(performance.now() - start);
      if (!silent) reportToInspector({ ...request, status, time, response: hideSecrets(data) });

      // fetch does not treat 400 or 500 as errors, so we do it ourselves
      if (status >= 400) {
        const error = new Error(data.message || "Request failed");
        error.fromServer = true;
        error.status = status;
        throw error;
      }
      return data;
    })
    .catch((error) => {
      if (error.fromServer) throw error;
      const time = Math.round(performance.now() - start);
      if (!silent) reportToInspector({ ...request, status: 0, time, response: "No answer from the server" });
      throw new Error("Cannot reach the server. Is the backend running?");
    });
}
