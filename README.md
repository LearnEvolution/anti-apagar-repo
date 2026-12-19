# Anti-Apagar para WhatsApp

Bot em Node.js que guarda as mensagens que **você recebeu** e que o remetente apagou depois, avisa por voz e mostra tudo num painel local.

## O que faz

- Guarda texto, foto, vídeo, áudio, figurinha e documentos recebidos (por 24 h)
- Quando alguém apaga para todos, reenvia o conteúdo na sua conversa com você mesmo, com nome, número e hora
- Fala o nome da pessoa em voz alta no celular (Termux:API)
- Painel local com Tailwind: busca, filtros, estatísticas, tema claro e escuro, exportação CSV

## Requisitos

- Celular Android com Termux e Termux:API (instalados pelo F-Droid)
- Node.js 18 ou mais novo

## Instalação

    pkg install nodejs git termux-api -y
    git clone https://github.com/LearnEvolution/anti-apagar-repo.git
    cd anti-apagar-repo
    npm install @whiskeysockets/baileys pino qrcode-terminal

## Uso

Ligar o bot (número com 55 + DDD, só dígitos). Na primeira vez ele mostra um código de pareamento para digitar em Aparelhos conectados > Conectar com número de telefone:

    PHONE=5500000000000 node index.mjs

Em segundo plano:

    nohup node index.mjs > bot.log 2>&1 &

Painel (somente neste aparelho):

    node server.mjs

Abra http://localhost:3000

## Demonstração com dados falsos

    node demo.mjs
    cd demo && PORTA=3001 node ../server.mjs

## Aviso importante

- Usa a biblioteca Baileys, que **não é oficial**. O WhatsApp pode restringir ou banir números que a utilizam. Use por sua conta e risco.
- Use apenas na **sua própria conta**. Não use para espionar terceiros. Respeite a LGPD e avise quem for monitorado.
- A pasta `auth` é a chave da sua conta: **nunca** envie para o GitHub nem compartilhe.
- Este projeto não captura mensagens de visualização única nem a confirmação de leitura de ninguém.

## Créditos

Projeto criado por [Cleber Almeida](https://github.com/LearnEvolution) e [Jean Pierre](https://github.com/0xjeanpierre).
