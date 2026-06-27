# V2_ARCHITECTURE.md

## Arquitetura

```text
UI
↓
Services
↓
Domain
↓
Repositories
↓
IndexedDB Adapter
↓
Browser APIs
```

## Regras

- UI não acessa IndexedDB diretamente.
- IndexedDB só é acessado pelo adapter.
- Repositories abstraem persistência.
- Services orquestram casos de uso.
- Domain contém regras puras.
- Utils não acessam estado global.
