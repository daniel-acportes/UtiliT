# 03 — Torre, modal e sincronização automática
Status: open
Blocked by: 01, 02
Marcas: design

## Critérios de aceite
- Item "Google Drive" (`cloud_sync`) na torre, antes de Temas; oculto se `GOOGLE_CLIENT_ID` estiver vazio.
- Modal sem login: texto explicando + "Entrar com Google". Com login: e-mail, última sincronização, "Sincronizar agora", "Sair".
- Mudanças salvas sobem depois de 3 s; sincroniza ao carregar e ao voltar para a aba; dados da nuvem adotados são salvos, renderizados e passam pela migração de marcas.
- Erros viram toast, sem perder os dados locais. Sessão expirada: o modal mostra "Reconectar".
- Segue os tokens e o padrão de modal do design system (sem cor fixa).
## Arquivos
`src/js/ui.js`, `src/js/main.js`, talvez `style.css`.
## Testes
Suíte inteira + conferência manual no navegador.
