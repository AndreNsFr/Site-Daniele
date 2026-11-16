import { test, expect } from '@playwright/test';

test.describe('Studio Daniele Ferreira - Core E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
  });

  test.describe('Public Pages', () => {
    test('Home page loads with all sections', async ({ page }) => {
      await expect(page.locator('h1')).toContainText('Studio Daniele Ferreira');
      await expect(page.locator('.hero-subtitle')).toBeVisible();
      await expect(page.locator('.features-grid')).toBeVisible();
      await expect(page.locator('.services-preview')).toBeVisible();
      await expect(page.locator('.cta')).toBeVisible();
    });

    test('Navigation works', async ({ page }) => {
      await page.click('a[href="/servicos"]');
      await expect(page).toHaveURL(/.*servicos/);
      await expect(page.locator('h1')).toContainText('Serviços');
    });

    test('Services list shows services', async ({ page }) => {
      await page.goto('http://localhost:3000/servicos');
      await page.waitForLoadState('networkidle');
      const count = await page.locator('.service-card').count();
      expect(count).toBeGreaterThan(0);
    });

    test('Service detail page loads', async ({ page }) => {
      await page.goto('http://localhost:3000/servicos');
      await page.waitForLoadState('networkidle');
      const firstServiceLink = page.locator('.service-card a').first();
      await firstServiceLink.click();
      await page.waitForURL(/.*servicos\/\d+/);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('.service-price-large')).toBeVisible();
    });
  });

  test.describe('Booking Flow', () => {
    test('Can book an appointment', async ({ page }) => {
      await page.goto('http://localhost:3000/servicos');
      await page.waitForLoadState('networkidle');
      const firstServiceLink = page.locator('.service-card a').first();
      await firstServiceLink.click();
      await page.waitForURL(/.*servicos\/\d+/);
      await page.waitForLoadState('networkidle');

      // Fill booking form
      await page.fill('#nome_cliente', 'Maria Teste E2E');
      await page.fill('#telefone_cliente', '(11) 99999-8888');
      await page.fill('#email_cliente', 'maria.e2e@teste.com');
      
      // Select tomorrow's date
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];
      await page.fill('#data_agendamento', dateStr);
      
      // Wait for slots to load and select first available
      await page.waitForTimeout(1500);
      const slots = page.locator('#hora_agendamento option:not([disabled])');
      const slotCount = await slots.count();
      if (slotCount > 1) {
        await page.selectOption('#hora_agendamento', { index: 1 });
      }
      
      await page.fill('#observacoes', 'Teste E2E automatizado');
      
      // Submit
      await page.click('button[type="submit"]');
      
      // Should redirect to confirmation
      await expect(page.locator('.confirmation-badge')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('text=Agendamento Confirmado')).toBeVisible();
    });
  });

  test.describe('Admin Authentication', () => {
    test('Login page loads', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1')).toContainText('Área Administrativa');
      await expect(page.locator('#usuario')).toBeVisible();
      await expect(page.locator('#senha')).toBeVisible();
    });

    test('Rejects invalid credentials', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'errado');
      await page.fill('#senha', 'errado');
      await page.click('button[type="submit"]');
      await expect(page.locator('.flash-error')).toBeVisible({ timeout: 5000 });
    });

    test('Logs in with valid credentials', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
      await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Admin CRUD - Services', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
    });

    test('Lists services', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('.admin-table')).toBeVisible();
    });

    test('Creates new service', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      await page.click('#btn-novo-servico');
      await expect(page.locator('#servico-modal')).toBeVisible();
      
      await page.fill('#servico-nome', 'Teste E2E Service');
      await page.fill('#servico-preco', '150.00');
      await page.fill('#servico-duracao', '60');
      await page.fill('#servico-intervalo', '15');
      await page.fill('#servico-descricao', 'Descrição do teste E2E');
      
      await page.click('#servico-form button[type="submit"]');
      
      await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=Teste E2E Service')).toBeVisible();
    });
  });

  test.describe('LGPD Compliance', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
    });

    test('Exports client data', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/configuracoes');
      await page.fill('#lgpd-email-export', 'maria@teste.com');
      await page.click('#lgpd-export-form button[type="submit"]');
      
      await expect(page.locator('#lgpd-result-modal')).toBeVisible();
      await expect(page.locator('text=agendamentos')).toBeVisible();
    });
  });
});