# Sincronização pelo Google Drive do usuário, sem backend

O UtiliT continua 100% estático no GitHub Pages. A sincronização usa o Google Identity Services (token model, no navegador) com o escopo `drive.appdata` e grava um único `utilit-data.json` na `appDataFolder` do Drive do próprio usuário. Descartamos o Cloudflare (Workers + KV/D1) porque exigiria backend, segurança de sessão e guarda de dados de terceiros (LGPD). O Drive escala de graça, já que cada usuário usa a própria cota.

## Consequências

- O token de acesso vive só na memória (cerca de 1 h) e nunca vai para o `localStorage`. Pedir um token novo abre um popup do Google, que o navegador só permite dentro de um clique. Ao abrir a página ou quando o token expira, o app tenta renovar sem interação. Se não conseguir, a sincronização fica pausada até a pessoa clicar em "Sincronizar agora".
- Conflitos: na primeira sincronização de cada dispositivo, os dados são mesclados com `mergeImported` e o arquivo na nuvem vence. Depois disso, vence a gravação mais recente (`updatedAt`).
- O Client ID do OAuth fica no código (não é segredo). Sem ele, a sincronização some da interface.
