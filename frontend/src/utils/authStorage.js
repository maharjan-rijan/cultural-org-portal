const KEY = 'auth_token'

/** Token lives in localStorage when "remember me" is on, otherwise sessionStorage. */
export function getToken() {
  try {
    return localStorage.getItem(KEY) || sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function setToken(token, remember = false) {
  clearToken()
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, token)
  } catch {
    /* storage blocked: user stays signed in only until the page reloads */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
