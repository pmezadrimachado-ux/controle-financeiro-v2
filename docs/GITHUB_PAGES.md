# Publicação no GitHub Pages

## Objetivo

Publicar o Controle Financeiro V2 como app estático HTTPS para instalação no iPhone como PWA.

## Passos

1. Crie uma conta no GitHub, se ainda não tiver.
2. Crie um novo repositório.
3. Nome sugerido:

```text
controle-financeiro-v2
```

4. Envie todos os arquivos do projeto para a branch `main`.
5. No GitHub, abra o repositório.
6. Vá em:

```text
Settings > Pages
```

7. Em `Build and deployment`, configure:

```text
Source: Deploy from a branch
Branch: main
Folder: /root
```

8. Clique em `Save`.
9. Aguarde a publicação.
10. O GitHub exibirá uma URL parecida com:

```text
https://seu-usuario.github.io/controle-financeiro-v2/
```

## Instalação no iPhone

1. Abra a URL no Safari.
2. Toque em Compartilhar.
3. Toque em Adicionar à Tela de Início.
4. Confirme o nome.
5. Abra pelo ícone criado.

Depois do primeiro carregamento, o Service Worker cacheia o App Shell e o app pode funcionar offline.
