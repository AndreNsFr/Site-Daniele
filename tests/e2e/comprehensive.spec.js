import { test, expect } from '@playwright/test';

test.describe('Studio Daniele Ferreira - E2E Tests', () => {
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
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('.service-price-large')).toBeVisible();
    });

    test('Avaliacoes page loads', async ({ page }) => {
      await page.goto('http://localhost:3000/avaliacoes');
      await expect(page.locator('h1')).toContainText('Avaliações');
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

    test('Shows error for past date', async ({ page }) => {
      await page.goto('http://localhost:3000/servicos/1');
      await page.waitForLoadState('networkidle');
      await page.fill('#nome_cliente', 'Teste');
      await page.fill('#telefone_cliente', '(11) 99999-9999');
      await page.fill('#email_cliente', 'teste@teste.com');
      
      // Select yesterday's date
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0];
      await page.fill('#data_agendamento', dateStr);
      
      await page.waitForTimeout(500);
      await page.selectOption('#hora_agendamento', { index: 1 });
      
      await page.click('button[type="submit"]');
      
      // Should show error or disable submit
      await expect(page.locator('.form-error').or(page.locator('.input-error')).or(page.getByText('Data não pode ser no passado'))).toBeVisible({ timeout: 5000 });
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

    test('Redirects to login when accessing admin without auth', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      await expect(page).toHaveURL(/.*admin\/login/);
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

    test('Edits service', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      const firstEditBtn = page.locator('.action-item[data-action="edit"]').first();
      await firstEditBtn.click();
      
      await expect(page.locator('#servico-modal')).toBeVisible();
      await page.fill('#servico-nome', 'Service Editado E2E');
      await page.click('#servico-form button[type="submit"]');
      
      await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
    });

    test('Toggles service active status', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      const firstActionBtn = page.locator('.btn-action').first();
      await firstActionBtn.click();

      const deactivateBtn = page.locator('.action-item[data-action="deactivate"]').first();
      if (await deactivateBtn.isVisible()) {
        await deactivateBtn.click();
        await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
      }
    });

    test('Cancel button closes modal without saving', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/servicos');
      
      // Open new service modal
      await page.click('#btn-novo-servico');
      await expect(page.locator('#servico-modal')).toBeVisible();
      
      // Fill some data
      await page.fill('#servico-nome', 'Serviço Teste Cancelar');
      await page.fill('#servico-preco', '100.00');
      
      // Click cancel
      await page.click('#btn-cancel-servico');
      
      // Modal should be closed
      await expect(page.locator('#servico-modal')).toBeHidden({ timeout: 5000 });
      
      // Service should NOT be in the list
      await expect(page.locator('text=Serviço Teste Cancelar')).not.toBeVisible();
    });

    test('No CSP violations on admin pages', async ({ page }) => {
      const cspErrors = [];
      page.on('pageerror', error => {
        if (error.message.includes('Content-Security-Policy') || error.message.includes('script-src-attr')) {
          cspErrors.push(error.message);
        }
      });
      page.on('console', msg => {
        if (msg.type() === 'error' && (msg.text().includes('Content-Security-Policy') || msg.text().includes('script-src-attr'))) {
          cspErrors.push(msg.text());
        }
      });

      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);

      await page.goto('http://localhost:3000/admin/servicos');
      await page.waitForLoadState('networkidle');

      // Open and close modal - no inline handlers, no CSP violations
      await page.click('#btn-novo-servico');
      await expect(page.locator('#servico-modal')).toBeVisible();
      await page.click('#btn-cancel-servico');
      await expect(page.locator('#servico-modal')).toBeHidden();

      await page.goto('http://localhost:3000/admin/feedbacks');
      await page.waitForLoadState('networkidle');

      expect(cspErrors).toEqual([]);
    });
  });

  test.describe('Admin - Schedule Management', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
    });

    test('Opens schedule page', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/horarios/bloqueados');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1')).toContainText('Horários e Bloqueios');
    });

    test('Creates single date block', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/horarios/bloqueados');
      await page.click('#btn-novo-bloqueio');
      await expect(page.locator('#bloqueio-modal')).toBeVisible();
      
      await page.check('#tipo-unico');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 2);
      const dateStr = tomorrow.toISOString().split('T')[0];
      await page.fill('#bloqueio-data', dateStr);
      await page.fill('#bloqueio-motivo', 'Feriado E2E');
      
      await page.click('#bloqueio-form button[type="submit"]');
      await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
    });

    test('Creates recurring block', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/horarios/bloqueados');
      await page.click('#btn-novo-bloqueio');
      await expect(page.locator('#bloqueio-modal')).toBeVisible();
      
      await page.check('#tipo-recorrente');
      await page.selectOption('#bloqueio-dia-semana', '1'); // Segunda
      await page.fill('#bloqueio-motivo', 'Fechado segundas E2E');
      
      await page.click('#bloqueio-form button[type="submit"]');
      await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
    });
  });

  test.describe('Admin - Feedbacks', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
    });

    test('Lists feedbacks', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/feedbacks');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('.admin-table')).toBeVisible();
    });

    test('Opens feedback modal', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/feedbacks');
      await page.click('#btn-novo-feedback');
      await expect(page.locator('#feedback-modal')).toBeVisible();
      await expect(page.locator('#feedback-agendamento')).toBeVisible();
    });
  });

  test.describe('Admin - Settings', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/admin/login');
      await page.fill('#usuario', 'daniele');
      await page.fill('#senha', 'mudar123');
      await page.click('button[type="submit"]');
      await page.waitForURL(/.*admin/);
    });

    test('Opens settings page', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/configuracoes');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('h1')).toContainText('Configurações');
    });

    test('Updates studio info', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/configuracoes');
      await page.fill('#config-nome', 'Studio E2E Teste');
      await page.fill('#config-whatsapp', '5511999999999');
      await page.fill('#config-endereco', 'Rua Teste, 123 - São Paulo/SP');
      
      await page.click('#config-studio-form button[type="submit"]');
      await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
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

    test('Deletes client data', async ({ page }) => {
      await page.goto('http://localhost:3000/admin/configuracoes');
      await page.fill('#lgpd-email-delete', 'teste@delete.com');
      
      page.on('dialog', dialog => dialog.accept());
      await page.click('#lgpd-delete-form button[type="submit"]');
      
      await expect(page.locator('#lgpd-result-modal')).toBeVisible();
      await expect(page.locator('text=excluídos')).toBeVisible();
    });
  });
});