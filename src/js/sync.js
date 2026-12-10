// Sincronização com o Google Drive do próprio usuário (pasta oculta appDataFolder).
// Só I/O: login (Google Identity Services) e leitura/gravação do arquivo na nuvem.
// A decisão do que sincronizar fica em storage.js (resolveSync). Ver docs/adr/0001.

// Client ID OAuth (público, não é segredo). Vazio = sincronização oculta na interface.
// Passo a passo para criar: docs/setup-google-client-id.md.
export const GOOGLE_CLIENT_ID = '306448987066-127nhi2oddncjvc6maugid3qjk72tqif.apps.googleusercontent.com';

const SCOPES = 'https://www.googleapis.com/auth/drive.appdata openid email';
const FILE_NAME = 'utilit-data.json';
const API = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';

// code: 'auth' (precisa entrar de novo) | 'loading' (script do Google carregando) | 'http' | 'network'.
function syncError(code, message) {
  return Object.assign(new Error(message), { code });
}

// ---------- Arquivo na nuvem (Drive REST v3) ----------

// fetch e getToken são injetados (testáveis sem navegador).
export function createDriveClient({ fetch, getToken }) {
  let fileId = null;

  async function call(url, init = {}) {
    const headers = { ...init.headers, Authorization: `Bearer ${await getToken()}` };
    let response;
    try {
      response = await fetch(url, { ...init, headers });
    } catch {
      throw syncError('network', 'Sem conexão com o Google Drive.');
    }
    if (response.status === 401) {
      clearToken(); // o próximo pedido busca um token novo
      throw syncError('auth', 'Sessão do Google expirada.');
    }
    if (!response.ok) throw syncError('http', `Google Drive respondeu ${response.status}.`);
    return response;
  }

  async function json(response) {
    try {
      return await response.json();
    } catch {
      throw syncError('http', 'Resposta inválida do Google Drive.');
    }
  }

  // Mais antigo primeiro: se dois dispositivos criarem o arquivo juntos, todos usam o mesmo.
  async function findId() {
    const query = new URLSearchParams({ spaces: 'appDataFolder', q: `name='${FILE_NAME}'`, fields: 'files(id)', orderBy: 'createdTime' });
    const { files = [] } = await json(await call(`${API}?${query}`));
    return files[0]?.id ?? null;
  }

  return {
    // { data, id } | null (sem arquivo). Conteúdo ilegível → data null (tratado como inexistente).
    async read() {
      fileId = await findId();
      if (!fileId) return null;
      const text = await (await call(`${API}/${fileId}?alt=media`)).text();
      try {
        return { data: JSON.parse(text), id: fileId };
      } catch {
        return { data: null, id: fileId };
      }
    },

    async write(payload) {
      fileId ??= await findId();
      const body = JSON.stringify(payload);
      if (fileId) {
        await call(`${UPLOAD}/${fileId}?uploadType=media`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
        return;
      }
      const boundary = `utilit${Date.now()}`;
      const metadata = JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] });
      const multipart =
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
        `--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
      const created = await call(`${UPLOAD}?uploadType=multipart`, {
        method: 'POST',
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body: multipart,
      });
      fileId = (await json(created)).id ?? null;
    },
  };
}

// ---------- Login (Google Identity Services, token model) ----------

// O popup do Google só abre dentro de um clique, então não há renovação silenciosa:
// o token (~1 h) fica na sessionStorage da aba (sobrevive a recarregar, não a fechar).
// Sem token válido, a sincronização pausa até um clique em "Reconectar".
const TOKEN_KEY = 'utilit_sync_token';
let gis = null;
let gisPromise = null;

function readToken() {
  try {
    const token = JSON.parse(sessionStorage.getItem(TOKEN_KEY) ?? 'null');
    return token && Date.now() < token.expiresAt ? token.value : null;
  } catch {
    return null;
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // sessionStorage indisponível: nada a limpar
  }
}

export const hasToken = () => readToken() !== null;
export const isGisReady = () => gis !== null;

// Carrega o script do Google sob demanda. Chame antes do clique de login (ao abrir o modal).
export function loadGis() {
  gisPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => resolve((gis = window.google));
    script.onerror = () => {
      gisPromise = null;
      reject(syncError('network', 'Não foi possível carregar o login do Google.'));
    };
    document.head.append(script);
  });
  return gisPromise;
}

// Abre o popup: chame direto do clique, com o script já carregado (isGisReady).
// prompt: 'select_account' (entrar) | '' (reconectar).
function requestToken(prompt, hint) {
  if (!gis) return Promise.reject(syncError('loading', 'O login do Google ainda está carregando. Tente de novo em instantes.'));
  return new Promise((resolve, reject) => {
    gis.accounts.oauth2
      .initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPES,
        prompt,
        login_hint: hint || undefined,
        callback: (response) => {
          if (response.error) return reject(syncError('auth', response.error));
          const token = { value: response.access_token, expiresAt: Date.now() + (Number(response.expires_in) - 60) * 1000 };
          try {
            sessionStorage.setItem(TOKEN_KEY, JSON.stringify(token));
          } catch {
            // sem sessionStorage: vale só para esta troca
          }
          resolve(token.value);
        },
        error_callback: (err) => reject(syncError('auth', err?.type ?? 'Login cancelado.')),
      })
      .requestAccessToken();
  });
}

// Token válido; sem ele, interactive (dentro de um clique) abre o popup, senão erro 'auth'.
export function ensureToken({ interactive = false, hint = '' } = {}) {
  const value = readToken();
  if (value) return Promise.resolve(value);
  if (!interactive) return Promise.reject(syncError('auth', 'Reconecte para sincronizar.'));
  return requestToken('', hint);
}

// Entrar: escolhe a conta e devolve o e-mail ('' se não der para ler).
export async function signIn() {
  const value = await requestToken('select_account');
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${value}` } });
    return response.ok ? String((await response.json()).email ?? '') : '';
  } catch {
    return '';
  }
}

export function signOut() {
  const value = readToken();
  if (value && gis) gis.accounts.oauth2.revoke(value, () => {});
  clearToken();
}

export const drive = createDriveClient({ fetch: (...args) => fetch(...args), getToken: () => ensureToken() });
