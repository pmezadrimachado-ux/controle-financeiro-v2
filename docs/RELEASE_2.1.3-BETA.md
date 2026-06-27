# Controle Financeiro V2 — Release 2.1.3 Beta

## Correção principal

- Corrigido bug na aba `Lançar` em que selecionar categoria ou conta apagava o valor digitado.

## Causa

O formulário rápido chamava `render()` no evento `change`, redesenhando toda a tela e reiniciando os campos.

## Correção

- A seleção de categoria/conta agora atualiza apenas o estado local.
- A UI do chip selecionado é atualizada diretamente no DOM.
- O formulário só redesenha a tela depois de salvar a despesa.
- Cache do Service Worker atualizado para `2.1.3-beta`.
