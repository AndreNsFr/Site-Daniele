# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.js >> Studio Daniele Ferreira - E2E Tests >> Admin - Schedule Management >> Opens schedule page
- Location: tests\e2e\comprehensive.spec.js:261:5

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1')
Expected substring: "Horários e Bloqueios"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" locator('h1') with timeout 5000ms
  - waiting for locator('h1')

```

```yaml
- text: "{\"erro\":\"RATE_LIMIT_LOGIN\",\"mensagem\":\"Muitas tentativas de login. Tente novamente em 15 minutos.\"}"
```

# Test source

```ts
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
> 264 |       await expect(page.locator('h1')).toContainText('Horários e Bloqueios');
      |                                        ^ Error: expect(locator).toContainText(expected) failed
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
  293 |       await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  294 |     });
  295 |   });
  296 | 
  297 |   test.describe('Admin - Feedbacks', () => {
  298 |     test.beforeEach(async ({ page }) => {
  299 |       await page.goto('http://localhost:3000/admin/login');
  300 |       await page.fill('#usuario', 'daniele');
  301 |       await page.fill('#senha', 'mudar123');
  302 |       await page.click('button[type="submit"]');
  303 |       await page.waitForURL(/.*admin/);
  304 |     });
  305 | 
  306 |     test('Lists feedbacks', async ({ page }) => {
  307 |       await page.goto('http://localhost:3000/admin/feedbacks');
  308 |       await page.waitForLoadState('networkidle');
  309 |       await expect(page.locator('.admin-table')).toBeVisible();
  310 |     });
  311 | 
  312 |     test('Opens feedback modal', async ({ page }) => {
  313 |       await page.goto('http://localhost:3000/admin/feedbacks');
  314 |       await page.click('#btn-novo-feedback');
  315 |       await expect(page.locator('#feedback-modal')).toBeVisible();
  316 |       await expect(page.locator('#feedback-agendamento')).toBeVisible();
  317 |     });
  318 |   });
  319 | 
  320 |   test.describe('Admin - Settings', () => {
  321 |     test.beforeEach(async ({ page }) => {
  322 |       await page.goto('http://localhost:3000/admin/login');
  323 |       await page.fill('#usuario', 'daniele');
  324 |       await page.fill('#senha', 'mudar123');
  325 |       await page.click('button[type="submit"]');
  326 |       await page.waitForURL(/.*admin/);
  327 |     });
  328 | 
  329 |     test('Opens settings page', async ({ page }) => {
  330 |       await page.goto('http://localhost:3000/admin/configuracoes');
  331 |       await page.waitForLoadState('networkidle');
  332 |       await expect(page.locator('h1')).toContainText('Configurações');
  333 |     });
  334 | 
  335 |     test('Updates studio info', async ({ page }) => {
  336 |       await page.goto('http://localhost:3000/admin/configuracoes');
  337 |       await page.fill('#config-nome', 'Studio E2E Teste');
  338 |       await page.fill('#config-whatsapp', '5511999999999');
  339 |       await page.fill('#config-endereco', 'Rua Teste, 123 - São Paulo/SP');
  340 |       
  341 |       await page.click('#config-studio-form button[type="submit"]');
  342 |       await expect(page.locator('.flash-success')).toBeVisible({ timeout: 5000 });
  343 |     });
  344 |   });
  345 | 
  346 |   test.describe('LGPD Compliance', () => {
  347 |     test.beforeEach(async ({ page }) => {
  348 |       await page.goto('http://localhost:3000/admin/login');
  349 |       await page.fill('#usuario', 'daniele');
  350 |       await page.fill('#senha', 'mudar123');
  351 |       await page.click('button[type="submit"]');
  352 |       await page.waitForURL(/.*admin/);
  353 |     });
  354 | 
  355 |     test('Exports client data', async ({ page }) => {
  356 |       await page.goto('http://localhost:3000/admin/configuracoes');
  357 |       await page.fill('#lgpd-email-export', 'maria@teste.com');
  358 |       await page.click('#lgpd-export-form button[type="submit"]');
  359 |       
  360 |       await expect(page.locator('#lgpd-result-modal')).toBeVisible();
  361 |       await expect(page.locator('text=agendamentos')).toBeVisible();
  362 |     });
  363 | 
  364 |     test('Deletes client data', async ({ page }) => {
```