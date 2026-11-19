# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: agendamento.spec.js >> Agendamento Flow >> deve preencher formulário de agendamento
- Location: tests\e2e\agendamento.spec.js:31:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.confirmation-badge')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.confirmation-badge') with timeout 5000ms
  - waiting for locator('.confirmation-badge')

```

```yaml
- text: "{\"erro\":\"VALIDACAO\",\"mensagem\":\"Dados de entrada inválidos\",\"detalhes\":{\"servico_id\":[\"Expected number, received string\"]}}"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Agendamento Flow', () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     await page.goto('/');
  6  |   });
  7  |   
  8  |   test('deve carregar a home page', async ({ page }) => {
  9  |     await expect(page).toHaveTitle(/Studio Daniele Ferreira/);
  10 |     await expect(page.locator('h1')).toContainText('Studio Daniele Ferreira');
  11 |   });
  12 |   
  13 |   test('deve navegar para serviços', async ({ page }) => {
  14 |     await page.click('a[href="/servicos"]');
  15 |     await expect(page).toHaveURL(/.*servicos/);
  16 |     await expect(page.locator('h1')).toContainText('Serviços');
  17 |   });
  18 |   
  19 |   test('deve mostrar detalhes do serviço', async ({ page }) => {
  20 |     await page.goto('/servicos');
  21 |     
  22 |     // Se houver serviços, clica no primeiro
  23 |     const primeiroServico = page.locator('.service-card a').first();
  24 |     if (await primeiroServico.count() > 0) {
  25 |       await primeiroServico.click();
  26 |       await expect(page).toHaveURL(/.*servicos\/\d+/);
  27 |       await expect(page.locator('h1')).toBeVisible();
  28 |     }
  29 |   });
  30 |   
  31 |   test('deve preencher formulário de agendamento', async ({ page }) => {
  32 |     await page.goto('/servicos');
  33 |     
  34 |     const primeiroServico = page.locator('.service-card a').first();
  35 |     if (await primeiroServico.count() > 0) {
  36 |       await primeiroServico.click();
  37 |       
  38 |       // Preenche formulário
  39 |       await page.fill('#nome_cliente', 'Maria Teste');
  40 |       await page.fill('#telefone_cliente', '(11) 99999-9999');
  41 |       await page.fill('#email_cliente', 'maria@teste.com');
  42 |       
  43 |       // Data de amanhã
  44 |       const amanha = new Date();
  45 |       amanha.setDate(amanha.getDate() + 1);
  46 |       const dataStr = amanha.toISOString().split('T')[0];
  47 |       await page.fill('#data_agendamento', dataStr);
  48 |       
  49 |       // Aguarda carregar horários
  50 |       await page.waitForTimeout(500);
  51 |       
  52 |       // Seleciona primeiro horário disponível
  53 |       const horaSelect = page.locator('#hora_agendamento');
  54 |       const options = await horaSelect.locator('option:not([disabled])').all();
  55 |       if (options.length > 1) {
  56 |         await horaSelect.selectOption({ index: 1 });
  57 |         
  58 |         // Submete
  59 |         await page.click('button[type="submit"]');
  60 |         
  61 |         // Deve mostrar confirmação
> 62 |         await expect(page.locator('.confirmation-badge')).toBeVisible();
     |                                                           ^ Error: expect(locator).toBeVisible() failed
  63 |       }
  64 |     }
  65 |   });
  66 | });
  67 | 
  68 | test.describe('Admin Login', () => {
  69 |   test('deve mostrar página de login', async ({ page }) => {
  70 |     await page.goto('/admin/login');
  71 |     await expect(page.locator('h1')).toContainText('Área Administrativa');
  72 |     await expect(page.locator('#usuario')).toBeVisible();
  73 |     await expect(page.locator('#senha')).toBeVisible();
  74 |   });
  75 |   
  76 |   test('deve rejeitar credenciais inválidas', async ({ page }) => {
  77 |     await page.goto('/admin/login');
  78 |     await page.fill('#usuario', 'errado');
  79 |     await page.fill('#senha', 'errado');
  80 |     await page.click('button[type="submit"]');
  81 |     
  82 |     await expect(page.locator('.flash-error')).toBeVisible();
  83 |   });
  84 | });
```