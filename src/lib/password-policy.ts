export type PasswordCheck = { valid: true } | { valid: false; message: string }

export const MAX_PASSWORD_LENGTH = 256

export function validatePassword(password: string, _username = ''): PasswordCheck {
  void _username
  if (!password) return { valid: false, message: 'Password is required' }
  if (password.length > MAX_PASSWORD_LENGTH) return { valid: false, message: `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer` }
  return { valid: true }
}
