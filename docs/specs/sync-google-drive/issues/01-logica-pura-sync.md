# 01 — Lógica pura da sincronização (storage.js)
Status: done
Blocked by: —

## Critérios de aceite
- `cloudPayload(data, at)` devolve `{ version, topics, orphans, updatedAt: at }`, sem `settings`.
- `resolveSync({ local, remote, state })` devolve `{ data, push, at }`:
  - sem arquivo na nuvem → envia os dados locais;
  - primeira sincronização (`lastRemoteAt` nulo) com arquivo na nuvem → `mergeImported(local, remote)`, envia, mantém os `settings` locais;
  - nuvem inalterada e pendente → envia os dados locais;
  - nuvem alterada e nada pendente → adota a nuvem (com os `settings` locais), sem enviar;
  - os dois alterados → vence o `updatedAt` maior;
  - nada mudou → não faz nada.
- `loadSyncState` / `saveSyncState` com `try/catch`; um valor corrompido vira o estado vazio.
## Arquivos
`src/js/storage.js`, `tests/sync-logic.test.js`, `package.json` (só `type: module` + script de teste). Não toca na UI.
## Testes
`node --test tests/sync-logic.test.js`
