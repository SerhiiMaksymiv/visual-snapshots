export type User = {
  username: string
  password: string
}

/** Reads credentials from env; fails at login time (not import time) if missing. */
export function envUser(usernameVar: string, passwordVar: string): User {
  return {
    get username() { return required(usernameVar) },
    get password() { return required(passwordVar) },
  }
}

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}`)
  return value
}
