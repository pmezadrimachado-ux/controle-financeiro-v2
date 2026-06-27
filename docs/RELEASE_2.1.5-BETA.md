# Controle Financeiro V2 — Release 2.1.5 Beta

## Problema identificado

A aba `Análises` mudava a URL para `#/statistics`, mas a tela não mudava porque `renderStatisticsView()` chamava `renderEvolutionChart(...)`, e essa função estava ausente em `src/ui/views.js`.

Isso gerava um erro JavaScript durante a renderização. Como o erro ocorria antes de atualizar o DOM, a tela anterior continuava visível.

## Correção

- Restaurada a função `renderEvolutionChart()`.
- Adicionada proteção `renderCurrentViewSafely()` para evitar tela congelada caso uma view quebre no futuro.
- Atualizado o texto de versão em Ajustes.
- Atualizado cache do Service Worker para `2.1.5-beta`.

## Mantido

- Lançamento rápido sem apagar o valor.
- Cadastro de categorias.
- Navegação inferior robusta.
