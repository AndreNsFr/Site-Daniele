# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.js >> Studio Daniele Ferreira - E2E Tests >> Admin CRUD - Services >> No CSP violations on admin pages
- Location: tests\e2e\comprehensive.spec.js:217:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('#usuario')

```

# Page snapshot

```yaml
- generic [active] [ref=f3e1]:
  - banner [ref=f3e2]:
    - generic [ref=f3e3]:
      - link "Studio Daniele Ferreira - Início" [ref=f3e4] [cursor=pointer]:
        - /url: /
        - generic [ref=f3e8]: Studio Daniele Ferreira
      - navigation "Navegação principal" [ref=f3e9]:
        - list [ref=f3e10]:
          - listitem [ref=f3e11]:
            - link "Início" [ref=f3e12] [cursor=pointer]:
              - /url: /
          - listitem [ref=f3e13]:
            - link "Serviços" [ref=f3e14] [cursor=pointer]:
              - /url: /servicos
          - listitem [ref=f3e15]:
            - link "Avaliações" [ref=f3e16] [cursor=pointer]:
              - /url: /avaliacoes
          - listitem [ref=f3e17]:
            - link "Contato" [ref=f3e18] [cursor=pointer]:
              - /url: "#contato"
          - listitem [ref=f3e19]:
            - link "Painel Admin" [ref=f3e20] [cursor=pointer]:
              - /url: /admin
  - main [ref=f3e21]:
    - generic [ref=f3e24]:
      - heading "Dashboard" [level=1] [ref=f3e25]
      - generic [ref=f3e26]:
        - link "Ver site" [ref=f3e27] [cursor=pointer]:
          - /url: /
        - button "Sair" [ref=f3e29] [cursor=pointer]
    - generic [ref=f3e31]:
      - generic [ref=f3e32]:
        - article [ref=f3e33]:
          - generic [ref=f3e37]: 0 Agendamentos hoje
        - article [ref=f3e38]:
          - generic [ref=f3e43]: 0 Confirmados hoje
        - article [ref=f3e44]:
          - generic [ref=f3e49]: 0 Concluídos hoje
        - article [ref=f3e50]:
          - generic [ref=f3e54]: NaN Total na semana
      - generic [ref=f3e55]:
        - heading "Ações Rápidas" [level=2] [ref=f3e56]
        - generic [ref=f3e57]:
          - link [ref=f3e58] [cursor=pointer]:
            - /url: /admin/agendamentos
            - heading "Gerenciar Agendamentos" [level=3] [ref=f3e61]
            - paragraph [ref=f3e62]: Ver, confirmar, cancelar ou reagendar
          - link [ref=f3e63] [cursor=pointer]:
            - /url: /admin/servicos
            - heading "Gerenciar Serviços" [level=3] [ref=f3e67]
            - paragraph [ref=f3e68]: Criar, editar ou desativar serviços
          - link [ref=f3e69] [cursor=pointer]:
            - /url: /admin/horarios/bloqueados
            - heading "Horários e Bloqueios" [level=3] [ref=f3e73]
            - paragraph [ref=f3e74]: Configurar funcionamento e datas bloqueadas
          - link [ref=f3e75] [cursor=pointer]:
            - /url: /admin/feedbacks
            - heading "Gerenciar Feedbacks" [level=3] [ref=f3e78]
            - paragraph [ref=f3e79]: Moderar e publicar avaliações
          - link [ref=f3e80] [cursor=pointer]:
            - /url: /admin/configuracoes
            - heading "Configurações" [level=3] [ref=f3e84]
            - paragraph [ref=f3e85]: Horários, e-mails, integrações
  - contentinfo [ref=f3e86]:
    - generic [ref=f3e87]:
      - generic [ref=f3e88]:
        - generic [ref=f3e89]: Studio Daniele Ferreira
        - paragraph [ref=f3e94]: Extensão de cílios e lash designer com excelência e cuidado.
      - heading "Contato" [level=3] [ref=f3e96]
      - generic [ref=f3e97]:
        - heading "Horário de Funcionamento" [level=3] [ref=f3e98]
        - generic [ref=f3e99]:
          - term [ref=f3e100]: Segunda a Sexta
          - definition [ref=f3e101]: 09:00 - 18:00
          - term [ref=f3e102]: Sábado
          - definition [ref=f3e103]: 09:00 - 13:00
          - term [ref=f3e104]: Domingo
          - definition [ref=f3e105]: Fechado
    - paragraph [ref=f3e107]: © 2026 Studio Daniele Ferreira. Todos os direitos reservados.
```

# Test source

```ts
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
> 231 |       await page.fill('#usuario', 'daniele');
      |                  ^ Error: page.fill: Test timeout of 30000ms exceeded.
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
```