# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comprehensive.spec.js >> Studio Daniele Ferreira - E2E Tests >> Admin CRUD - Services >> Edits service
- Location: tests\e2e\comprehensive.spec.js:172:5

# Error details

```
Test timeout of 30000ms exceeded.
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
      - heading "Serviços" [level=1] [ref=f3e25]
      - generic [ref=f3e26]:
        - link "← Dashboard" [ref=f3e27] [cursor=pointer]:
          - /url: /admin
        - button "Novo Serviço" [ref=f3e28] [cursor=pointer]
    - table [ref=f3e32]:
      - rowgroup [ref=f3e33]:
        - row [ref=f3e34]:
          - columnheader "Imagem" [ref=f3e35]
          - columnheader "Nome" [ref=f3e36]
          - columnheader "Preço" [ref=f3e37]
          - columnheader "Duração" [ref=f3e38]
          - columnheader "Intervalo" [ref=f3e39]
          - columnheader "Status" [ref=f3e40]
          - columnheader "Ações" [ref=f3e41]
      - rowgroup [ref=f3e42]:
        - row [ref=f3e43]:
          - cell "—" [ref=f3e44]
          - cell [ref=f3e45]:
            - strong [ref=f3e46]: Extensão Clássica
          - cell "180.00" [ref=f3e47]
          - cell "90 min" [ref=f3e48]
          - cell "15 min" [ref=f3e49]
          - cell "Ativo" [ref=f3e50]
          - cell [ref=f3e51]:
            - button "Ações para Extensão Clássica" [ref=f3e53] [cursor=pointer]
        - row [ref=f3e58]:
          - cell "—" [ref=f3e59]
          - cell [ref=f3e60]:
            - strong [ref=f3e61]: Volume Brasileiro
          - cell "280.00" [ref=f3e62]
          - cell "150 min" [ref=f3e63]
          - cell "20 min" [ref=f3e64]
          - cell "Ativo" [ref=f3e65]
          - cell [ref=f3e66]:
            - button "Ações para Volume Brasileiro" [ref=f3e68] [cursor=pointer]
        - row [ref=f3e73]:
          - cell "—" [ref=f3e74]
          - cell [ref=f3e75]:
            - strong [ref=f3e76]: Volume Russo
          - cell "250.00" [ref=f3e77]
          - cell "120 min" [ref=f3e78]
          - cell "20 min" [ref=f3e79]
          - cell "Ativo" [ref=f3e80]
          - cell [ref=f3e81]:
            - button "Ações para Volume Russo" [ref=f3e83] [cursor=pointer]
        - row [ref=f3e88]:
          - cell "—" [ref=f3e89]
          - cell [ref=f3e90]:
            - strong [ref=f3e91]: teste
          - cell "0.01" [ref=f3e92]
          - cell "32 min" [ref=f3e93]
          - cell "15 min" [ref=f3e94]
          - cell "Inativo" [ref=f3e95]
          - cell [ref=f3e96]:
            - button "Ações para teste" [ref=f3e98] [cursor=pointer]
  - contentinfo [ref=f3e103]:
    - generic [ref=f3e104]:
      - generic [ref=f3e105]:
        - generic [ref=f3e106]: Studio Daniele Ferreira
        - paragraph [ref=f3e111]: Extensão de cílios e lash designer com excelência e cuidado.
      - heading "Contato" [level=3] [ref=f3e113]
      - generic [ref=f3e114]:
        - heading "Horário de Funcionamento" [level=3] [ref=f3e115]
        - generic [ref=f3e116]:
          - term [ref=f3e117]: Segunda a Sexta
          - definition [ref=f3e118]: 09:00 - 18:00
          - term [ref=f3e119]: Sábado
          - definition [ref=f3e120]: 09:00 - 13:00
          - term [ref=f3e121]: Domingo
          - definition [ref=f3e122]: Fechado
    - paragraph [ref=f3e124]: © 2026 Studio Daniele Ferreira. Todos os direitos reservados.
```