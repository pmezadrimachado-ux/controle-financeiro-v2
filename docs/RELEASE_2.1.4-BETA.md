# Controle Financeiro V2 — Release 2.1.4 Beta

## Correção principal

- Corrigido bug em que a URL mudava para `#/statistics`, mas a tela permanecia em `Ajustes`.

## Correção aplicada

- A bottom navigation agora usa `data-nav-route`.
- O clique atualiza diretamente:
  - `state.currentRoute`;
  - URL;
  - renderização da tela.
- O app não depende apenas de `hashchange`.
- `popstate` também sincroniza estado e URL.

## Mantido

- Correção do formulário rápido sem apagar valor digitado.
- Cadastro de categorias.
- Correção defensiva da aba Análises.
