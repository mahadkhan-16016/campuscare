// auth.js - remembers the logged in user in the browser

export function saveLogin(data) {
  localStorage.setItem("token", data.token);
  saveUser(data.user);
}

export function saveUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
