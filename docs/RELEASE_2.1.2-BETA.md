# Controle Financeiro V2 — Release 2.1.2 Beta

## Correção principal

- Corrigida a aba `Análises` quando a URL mudava para `#/statistics`, mas a tela não atualizava.

## Ajustes técnicos

- `renderStatisticsView()` agora tem fallback seguro.
- `statistics.service.js` agora trata arrays ausentes defensivamente.
- Router reforçado com `hashchange` e `popstate`.
- Cache do Service Worker atualizado.

## Mantido da 2.1.1 Beta

- Cadastro de categorias em `Ajustes`.
- Categorias de receita/despesa com nome e cor.
