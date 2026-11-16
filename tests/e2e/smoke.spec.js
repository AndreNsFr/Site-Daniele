import { test, expect } from '@playwright/test';

test.describe('Studio Daniele Ferreira - Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
  });

  test('Home page loads', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Studio Daniele Ferreira');
  });

  test('Services page loads', async ({ page }) => {
    await page.goto('http://localhost:3000/servicos');
    await page.waitForLoadState('networkidle');
    const count = await page.locator('.service-card').count();
    expect(count).toBeGreaterThan(0);
  });

  test('Admin login page loads', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/login');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toContainText('Área Administrativa');
  });

  test('Admin login with valid credentials', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/login');
    await page.fill('#usuario', 'daniele');
    await page.fill('#senha', 'mudar123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*admin/);
    await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 5000 });
  });

  test('Admin login rejects invalid credentials', async ({ page }) => {
    await page.goto('http://localhost:3000/admin/login');
    await page.fill('#usuario', 'errado');
    await page.fill('#senha', 'errado');
    await page.click('button[type="submit"]');
    await expect(page.locator('.flash-error')).toBeVisible({ timeout: 5000 });
  });

  test('Booking flow - can book appointment', async ({ page }) => {
    await page.goto('http://localhost:3000/servicos');
    await page.waitForLoadState('networkidle');
    const firstServiceLink = page.locator('.service-card a').first();
    await firstServiceLink.click();
    await page.waitForURL(/.*servicos\/\d+/);
    await page.waitForLoadState('networkidle');

    await page.fill('#nome_cliente', 'Maria Teste E2E');
    await page.fill('#telefone_cliente', '(11) 99999-8888');
    await page.fill('#email_cliente', 'maria.e2e@teste.com');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    await page.fill('#data_agendamento', dateStr);
    
    await page.waitForTimeout(1500);
    const slots = page.locator('#hora_agendamento option:not([disabled])');
    const slotCount = await slots.count();
    if (slotCount > 1) {
      await page.selectOption('#hora_agendamento', { index: 1 });
    }
    
    await page.fill('#observacoes', 'Teste E2E automatizado');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('.confirmation-badge')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Agendamento Confirmado')).toBeVisible();
  });
});