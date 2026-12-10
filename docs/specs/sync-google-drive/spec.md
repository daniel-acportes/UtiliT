# Spec: sincronização opcional via Google Drive

## Problema
Os atalhos ficam presos no navegador de cada dispositivo. Hoje, levá-los para outro lugar exige exportar e importar o backup na mão.

## Solução
Login opcional "Entrar com Google". Com login, os dados locais são sincronizados com o arquivo na nuvem (`utilit-data.json` na `appDataFolder`) de forma automática. Sem login, nada muda. Ver ADR-0001.

## Histórias
1. Sem login, o app funciona exatamente como hoje, offline.
2. Pela torre do '+', item "Google Drive" (`cloud_sync`), entro com o Google e meus atalhos passam a ficar salvos no meu Drive.
3. No primeiro login de um dispositivo que já tem atalhos, nada se perde: mescla com o arquivo na nuvem (regra do Importar, §6).
4. Cada mudança sobe sozinha alguns segundos depois. Ao abrir a página ou voltar à aba, baixo o que mudou em outro dispositivo.
5. Tema e cor de destaque não sincronizam.
6. Edito em dois dispositivos sem conexão: ao reconectar, os dois lados são mesclados (nada se perde; em mesma URL vence a edição mais recente).
7. Posso sair da conta; os dados locais ficam.
8. Numa aba nova (ou depois de ~1 h), a sincronização pausa; um aviso aparece e eu reconecto com um clique no modal.

## Decisões de implementação
- `storage.js` (puro): `cloudPayload(data, updatedAt)`, `resolveSync(...)` e o estado de sincronização em `localStorage` (`utilit_sync`: `{ signedIn, email, lastRemoteAt, localAt, pending }`). O schema `utilit_data` não muda.
- `sync.js` (novo, I/O): carrega o script GIS sob demanda, gerencia o token e lê/grava o arquivo na nuvem pela Drive REST v3. Recebe `fetch` injetável para teste.
- `ui.js`: modal "Google Drive" (entrar / conta, última sincronização, Sincronizar agora, Sair).
- `main.js`: `commit()` marca pendente e agenda o envio (debounce de 3 s); sincroniza ao carregar e no `visibilitychange`.
- `GOOGLE_CLIENT_ID` vazio: o item da torre não aparece.

## Testes
`node --test` (embutido no Node, sem dependências). Lógica pura e cliente Drive com `fetch` falso. A UI é conferida à mão no navegador.

## Fora do escopo
Login sem Google, histórico de versões, compartilhar partições entre usuários.
