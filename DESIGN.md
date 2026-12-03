# DESIGN.md — Identidade visual e de interação (herdada do UtiliT)

Este arquivo define a **marca** dos meus projetos. Vale para qualquer stack (web, desktop, terminal, mobile) e qualquer propósito. Ele descreve *como o app parece e se comporta*, nunca *o que o app faz*. Regras de produto (dados, rotas, backup etc.) vêm do projeto, não daqui.

Como ler: §1 é a alma (decide os casos não previstos). §2 são princípios obrigatórios. §3 são os tokens (valores exatos). §4 ensina a traduzir para outra tecnologia. §5 é o checklist de entrega.

---

## 1. Alma

Escuro por padrão, tátil e luminoso. Elementos parecem **peças físicas** (tiles com cantos muito arredondados) que **levantam e brilham** quando o cursor chega perto. O app fica quieto até ser tocado: a informação secundária aparece no hover, não antes. Tudo se move com **elasticidade contida** (sobe rápido, assenta com um leve "pulo") e nada some de repente. Uma **única cor de destaque** substitui o neutro e tinge brilhos, bordas e botões ativos; o resto fica sóbrio.

Adjetivos: tátil · quieto · luminoso · elástico · sóbrio.

Quando houver dúvida num caso não coberto, pergunte-se: *isso parece uma peça física que reage ao toque, com brilho na cor de destaque e movimento com mola?* Se não, ajuste.

## 2. Princípios (obrigatórios, independentes de stack)

1. **Tokens, nunca cor fixa.** Toda cor vem de um token do tema. Exceção: sombras pretas translúcidas (`rgba(0,0,0,α)`) e o vermelho de perigo.
2. **Dois modos por inversão.** Escuro é o padrão. Claro **inverte a paleta** (fundo claro, tiles escuros), não é um "escuro clareado". Sem escolha salva, segue o sistema. A troca de tema anima (~0.4s) e é aplicada antes da primeira pintura (sem flash).
3. **Uma cor de destaque (`accent`).** Substitui o branco (escuro) / grafite (claro) em: borda de destaque, brilhos, tiles, faces de botão ativo, botão principal. Textos e tons secundários derivam dela por mistura (`color-mix`). Fundo, superfícies de modal e o vermelho de perigo **não** mudam. Cor de destaque ilegível no modo atual (contraste < 3:1 com o fundo): troque de modo com aviso, ou clareie/escureça a cor mantendo o matiz.
4. **Silhueta única.** O elemento clicável principal é um tile quadrado de cantos ~25% (150px → raio 37px) com **face interna** (130px, raio 32px, gradiente 135° do tile). Botões flutuantes usam a mesma proporção e, no hover, **viram círculo** (border-radius 50%).
5. **Hover = levantar + brilhar.** `translateY(-6px)` (itens pequenos: -1 a -3px), borda na cor de destaque, `box-shadow` com glow na cor de destaque. Pressionar = `translateY(-2px) scale(.97)` curto (0.18s). Ícone interno cresce `scale(1.08)`.
6. **Revelação progressiva.** Rótulos secundários começam em `opacity:0` + `translateY(-6px)` e aparecem no hover/foco.
7. **Superfícies de vidro.** Header, menus, modais e botões flutuantes usam fundo translúcido do token de superfície + `backdrop-filter: blur(10–22px)` + borda `1px` em `rgba(ink, .16–.2)` + realce interno superior `inset 0 1px 0 rgba(ink,.08)`.
8. **Movimento com mola, entrada e saída.** Easing: `ease-out` para entradas e layout, `spring` para transformações de brinquedo (hover, rotação, escala), `ease-in-out` para saídas. **Tudo que entra anima a saída** (modais, menus, toasts, itens): a saída é mais curta (~0.25s) que a entrada (~0.5s). Menus/listas entram em **cascata** (delay `i × 45ms`). Mudanças de layout depois de renderizar usam FLIP (medir antes/depois e animar a diferença). Respeite `prefers-reduced-motion`: desligue animações e transições decorativas.
9. **Menu de ações em "gota".** O menu contextual desgruda do elemento de origem como uma gota (mesma substância, borda e brilho; filtro goo) e volta para ele ao fechar. Se a stack não permitir goo, use um menu que nasce do elemento (origem de transformação no próprio elemento), com a mesma cascata.
10. **Modais.** Overlay escurecido com blur, modal centralizado (largura ~440px, raio 28px), cabeçalho com **ícone em caixa de glow + título + botão fechar (gira 90° no hover)**. Erro de validação aparece **acima dos botões** e o modal **balança**. Esc, ×, clique fora e Cancelar fecham; ações destrutivas ficam em **tom vermelho** (ícone, borda, botão).
11. **Toasts.** Um por vez, na base da tela; com modal aberto aparecem no topo. Entram e saem animados. Erro usa o vermelho de perigo.
12. **Destrutivo nunca é direto.** Excluir sempre pede confirmação em tom de perigo. Seleção em massa: Ctrl+clique alterna, selo ✓ no canto, clicar fora ou Esc limpa.
13. **Navegação em trilha.** Barra de navegação em pílula (999px), com a seção atual marcada em "face" cheia. Se estoura: fade nas pontas + setas com contador, rolagem horizontal suave.
14. **Arrastar e soltar.** Arraste inicia ao mover > 10px; Esc cancela; auto-scroll nas bordas; alvos de soltura ganham contorno tracejado. Long-press (500ms) e botão direito abrem o menu de ações.
15. **Estados vazios são convite, não erro.** Texto curto e discreto apontando a ação ("... use o botão + para criar a primeira"). Itens vazios ficam minimizados e translúcidos.
16. **Foco visível sempre:** `outline: 2px solid rgba(ink,.7); outline-offset: 3px`. Barras de rolagem nativas ocultas (use rolagem própria discreta que aparece com fade).
17. **Idioma da interface:** português do Brasil, frases curtas e diretas.

### Tipografia e ícones
- Texto de interface: **Rajdhani** (300–700; títulos 600, corpo/rótulos 500, `letter-spacing: .02em`). Oswald (200) só como reserva decorativa.
- Título de seção: pílula com borda 2px na cor de destaque, texto vazado (cor do fundo + `-webkit-text-stroke: 1px accent`) e `text-shadow` de glow, 40px.
- Ícones de interface: **Material Symbols Outlined** (peso 400, FILL 0), 22–34px. Nada de emoji ou outro conjunto na UI.

## 3. Tokens

Mantenha **estes nomes e valores** em qualquer projeto (em CSS, ou como constantes/dict em outra linguagem).

```css
:root {
  /* superfície e texto (escuro) */
  --background-dark-color: #202020;
  --primary-dark-color: #333333;
  --primary-dark-opacity-color: #333333C4;   /* vidro */
  --primary-color: #FFF;                      /* destaque / bordas ativas */
  --text-color: #FFF;
  --secondary-color: #D6D6D6;
  --terciary-color: #A7A7A7;
  --placeholder-color: #8a8a8a;
  --oposite-text-color: #000;

  /* traço, brilho, tile */
  --ink-rgb: 255, 255, 255;                   /* bordas e véus */
  --glow-rgb: 214, 214, 214;                  /* brilhos */
  --border-soft: rgba(var(--ink-rgb), .12);
  --border-medium: rgba(var(--ink-rgb), .28);
  --glow-soft: 0 0 18px 1px rgba(var(--glow-rgb), .35);
  --glow-strong: 0 0 26px 4px rgba(var(--glow-rgb), .5);
  --tile-color: #e7e6e6;
  --tile-gradient: linear-gradient(135deg, #f2f2f2 0%, var(--tile-color) 63%, #d0cece 100%);
  --face-color: #f2f2f2;                      /* face de botão ativo */
  --on-face-color: #1c1c1c;
  --shadow-color: #0c0c0c;
  --hover-strong-color: #3c3c3c;
  --overlay-color: rgba(10, 10, 10, .45);
  --option-bg-color: #2a2a2a;

  /* perigo */
  --danger-color: #e5484d;
  --danger-soft-color: #ff8a8d;
  --error-text-color: #ff9c9f;

  /* tons duotone dos ícones sobre tile */
  --duo-ink: var(--background-dark-color);
  --duo-paper: var(--tile-color);
  --duo-mid: color-mix(in srgb, var(--duo-ink) 55%, var(--duo-paper));

  /* movimento */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  --header-height: 75px;
  color-scheme: dark;
}

/* claro = inversão total */
:root[data-theme="light"] {
  --primary-color: #1A1A1A;  --secondary-color: #3A3A3A;  --terciary-color: #5E5E5E;
  --primary-dark-color: #F7F7F7;  --primary-dark-opacity-color: #F7F7F7C4;
  --background-dark-color: #ECECEC;
  --text-color: #141414;  --oposite-text-color: #FFF;
  --danger-soft-color: #c9363b;
  --ink-rgb: 0, 0, 0;  --glow-rgb: 70, 70, 70;
  --tile-color: #2e2e2e;
  --tile-gradient: linear-gradient(135deg, #3a3a3a 0%, var(--tile-color) 63%, #222222 100%);
  --face-color: #1f1f1f;  --on-face-color: #f2f2f2;
  --shadow-color: rgba(0,0,0,.28);  --hover-strong-color: #e2e2e2;
  --overlay-color: rgba(60,60,60,.25);
  --placeholder-color: #7a7a7a;  --option-bg-color: #f4f4f4;
  --error-text-color: #b3262b;
  color-scheme: light;
}

/* cor de destaque escolhida: o app define --accent, --accent-rgb e --accent-on (cor legível sobre o accent) */
:root[data-accent] {
  --primary-color: var(--accent);
  --text-color: color-mix(in srgb, var(--accent) 80%, var(--accent-default));
  --secondary-color: color-mix(in srgb, var(--accent) 70%, var(--accent-default));
  --ink-rgb: var(--accent-rgb);  --glow-rgb: var(--accent-rgb);
  --tile-color: var(--accent);
  --tile-gradient: linear-gradient(135deg,
      color-mix(in srgb, var(--accent) 86%, #FFF) 0%, var(--tile-color) 63%,
      color-mix(in srgb, var(--accent) 84%, #000) 100%);
  --face-color: var(--accent);  --on-face-color: var(--accent-on);
}
```

Receitas prontas (copie a lógica, ajuste os seletores):

```css
/* tile clicável */
.tile { width:150px; height:150px; border-radius:37px; border:2px solid transparent;
  background:var(--primary-dark-opacity-color); box-shadow:0 5px 5px -1px var(--shadow-color);
  transition: transform .5s var(--ease-spring), box-shadow .45s var(--ease-out), border-color .35s ease; }
.tile:hover { border-color:var(--primary-color); transform:translateY(-6px);
  box-shadow:0 12px 26px -8px rgba(0,0,0,.7), 0 0 22px 1px rgba(var(--glow-rgb),.55); }
.tile:active { transform:translateY(-2px) scale(.97); transition-duration:.18s; }

/* superfície de vidro (menu / modal) */
.glass { background:var(--primary-dark-opacity-color); backdrop-filter:blur(20px) saturate(1.2);
  border:1px solid rgba(var(--ink-rgb),.16); border-radius:26px;
  box-shadow:0 24px 60px -18px rgba(0,0,0,.85), inset 0 1px 0 rgba(var(--ink-rgb),.07); }

/* entrada/saída de menu */
@keyframes menu-in  { from{opacity:0; transform:translateY(14px) scale(.92)} to{opacity:1; transform:none} }
@keyframes menu-out { to{opacity:0; transform:translateY(10px) scale(.95)} }
/* itens: animation: item-in .5s var(--ease-spring) both; animation-delay: calc(var(--i)*45ms + 60ms) */

@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation:none !important; transition:none !important; } }
```

Medidas de referência: raios 17 (botão flutuante) · 26–28 (menu/modal) · 37 (tile) · 999 (pílulas). Modal 440px. Header 75px com blur 15px. Toast, glow e sombras seguem os mesmos tokens.

## 4. Traduzindo para outra tecnologia

A intenção vence a técnica. Se um efeito não existe na stack, use o **fallback** (nunca descarte o princípio).

| Princípio | Web | Desktop/terminal (Qt, Tk, Textual, Rich…) |
|---|---|---|
| Tokens | variáveis `:root` | módulo `theme` com as mesmas chaves; nunca literal de cor nos widgets |
| Dois modos + accent | `data-theme`, `data-accent` | dicionários `DARK`/`LIGHT` + função que mistura com o accent |
| Vidro (blur) | `backdrop-filter` | sem blur: fundo translúcido ou sólido do token + borda 1px em `ink` |
| Glow | `box-shadow` | sombra/efeito de brilho do toolkit; em terminal, borda na cor de destaque em negrito |
| Mola / FLIP | `cubic-bezier` + Web Animations | animação de propriedade da lib com easing de overshoot; sem animação disponível: transição curta (≤ 250ms) |
| Hover levantar | `transform` | deslocar widget 2–6px e trocar borda para o accent; em terminal, inverter/realçar a linha |
| Gota | filtro SVG goo | menu que nasce do elemento com a mesma cascata |
| Fontes/ícones | Google Fonts | empacotar Rajdhani e Material Symbols; sem fonte disponível: sans-serif condensada + glifos simples |
| Reduced motion | media query | opção/variável de ambiente que desliga animações |

Música/mídia: o conteúdo (capas, player) usa os mesmos tiles, hover, vidro e accent; a barra de progresso e o botão play seguem a regra de "face" e glow na cor de destaque.

## 5. Checklist de entrega

Antes de dizer que a interface está pronta, confira e corrija:

- [ ] Há alguma cor fixa fora dos tokens (exceto sombras pretas e perigo)?
- [ ] Os dois modos funcionam e o claro é inversão da paleta?
- [ ] A cor de destaque tinge borda, glow, tile e botão ativo, e mantém contraste ≥ 3:1?
- [ ] Elementos clicáveis levantam, brilham e respondem ao clique (active)?
- [ ] Informação secundária só aparece no hover/foco?
- [ ] Todo elemento que entra também anima a saída? Menus entram em cascata?
- [ ] Modal: ícone + título + ×, erro acima dos botões com balanço, Esc/clique fora fecham?
- [ ] Ação destrutiva pede confirmação em vermelho?
- [ ] `prefers-reduced-motion` e foco visível respeitados?
- [ ] Textos em português do Brasil, ícones só Material Symbols, fonte Rajdhani?
- [ ] Estados vazios convidam à ação?

## 6. Referências visuais

Prints reais do UtiliT (1440×900, dados fictícios) em `design-ref/`. **Abra as imagens** antes de desenhar qualquer tela: elas mostram a proporção, o brilho e a densidade que o texto não captura. Em caso de conflito entre uma imagem e uma regra escrita, vale a imagem.

| Arquivo | O que observar |
|---|---|
| `design-ref/01-escuro-geral.png` | Composição geral: header em vidro com trilha de navegação em pílula, título de seção vazado em pílula, tiles com face clara e moldura escura, botão flutuante no canto, muito espaço vazio |
| `design-ref/02-hover-tile.png` | Hover: tile sobe, borda e glow claros, rótulo aparece abaixo |
| `design-ref/03-botao-mais-torre.png` | Botão principal virando círculo com ×; torre de ações com ícones em caixas arredondadas e separadores |
| `design-ref/04-modal-temas.png` | Modal: ícone em caixa + título + ×, controle segmentado, grade de cores, fundo com blur |
| `design-ref/05-modal-erro-validacao.png` | Erro de validação dentro do modal, acima dos botões |
| `design-ref/06-gota-engrenagem.png` | Engrenagem "em gota" desgrudando do tile, com a mesma borda e brilho |
| `design-ref/07-gota-acoes.png` | Ações empilhadas a partir da engrenagem; destrutiva em vermelho |
| `design-ref/08-modal-atalho.png` | Formulário completo em modal |
| `design-ref/09-selecao-multipla-lixeira.png` | Selo ✓ nos itens selecionados e lixeira flutuante em tom de perigo, no canto superior direito |
| `design-ref/10-toast.png` | Toast na base da tela |
| `design-ref/11-claro-geral.png` | Modo claro como inversão: fundo claro, tiles escuros |
| `design-ref/12-escuro-destaque-azul.png` | Cor de destaque no escuro: tiles, bordas, glow, títulos e botão '+' tingidos |
| `design-ref/13-claro-destaque-laranja.png` | Cor de destaque no claro, com ícone claro sobre tile colorido |

Observação: nos prints 12 e 13, o ícone sobre o tile colorido usa a cor legível sobre o destaque (`--accent-on`), nunca a cor do accent.
