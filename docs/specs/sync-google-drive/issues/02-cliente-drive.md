# 02 — Cliente Google Drive (sync.js)
Status: done
Blocked by: —

## Critérios de aceite
- `createDriveClient({ fetch, getToken })`: `read()` → `{ data, id }` ou `null` (sem arquivo); `write(payload)` cria na `appDataFolder` ou atualiza o arquivo existente.
- 401 → um erro com `code: 'auth'`; outros erros HTTP → `code: 'http'`; falha de rede → `code: 'network'`.
- Conteúdo inválido no arquivo na nuvem → tratado como inexistente, nunca quebra (`try/catch` no parse).
- Auth: carrega o script GIS sob demanda; `signIn()` (dentro de um clique), `tryRenew()` (sem interação, com timeout), `signOut()` (revoga o token). O token fica só na memória.
## Arquivos
`src/js/sync.js`, `tests/drive-client.test.js`.
## Testes
`node --test tests/drive-client.test.js`
