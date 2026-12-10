# Criar o Client ID do Google (sincronização)

Só o dono da conta Google pode fazer isto. Leva uns 10 minutos.

1. Abra https://console.cloud.google.com e crie um projeto (ex.: "UtiliT").
2. Em **APIs e serviços → Biblioteca**, procure **Google Drive API** e clique em **Ativar**.
3. Em **APIs e serviços → Tela de consentimento OAuth** (ou "Google Auth Platform"):
   - Tipo de usuário: **Externo**.
   - Nome do app: UtiliT; e-mail de suporte: o seu.
   - Escopos: adicione `.../auth/drive.appdata` (e `openid`, `email`).
   - Status de publicação: **Teste**. Em **Usuários de teste**, adicione os e-mails que vão usar (até 100).
4. Em **Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - Origens JavaScript autorizadas: `https://<seu-usuario>.github.io` e `http://localhost:8080`.
   - Não precisa de URI de redirecionamento.
5. Copie o **ID do cliente** (`....apps.googleusercontent.com`) e cole em `GOOGLE_CLIENT_ID`, no topo de `src/js/sync.js`. Ele não é segredo.

Para abrir o app a qualquer pessoa (fora da lista de teste), publique a tela de consentimento. O Google pode pedir uma verificação do app.

Teste local: `python -m http.server 8080` na raiz e abra http://localhost:8080.
