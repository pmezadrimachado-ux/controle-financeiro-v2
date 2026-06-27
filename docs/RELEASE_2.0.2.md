# Controle Financeiro V2 — Release 2.0.2

## Correção

- Toasts de sucesso e informação desaparecem automaticamente após 2 segundos.
- Toasts de erro permanecem até o usuário fechar manualmente.
- Lógica centralizada em `showToast()`.
- Cache do Service Worker atualizado para `2.0.2`.

## Regra de UX

- `success`: auto-dismiss em 2 segundos.
- `info`: auto-dismiss em 2 segundos.
- `error`: sem auto-dismiss.
