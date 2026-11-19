# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.js >> Studio Daniele Ferreira - E2E Tests >> Admin Authentication >> Login page loads
- Location: tests\e2e\comprehensive.spec.js:109:5

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1')
Expected substring: "Área Administrativa"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" locator('h1') with timeout 5000ms
  - waiting for locator('h1')

```

```yaml
- text: "{\"erro\":\"RATE_LIMIT\",\"mensagem\":\"Muitas requisições. Tente novamente em um minuto.\"}"
```

# Test source

```ts
  12  |       await expect(page.locator('.hero-subtitle')).toBeVisible();
  13  |       await expect(page.locator('.features-grid')).toBeVisible();
  14  |       await expect(page.locator('.services-preview')).toBeVisible();
  15  |       await expect(page.locator('.cta')).toBeVisible();
  16  |     });
  17  | 
  18  |     test('Navigation works', async ({ page }) => {
  19  |       await page.click('a[href="/servicos"]');
  20  |       await expect(page).toHaveURL(/.*servicos/);
  21  |       await expect(page.locator('h1')).toContainText('Serviços');
  22  |     });
  23  | 
  24  |     test('Services list shows services', async ({ page }) => {
  25  |       await page.goto('http://localhost:3000/servicos');
  26  |       await page.waitForLoadState('networkidle');
  27  |       const count = await page.locator('.service-card').count();
  28  |       expect(count).toBeGreaterThan(0);
  29  |     });
  30  | 
  31  |     test('Service detail page loads', async ({ page }) => {
  32  |       await page.goto('http://localhost:3000/servicos');
  33  |       await page.waitForLoadState('networkidle');
  34  |       const firstServiceLink = page.locator('.service-card a').first();
  35  |       await firstServiceLink.click();
  36  |       await page.waitForURL(/.*servicos\/\d+/);
  37  |       await expect(page.locator('h1').first()).toBeVisible();
  38  |       await expect(page.locator('.service-price-large')).toBeVisible();
  39  |     });
  40  | 
  41  |     test('Avaliacoes page loads', async ({ page }) => {
  42  |       await page.goto('http://localhost:3000/avaliacoes');
  43  |       await expect(page.locator('h1')).toContainText('Avaliações');
  44  |     });
  45  |   });
  46  | 
  47  |   test.describe('Booking Flow', () => {
  48  |     test('Can book an appointment', async ({ page }) => {
  49  |       await page.goto('http://localhost:3000/servicos');
  50  |       await page.waitForLoadState('networkidle');
  51  |       const firstServiceLink = page.locator('.service-card a').first();
  52  |       await firstServiceLink.click();
  53  |       await page.waitForURL(/.*servicos\/\d+/);
  54  |       await page.waitForLoadState('networkidle');
  55  | 
  56  |       // Fill booking form
  57  |       await page.fill('#nome_cliente', 'Maria Teste E2E');
  58  |       await page.fill('#telefone_cliente', '(11) 99999-8888');
  59  |       await page.fill('#email_cliente', 'maria.e2e@teste.com');
  60  |       
  61  |       // Select tomorrow's date
  62  |       const tomorrow = new Date();
  63  |       tomorrow.setDate(tomorrow.getDate() + 1);
  64  |       const dateStr = tomorrow.toISOString().split('T')[0];
  65  |       await page.fill('#data_agendamento', dateStr);
  66  |       
  67  |       // Wait for slots to load and select first available
  68  |       await page.waitForTimeout(1500);
  69  |       const slots = page.locator('#hora_agendamento option:not([disabled])');
  70  |       const slotCount = await slots.count();
  71  |       if (slotCount > 1) {
  72  |         await page.selectOption('#hora_agendamento', { index: 1 });
  73  |       }
  74  |       
  75  |       await page.fill('#observacoes', 'Teste E2E automatizado');
  76  |       
  77  |       // Submit
  78  |       await page.click('button[type="submit"]');
  79  |       
  80  |       // Should redirect to confirmation
  81  |       await expect(page.locator('.confirmation-badge')).toBeVisible({ timeout: 10000 });
  82  |       await expect(page.locator('text=Agendamento Confirmado')).toBeVisible();
  83  |     });
  84  | 
  85  |     test('Shows error for past date', async ({ page }) => {
  86  |       await page.goto('http://localhost:3000/servicos/1');
  87  |       await page.waitForLoadState('networkidle');
  88  |       await page.fill('#nome_cliente', 'Teste');
  89  |       await page.fill('#telefone_cliente', '(11) 99999-9999');
  90  |       await page.fill('#email_cliente', 'teste@teste.com');
  91  |       
  92  |       // Select yesterday's date
  93  |       const yesterday = new Date();
  94  |       yesterday.setDate(yesterday.getDate() - 1);
  95  |       const dateStr = yesterday.toISOString().split('T')[0];
  96  |       await page.fill('#data_agendamento', dateStr);
  97  |       
  98  |       await page.waitForTimeout(500);
  99  |       await page.selectOption('#hora_agendamento', { index: 1 });
  100 |       
  101 |       await page.click('button[type="submit"]');
  102 |       
  103 |       // Should show error or disable submit
  104 |       await expect(page.locator('.form-error').or(page.locator('.input-error')).or(page.getByText('Data não pode ser no passado'))).toBeVisible({ timeout: 5000 });
  105 |     });
  106 |   });
  107 | 
  108 |   test.describe('Admin Authentication', () => {
  109 |     test('Login page loads', async ({ page }) => {
  110 |       await page.goto('http://localhost:3000/admin/login');
  111 |       await page.waitForLoadState('networkidle');
> 112 |       await expect(page.locator('h1')).toContainText('Área Administrativa');
      |                                        ^ Error: expect(locator).toContainText(expected) failed
  113 |       await expect(page.locator('#usuario')).toBeVisible();
  114 |       await expect(page.locator('#senha')).toBeVisible();
  115 |     });
  116 | 
  117 |     test('Rejects invalid credentials', async ({ page }) => {
  118 |       await page.goto('http://localhost:3000/admin/login');
  119 |       await page.fill('#usuario', 'errado');
  120 |       await page.fill('#senha', 'errado');
  121 |       await page.click('button[type="submit"]');
  122 |       await expect(page.locator('.flash-error')).toBeVisible({ timeout: 5000 });
  123 |     });
  124 | 
  125 |     test('Logs in with valid credentials', async ({ page }) => {
  126 |       await page.goto('http://localhost:3000/admin/login');
  127 |       await page.fill('#usuario', 'daniele');
  128 |       await page.fill('#senha', 'mudar123');
  129 |       await page.click('button[type="submit"]');
  130 |       await page.waitForURL(/.*admin/);
  131 |       await expect(page.locator('text=Dashboard')).toBeVisible({ timeout: 5000 });
  132 |     });
  133 | 
  134 |     test('Redirects to login when accessing admin without auth', async ({ page }) => {
  135 |       await page.goto('http://localhost:3000/admin/servicos');
  136 |       await expect(page).toHaveURL(/.*admin\/login/);
  137 |     });
  138 |   });
  139 | 
  140 |   test.describe('Admin CRUD - Services', () => {
  141 |     test.beforeEach(async ({ page }) => {
  142 |       await page.goto('http://localhost:3000/admin/login');
  143 |       await page.fill('#usuario', 'daniele');
  144 |       await page.fill('#senha', 'mudar123');
  145 |       await page.click('button[type="submit"]');
  146 |       await page.waitForURL(/.*admin/);
  147 |     });
  148 | 
  149 |     test('Lists services', async ({ page }) => {
  150 |       await page.goto('http://localhost:3000/admin/servicos');
  151 |       await page.waitForLoadState('networkidle');
  152 |       await expect(page.locator('.admin-table')).toBeVisible();
  153 |     });
  154 | 
  155 |     test('Creates new service', async ({ page }) => {
  156 |       await page.goto('http://localhost:3000/admin/servicos');
  157 |       await page.click('#btn-novo-servico');
  158 |       await expect(page.locator('#servico-modal')).toBeVisible();
  159 |       
  160 |       await page.fill('#servico-nome', 'Teste E2E Service');
  161 |       await page.fill('#servico-preco', '150.00');
  162 |       await page.fill('#servico-duracao', '60');
  163 |       await page.fill('#servico-intervalo', '15');
  164 |       await page.fill('#servico-descricao', 'Descrição do teste E2E');
  165 |       
  166 |       await page.click('#servico-form button[type="submit"]');
  167 |       
  168 |       await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  169 |       await expect(page.locator('text=Teste E2E Service')).toBeVisible();
  170 |     });
  171 | 
  172 |     test('Edits service', async ({ page }) => {
  173 |       await page.goto('http://localhost:3000/admin/servicos');
  174 |       const firstEditBtn = page.locator('.action-item[data-action="edit"]').first();
  175 |       await firstEditBtn.click();
  176 |       
  177 |       await expect(page.locator('#servico-modal')).toBeVisible();
  178 |       await page.fill('#servico-nome', 'Service Editado E2E');
  179 |       await page.click('#servico-form button[type="submit"]');
  180 |       
  181 |       await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  182 |     });
  183 | 
  184 |     test('Toggles service active status', async ({ page }) => {
  185 |       await page.goto('http://localhost:3000/admin/servicos');
  186 |       const firstActionBtn = page.locator('.btn-action').first();
  187 |       await firstActionBtn.click();
  188 | 
  189 |       const deactivateBtn = page.locator('.action-item[data-action="deactivate"]').first();
  190 |       if (await deactivateBtn.isVisible()) {
  191 |         await deactivateBtn.click();
  192 |         await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  193 |       }
  194 |     });
  195 | 
  196 |     test('Cancel button closes modal without saving', async ({ page }) => {
  197 |       await page.goto('http://localhost:3000/admin/servicos');
  198 |       
  199 |       // Open new service modal
  200 |       await page.click('#btn-novo-servico');
  201 |       await expect(page.locator('#servico-modal')).toBeVisible();
  202 |       
  203 |       // Fill some data
  204 |       await page.fill('#servico-nome', 'Serviço Teste Cancelar');
  205 |       await page.fill('#servico-preco', '100.00');
  206 |       
  207 |       // Click cancel
  208 |       await page.click('#btn-cancel-servico');
  209 |       
  210 |       // Modal should be closed
  211 |       await expect(page.locator('#servico-modal')).toBeHidden({ timeout: 5000 });
  212 |       
```