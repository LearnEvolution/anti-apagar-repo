<div align="center">

# 🗑️ Anti-Apagar para WhatsApp

**Um bot que guarda as mensagens apagadas da sua própria conta, avisa por voz e mostra tudo em um painel web moderno. 100% local, direto do celular.**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Baileys](https://img.shields.io/badge/Baileys-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)
![Termux](https://img.shields.io/badge/Termux-000000?style=for-the-badge&logo=termux&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue?style=for-the-badge)

[Como funciona](#-como-funciona) •
[Instalação](#-instalação-rápida) •
[Painel](#-o-painel) •
[Segurança](#-segurança-e-privacidade) •
[Problemas comuns](#-problemas-comuns) •
[Créditos](#-créditos)

</div>

---

> [!WARNING]
> **Projeto educacional. Uso responsável.** Use apenas na **sua própria conta**. Se for instalar no aparelho de outra pessoa, converse e combine antes. Conteúdo de conversas é dado pessoal: respeite a privacidade de quem fala com você e a **LGPD**.

## 📖 Sobre

Você recebe uma mensagem, a pessoa apaga "para todos" e o conteúdo some antes de você ler. O **Anti-Apagar** resolve isso para as mensagens que chegam na sua conta.

Pense nele como um **porteiro com um caderno**: anota tudo que chega e, se alguém "rasgar" a mensagem, abre o caderno e mostra o que estava escrito.

| | |
|---|---|
| 🧠 **Entender** | Cada comando e trecho de código explicado, com analogias do dia a dia |
| 🛠️ **Reproduzir** | Passo a passo em ordem, com blocos prontos para copiar e colar no celular |
| 🔒 **Publicar** | Como colocar no GitHub sem vazar chave, e-mail nem conversas |

📘 Este repositório acompanha o **guia didático em PDF** (13 capítulos, 30+ comandos explicados).

## ✨ Funcionalidades

- 📒 Guarda texto, foto, vídeo, áudio, figurinha e documento por **24 horas**
- 🔔 Avisa na conversa "Você" com **nome, número, grupo, hora de envio e de exclusão**
- 🔊 **Fala em voz alta** "João mandou uma mensagem" e "João excluiu uma mensagem"
- 📚 Mantém um **histórico permanente** das mensagens apagadas
- 🖥️ **Painel web** com busca, filtros, linha do tempo, fotos de perfil, tema claro/escuro e exportação CSV
- 🧪 **Modo demonstração** com dados fictícios, para mostrar o projeto sem expor ninguém
- 🏠 Roda **100% no seu celular**, sem nuvem

## 🔄 Como funciona

```mermaid
flowchart LR
    A["📱 Amigo envia<br/>e apaga a mensagem"] --> B["💬 WhatsApp"]
    B --> C["🤖 Bot<br/>index.mjs<br/>Node + Baileys"]
    C -->|guarda| D["📒 Caderno 24 h<br/>mensagens.json + midias/"]
    C -->|fala| E["🔊 Voz<br/>Termux:API"]
    C -->|avisa| F["🔔 Conversa 'Você'<br/>nome, hora, texto"]
    C -->|registra| G["📚 Histórico<br/>apagadas.json"]
    G --> H["🖥️ Painel<br/>server.mjs<br/>localhost:3000"]
```

1. O bot conecta ao WhatsApp como **aparelho vinculado**, igual ao WhatsApp Web.
2. Cada mensagem recebida vai para um **caderno local** (mídias são baixadas na hora).
3. Quando alguém apaga para todos, o WhatsApp envia um evento `REVOKE` e o bot procura a cópia no caderno.
4. O bot **fala o nome**, **reenvia o conteúdo** na sua conversa com você mesmo e **grava no histórico**, que o painel exibe.

## 🚀 Instalação rápida

**Requisitos:** celular Android, conta de WhatsApp e internet. Tempo estimado: 40 a 60 minutos.

### 1. Preparar o celular

1. Instale o **[F-Droid](https://f-droid.org)** e, por ele, o **Termux** e o **Termux:API** (os dois precisam vir da mesma fonte).
2. Abra o Termux:API uma vez e em *Configurações → Aplicativos → Termux:API → Bateria* escolha **Sem restrições**.
3. No Termux:

```bash
pkg update -y && pkg upgrade -y
pkg install nodejs git termux-api -y
termux-toast "teste"        # deve aparecer uma mensagem na tela
termux-wake-lock            # evita o Android "adormecer" o Termux
```

### 2. Baixar e instalar

```bash
git clone https://github.com/LearnEvolution/anti-apagar-repo.git
cd anti-apagar-repo
npm install @whiskeysockets/baileys pino qrcode-terminal
```

### 3. Parear com o WhatsApp

Use seu número com `55` + DDD, só dígitos:

```bash
PHONE=5500000000000 node index.mjs
```

O terminal mostra `CÓDIGO DE PAREAMENTO: XXXX-XXXX`. No WhatsApp:

**Aparelhos conectados → Conectar um aparelho → Conectar com número de telefone** e digite o código. Quando aparecer **✅ Conectado!**, está pronto.

> [!TIP]
> Depois de parear, a pasta `auth/` guarda a sessão. Nas próximas vezes basta `node index.mjs`.

### 4. Deixar rodando em segundo plano

```bash
nohup node index.mjs > bot.log 2>&1 &
pgrep -fc index.mjs         # deve mostrar 1 (um bot só)
tail -n 5 bot.log           # confere se conectou
```

## 🖥️ O painel

```bash
node server.mjs
```

Abra **http://localhost:3000** no navegador do celular.

| Recurso | Descrição |
|---|---|
| 📊 Estatísticas | Total, hoje, pessoas e quem mais apaga |
| 🔎 Filtros | Busca, pessoa, período, conversa/grupo e tipo |
| 🗓️ Linha do tempo | Hoje, Ontem e datas, com "apagou após 12 s" |
| 🖼️ Mídias | Foto de perfil, ampliação, player de vídeo e áudio |
| 🌗 Tema | Claro e escuro |
| 📤 Exportar | CSV do que está filtrado, e remoção por item |

> [!NOTE]
> O visual usa Tailwind via CDN, então o painel precisa de internet para carregar o estilo.

### 🧪 Modo demonstração (dados fictícios)

Para prints, vídeos e portfólio, use **somente a demo**:

```bash
node demo.mjs
cd demo
PORTA=3001 node ../server.mjs      # abra http://localhost:3001
```

<!-- Dica: adicione um print da demo em docs/demo.png e descomente a linha abaixo
<p align="center"><img src="docs/demo.png" alt="Painel de demonstração" width="320"></p>
-->

## 📁 Estrutura do projeto

```text
anti-apagar/
├── index.mjs        🤖 O bot: conecta, guarda, avisa e fala
├── server.mjs       🖥️ O painel web (porta 3000)
├── demo.mjs         🧪 Gera dados falsos para demonstração
├── package.json     📦 Ficha do projeto e bibliotecas
├── LICENSE · README.md
└── .gitignore       🛡️ Lista do que o Git jamais envia
```

Gerados localmente e **nunca enviados ao Git**: `auth/` (a chave da sua conta), `mensagens.json`, `midias/`, `apagadas.json`, `apagadas/`, `fotos/` e `*.log`.

> [!CAUTION]
> A pasta `auth/` é a **senha mestra** da sua conta de WhatsApp: quem a copiar controla a conta. Nunca envie ao GitHub, nunca compartilhe, nunca copie entre aparelhos.

## 🔒 Segurança e privacidade

| Risco | Proteção |
|---|---|
| Roubo da sessão | `auth/` fora do Git; dá para desconectar em *Aparelhos conectados* |
| Vazamento de conversas | Dados só locais; painel só em `localhost`; prints só da demo |
| Ataques ao painel | Escuta apenas `127.0.0.1`, checagem de host (anti DNS rebinding), cabeçalho secreto para remover, caminhos validados, `textContent` em vez de `innerHTML` |
| Injeção de comandos pela voz | `execFile` com lista de argumentos: o nome de alguém nunca vira comando |
| E-mail exposto no GitHub | Endereço `noreply` + bloqueio de push que expõe e-mail |
| Acúmulo de dados | Caderno com validade de 24 h; histórico removível item a item |
| Segredos no código | Número do WhatsApp entra por variável de ambiente (`PHONE`) |

### Limites técnicos e decisões éticas

- **Biblioteca não oficial.** O Baileys imita o WhatsApp Web: o WhatsApp pode restringir ou banir números que o usam, e atualizações podem quebrar o bot.
- **Só captura o que chega com o bot ligado.**
- **Visualização única e confirmação de leitura:** decidimos **não** capturar mídia de visualização única nem inferir leitura quando a pessoa desativou o "azul". É uma escolha de privacidade dela.
- O histórico permanente cresce com o tempo: apague o que não precisa mais.

## 🛠️ Problemas comuns

<details>
<summary><b>"✅ Conectado!" repetindo sem parar</b></summary>

Há dois bots com a mesma conta se derrubando. Rode `pkill -f index.mjs`, confira que `pgrep -fc index.mjs` dá `0` e ligue **um só**.
</details>

<details>
<summary><b>Voz ou <code>termux-toast</code> travam</b></summary>

Falta o app Termux:API, ele veio de outra fonte ou está com a bateria restrita. Instale pelo F-Droid, abra uma vez e libere a bateria. Se o toast aparece mas a voz é muda, teste "ouvir exemplo" em *Conversão de texto em voz* do Android.
</details>

<details>
<summary><b>Som do WhatsApp mudo com o bot ligado</b></summary>

Use `markOnlineOnConnect: false` na criação do `makeWASocket`, para o bot não se declarar "online".
</details>

<details>
<summary><b>Dezenas de vozes ao ligar</b></summary>

O histórico antigo (`append`) está sendo narrado. Fale só quando `type === "notify"` e use a fila de voz com limite.
</details>

<details>
<summary><b>Painel sem estilo ou <code>EADDRINUSE</code></b></summary>

Sem estilo: falta internet (Tailwind vem de CDN). `EADDRINUSE`: já existe um painel na porta. Use `pkill -f server.mjs` ou outra `PORTA`.
</details>

<details>
<summary><b>O bot morre com a tela apagada</b></summary>

O Android encerrou o Termux. Use `termux-wake-lock`, bateria "Sem restrições" e o cadeado nos apps recentes.
</details>

> **Ordem de investigação:** `tail -n 20 bot.log` → `pgrep -fc index.mjs` → teste isolado do que falhou → só então mude o código.

## 🗺️ Próximos passos

- [ ] Lembrete de resposta: avisar quando alguém não responde em X horas
- [ ] Senha no painel e acesso seguro de outro aparelho (por exemplo, VPN privada)
- [ ] Backup criptografado do histórico
- [ ] Resumo semanal de quem mais apaga mensagens

## 🤝 Contribuindo

Gostou? Deixe uma ⭐ no repositório, abra uma *issue* com dúvidas ou envie um *pull request* com melhorias. Nunca inclua dados reais (conversas, números, fotos) em issues ou PRs.

## 👥 Créditos

| | |
|---|---|
| **Cleber Almeida** | [GitHub @LearnEvolution](https://github.com/LearnEvolution) · [LinkedIn](https://www.linkedin.com/in/cleber-almeida-dos-santos-ti) |
| **Jean Pierre** | [GitHub @0xjeanpierre](https://github.com/0xjeanpierre) |

Feito com Node.js, [Baileys](https://github.com/WhiskeySockets/Baileys), pino, Tailwind CSS e Termux.

## 📄 Licença

Distribuído sob a licença **MIT**: use, estude e melhore, mantendo os créditos. Veja o arquivo [`LICENSE`](LICENSE).

> Este projeto é educacional e não substitui orientação jurídica. Não é afiliado ao WhatsApp nem à Meta.
