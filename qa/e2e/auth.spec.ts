import { expect, test } from '@playwright/test'

test.describe('LeadAxis authentication boundary', () => {
  test('renders the branded login page', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('LeadAxis')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible()
    await expect(page.getByRole('textbox', { name: /Password/ })).toBeVisible()
    await expect(page.getByRole('checkbox', { name: /Remember me/ })).toBeVisible()
  })

  test('toggles password visibility', async ({ page }) => {
    await page.goto('/')
    const password = page.getByRole('textbox', { name: /Password/ })
    await expect(password).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Show' }).click()
    await expect(page.getByRole('textbox', { name: /Password/ })).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Hide' }).click()
    await expect(page.getByRole('textbox', { name: /Password/ })).toHaveAttribute('type', 'password')
  })

  test('protects the session endpoint when signed out', async ({ request }) => {
    const response = await request.get('/api/auth/me')
    expect(response.status()).toBe(401)
    await expect(response.json()).resolves.toMatchObject({ error: 'Authentication required' })
  })

  test('returns a generic error for invalid credentials', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('textbox', { name: 'Username' }).fill('invalid-user')
    await page.getByRole('textbox', { name: /Password/ }).fill('invalid-password')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.locator('.form-error[role="alert"]')).toContainText('Incorrect username or password')
  })
})
