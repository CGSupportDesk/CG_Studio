export type PasswordCheck = { valid: true } | { valid: false; message: string }

export const MIN_PASSWORD_LENGTH = 12

export function validatePassword(password: string, username = ''): PasswordCheck {
  if (password.length < MIN_PASSWORD_LENGTH) return { valid: false, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` }
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Password must include a lowercase letter' }
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Password must include an uppercase letter' }
  if (!/\d/.test(password)) return { valid: false, message: 'Password must include a number' }
  if (username && password.toLowerCase().includes(username.trim().toLowerCase())) return { valid: false, message: 'Password must not contain the username' }
  return { valid: true }
}
