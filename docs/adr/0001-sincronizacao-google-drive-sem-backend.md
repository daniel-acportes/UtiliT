# Sincronização pelo Google Drive do usuário, sem backend

O UtiliT continua 100% estático no GitHub Pages. A sincronização usa o Google Identity Services (token model, no navegador) com o escopo `drive.appdata` e grava um único `utilit-data.json` na `appDataFolder` do Drive do próprio usuário. Descartamos o Cloudflare (Workers + KV/D1) porque exigiria backend, segurança de sessão e guarda de dados de terceiros (LGPD). O Drive escala de graça, já que cada usuário usa a própria cota.

## Consequências

- O token de acesso (cerca de 1 h) fica na `sessionStorage` da aba, nunca no `localStorage`. Pedir um token novo abre um popup do Google, que o navegador só permite dentro de um clique. Por isso não há renovação silenciosa: numa aba nova ou com o token expirado, a sincronização pausa até um clique em "Reconectar". Esse é o custo de não ter backend; o fluxo com refresh token exigiria um servidor.
- Conflitos: na primeira sincronização de cada dispositivo, os dados são mesclados com `mergeImported` e o arquivo na nuvem vence. Depois disso, se só um lado mudou, ele vence. Se os dois mudaram, mescla de novo (em mesma URL vence o lado alterado por último), preferindo ressuscitar uma exclusão a perder um atalho.
- O Client ID do OAuth fica no código (não é segredo). Sem ele, a sincronização some da interface.
