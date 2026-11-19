# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.js >> Studio Daniele Ferreira - E2E Tests >> Admin CRUD - Services >> Toggles service active status
- Location: tests\e2e\comprehensive.spec.js:184:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.flash-success')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.flash-success') with timeout 5000ms
  - waiting for locator('.flash-success')

```

```yaml
- banner:
  - link "Studio Daniele Ferreira - Início":
    - /url: /
    - text: Studio Daniele Ferreira
  - navigation "Navegação principal":
    - list:
      - listitem:
        - link "Início":
          - /url: /
      - listitem:
        - link "Serviços":
          - /url: /servicos
      - listitem:
        - link "Avaliações":
          - /url: /avaliacoes
      - listitem:
        - link "Contato":
          - /url: "#contato"
      - listitem:
        - link "Painel Admin":
          - /url: /admin
- main:
  - heading "Serviços" [level=1]
  - link "← Dashboard":
    - /url: /admin
  - button "Novo Serviço"
  - table:
    - rowgroup:
      - row "Imagem Nome Preço Duração Intervalo Status Ações":
        - columnheader "Imagem"
        - columnheader "Nome"
        - columnheader "Preço"
        - columnheader "Duração"
        - columnheader "Intervalo"
        - columnheader "Status"
        - columnheader "Ações"
    - rowgroup:
      - row "— Extensão Clássica 180.00 90 min 15 min Ativo Ações para Extensão Clássica":
        - cell "—"
        - cell "Extensão Clássica":
          - strong: Extensão Clássica
        - cell "180.00"
        - cell "90 min"
        - cell "15 min"
        - cell "Ativo"
        - cell "Ações para Extensão Clássica":
          - button "Ações para Extensão Clássica"
      - row "— Volume Brasileiro 280.00 150 min 20 min Ativo Ações para Volume Brasileiro":
        - cell "—"
        - cell "Volume Brasileiro":
          - strong: Volume Brasileiro
        - cell "280.00"
        - cell "150 min"
        - cell "20 min"
        - cell "Ativo"
        - cell "Ações para Volume Brasileiro":
          - button "Ações para Volume Brasileiro"
      - row "— Volume Russo 250.00 120 min 20 min Ativo Ações para Volume Russo":
        - cell "—"
        - cell "Volume Russo":
          - strong: Volume Russo
        - cell "250.00"
        - cell "120 min"
        - cell "20 min"
        - cell "Ativo"
        - cell "Ações para Volume Russo":
          - button "Ações para Volume Russo"
      - row "— teste 0.01 32 min 15 min Inativo Ações para teste":
        - cell "—"
        - cell "teste":
          - strong: teste
        - cell "0.01"
        - cell "32 min"
        - cell "15 min"
        - cell "Inativo"
        - cell "Ações para teste":
          - button "Ações para teste"
- contentinfo:
  - text: Studio Daniele Ferreira
  - paragraph: Extensão de cílios e lash designer com excelência e cuidado.
  - heading "Contato" [level=3]
  - heading "Horário de Funcionamento" [level=3]
  - term: Segunda a Sexta
  - definition: 09:00 - 18:00
  - term: Sábado
  - definition: 09:00 - 13:00
  - term: Domingo
  - definition: Fechado
  - paragraph: © 2026 Studio Daniele Ferreira. Todos os direitos reservados.
- text: Erro ao alterar status
```

# Test source

```ts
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
  112 |       await expect(page.locator('h1')).toContainText('Área Administrativa');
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
> 192 |         await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
      |                                                      ^ Error: expect(locator).toBeVisible() failed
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
  213 |       // Service should NOT be in the list
  214 |       await expect(page.locator('text=Serviço Teste Cancelar')).not.toBeVisible();
  215 |     });
  216 | 
  217 |     test('No CSP violations on admin pages', async ({ page }) => {
  218 |       const cspErrors = [];
  219 |       page.on('pageerror', error => {
  220 |         if (error.message.includes('Content-Security-Policy') || error.message.includes('script-src-attr')) {
  221 |           cspErrors.push(error.message);
  222 |         }
  223 |       });
  224 |       page.on('console', msg => {
  225 |         if (msg.type() === 'error' && (msg.text().includes('Content-Security-Policy') || msg.text().includes('script-src-attr'))) {
  226 |           cspErrors.push(msg.text());
  227 |         }
  228 |       });
  229 | 
  230 |       await page.goto('http://localhost:3000/admin/login');
  231 |       await page.fill('#usuario', 'daniele');
  232 |       await page.fill('#senha', 'mudar123');
  233 |       await page.click('button[type="submit"]');
  234 |       await page.waitForURL(/.*admin/);
  235 | 
  236 |       await page.goto('http://localhost:3000/admin/servicos');
  237 |       await page.waitForLoadState('networkidle');
  238 | 
  239 |       // Open and close modal - no inline handlers, no CSP violations
  240 |       await page.click('#btn-novo-servico');
  241 |       await expect(page.locator('#servico-modal')).toBeVisible();
  242 |       await page.click('#btn-cancel-servico');
  243 |       await expect(page.locator('#servico-modal')).toBeHidden();
  244 | 
  245 |       await page.goto('http://localhost:3000/admin/feedbacks');
  246 |       await page.waitForLoadState('networkidle');
  247 | 
  248 |       expect(cspErrors).toEqual([]);
  249 |     });
  250 |   });
  251 | 
  252 |   test.describe('Admin - Schedule Management', () => {
  253 |     test.beforeEach(async ({ page }) => {
  254 |       await page.goto('http://localhost:3000/admin/login');
  255 |       await page.fill('#usuario', 'daniele');
  256 |       await page.fill('#senha', 'mudar123');
  257 |       await page.click('button[type="submit"]');
  258 |       await page.waitForURL(/.*admin/);
  259 |     });
  260 | 
  261 |     test('Opens schedule page', async ({ page }) => {
  262 |       await page.goto('http://localhost:3000/admin/horarios/bloqueados');
  263 |       await page.waitForLoadState('networkidle');
  264 |       await expect(page.locator('h1')).toContainText('Horários e Bloqueios');
  265 |     });
  266 | 
  267 |     test('Creates single date block', async ({ page }) => {
  268 |       await page.goto('http://localhost:3000/admin/horarios/bloqueados');
  269 |       await page.click('#btn-novo-bloqueio');
  270 |       await expect(page.locator('#bloqueio-modal')).toBeVisible();
  271 |       
  272 |       await page.check('#tipo-unico');
  273 |       const tomorrow = new Date();
  274 |       tomorrow.setDate(tomorrow.getDate() + 2);
  275 |       const dateStr = tomorrow.toISOString().split('T')[0];
  276 |       await page.fill('#bloqueio-data', dateStr);
  277 |       await page.fill('#bloqueio-motivo', 'Feriado E2E');
  278 |       
  279 |       await page.click('#bloqueio-form button[type="submit"]');
  280 |       await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  281 |     });
  282 | 
  283 |     test('Creates recurring block', async ({ page }) => {
  284 |       await page.goto('http://localhost:3000/admin/horarios/bloqueados');
  285 |       await page.click('#btn-novo-bloqueio');
  286 |       await expect(page.locator('#bloqueio-modal')).toBeVisible();
  287 |       
  288 |       await page.check('#tipo-recorrente');
  289 |       await page.selectOption('#bloqueio-dia-semana', '1'); // Segunda
  290 |       await page.fill('#bloqueio-motivo', 'Fechado segundas E2E');
  291 |       
  292 |       await page.click('#bloqueio-form button[type="submit"]');
```