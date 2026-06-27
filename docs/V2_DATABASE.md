# V2_DATABASE.md

## Banco

```text
controleFinanceiroDB
```

## Versão

```text
1
```

## Object stores

- accounts
- categories
- transactions
- recurrences
- settings
- metadata

## Stores e índices

### accounts

KeyPath:

```text
id
```

Índices:

- by_isActive
- by_type

### categories

KeyPath:

```text
id
```

Índices:

- by_type
- by_isActive

### transactions

KeyPath:

```text
id
```

Índices:

- by_monthKey
- by_accountId
- by_categoryId
- by_type
- by_status
- by_date

### recurrences

KeyPath:

```text
id
```

Índices:

- by_isActive
- by_accountId
- by_categoryId

### settings

KeyPath:

```text
id
```

### metadata

KeyPath:

```text
id
```

## Seed inicial

Contas:

- Itaú
- Vale-Refeição

Categorias:

- Alimentação
- Mercado
- Transporte
- Assinaturas
- Lazer
- Moradia
- Saúde
- Outros
- Salário
- Freelance
- Reembolso
- Benefícios
- Outros
