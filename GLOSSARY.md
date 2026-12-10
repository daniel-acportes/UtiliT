# Glossário — UtiliT

- **Partição**: grupo nomeado de atalhos (`topics[]`). Evite: "tópico", "categoria".
- **Atalho**: link salvo com nome e ícone (`sites[]`). Evite: "site", "favorito".
- **Órfão**: atalho sem partição (`orphans[]`).
- **Backup**: o JSON do estado exportado/importado em arquivo.
- **Dados locais**: o estado em `localStorage` (`utilit_data`); continuam sendo a fonte usada pela página.
- **Arquivo na nuvem**: `utilit-data.json` na pasta oculta `appDataFolder` do Google Drive do próprio usuário.
- **Sincronização**: troca entre dados locais e arquivo na nuvem. Leva só partições e órfãos; tema e cor de destaque ficam por dispositivo.
- **Primeira sincronização**: a primeira de um dispositivo após o login; mescla os dados locais com o arquivo na nuvem (o arquivo na nuvem vence nos conflitos de mesma URL).
- **Pendente**: há mudança local ainda não enviada ao arquivo na nuvem.
