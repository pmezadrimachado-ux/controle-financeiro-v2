# Sprint V2.1 — Revisão

## Entregas

- IndexedDB Adapter.
- Schema do banco.
- Seed inicial.
- Repositories:
  - contas
  - categorias
  - transações
  - recorrências
  - configurações
- Inicialização automática do banco.
- Snapshot inicial carregado no AppState.
- Dashboard lendo contas e categorias do IndexedDB.
- Tela de ajustes exibindo status do banco local.

## Critérios de aceite

- App abre em `http://localhost:8000`.
- IndexedDB cria o banco `controleFinanceiroDB`.
- Stores são criadas corretamente.
- Seed não duplica dados.
- Contas Itaú e VR aparecem no Dashboard.
- Categorias são carregadas.
- Imports foram validados.
