import { test, expect } from '@playwright/test';

test.describe('Agendamento Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });
  
  test('deve carregar a home page', async ({ page }) => {
    await expect(page).toHaveTitle(/Studio Daniele Ferreira/);
    await expect(page.locator('h1')).toContainText('Studio Daniele Ferreira');
  });
  
  test('deve navegar para serviços', async ({ page }) => {
    await page.click('a[href="/servicos"]');
    await expect(page).toHaveURL(/.*servicos/);
    await expect(page.locator('h1')).toContainText('Serviços');
  });
  
  test('deve mostrar detalhes do serviço', async ({ page }) => {
    await page.goto('/servicos');
    
    // Se houver serviços, clica no primeiro
    const primeiroServico = page.locator('.service-card a').first();
    if (await primeiroServico.count() > 0) {
      await primeiroServico.click();
      await expect(page).toHaveURL(/.*servicos\/\d+/);
      await expect(page.locator('h1')).toBeVisible();
    }
  });
  
  test('deve preencher formulário de agendamento', async ({ page }) => {
    await page.goto('/servicos');
    
    const primeiroServico = page.locator('.service-card a').first();
    if (await primeiroServico.count() > 0) {
      await primeiroServico.click();
      
      // Preenche formulário
      await page.fill('#nome_cliente', 'Maria Teste');
      await page.fill('#telefone_cliente', '(11) 99999-9999');
      await page.fill('#email_cliente', 'maria@teste.com');
      
      // Data de amanhã
      const amanha = new Date();
      amanha.setDate(amanha.getDate() + 1);
      const dataStr = amanha.toISOString().split('T')[0];
      await page.fill('#data_agendamento', dataStr);
      
      // Aguarda carregar horários
      await page.waitForTimeout(500);
      
      // Seleciona primeiro horário disponível
      const horaSelect = page.locator('#hora_agendamento');
      const options = await horaSelect.locator('option:not([disabled])').all();
      if (options.length > 1) {
        await horaSelect.selectOption({ index: 1 });
        
        // Submete
        await page.click('button[type="submit"]');
        
        // Deve mostrar confirmação
        await expect(page.locator('.confirmation-badge')).toBeVisible();
      }
    }
  });
});

test.describe('Admin Login', () => {
  test('deve mostrar página de login', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('h1')).toContainText('Área Administrativa');
    await expect(page.locator('#usuario')).toBeVisible();
    await expect(page.locator('#senha')).toBeVisible();
  });
  
  test('deve rejeitar credenciais inválidas', async ({ page }) => {
    await page.goto('/admin/login');
    await page.fill('#usuario', 'errado');
    await page.fill('#senha', 'errado');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('.flash-error')).toBeVisible();
  });
});