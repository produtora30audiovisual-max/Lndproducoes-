# API do Muse (Sistema LND)

O Muse lê o sistema e manda conteúdo e prospectos **para aprovação**. Nada publica, nada dispara mensagem e nada mexe em campanha por esta API.

## Onde gerar a chave

1. Entre no sistema como administrador.
2. Abra **Mais > Configurações > Muse**.
3. Toque em **Gerar chave**, dê um nome e marque só os escopos que o Muse precisa.
4. A chave aparece **uma vez**. Cole só na página segura do Muse. Nunca por chat ou e-mail.

O sistema guarda só a impressão da chave (hash). Para trocar, gere outra e toque em **Revogar** na antiga: ela para na hora.

## Como chamar

```
https://producoeslnd.com.br/api/muse/<rota>
Authorization: Bearer lnd_muse_...
```

Respostas em JSON (a rota `resumo-voz` devolve texto). Erros: 401 chave ausente, errada ou revogada; 403 falta o escopo; 429 mais de 120 chamadas por minuto. Toda chamada fica no registro da tela Muse (quem, quando, rota, resultado).

## Escopos

| Escopo | Libera |
|---|---|
| leitura | resumo, contas, prospecção, tráfego, agenda, histórico, relatório, resumo-voz, pedidos, eventos |
| escrita | `POST conteudo`, `POST midias` e `POST prospectos` (entram para aprovar) |
| aprovar | `POST aprovar` (registra a decisão que o Léo deu no chat do Muse) |
| financeiro | `GET financeiro` e o valor recebido no relatório |
| clientes | `GET clientes/<id>/memoria` |

## Leitura

- `GET resumo`: por cliente, posts de hoje e status por rede, fila (próxima, próximos 3 dias, vazia), falhas e atrasadas dos últimos 7 dias, posts esperando aprovação do cliente, prospecção e conteúdo do Muse para aprovar, e `ia` (se a IA interna está disponível; quando não está, vem o aviso para o Muse mandar o conteúdo).
- `GET contas/saude`: contas conectadas de cada cliente, se o acesso está bom, se precisa reconectar e a validade. Acesso curto (horas ou 1 a 2 dias) a Zernio renova sozinha.
- `GET prospeccao`: contagem por canal e status, para aprovar, fila, enviados (14 dias), respostas, leads e contatos do site (30 dias).
- `GET trafego`: anúncios dos últimos 30 dias por cliente. A Zernio não informa o saldo pré-pago; conta sem pagamento ou anúncio parado chega como evento.
- `GET financeiro?mes=AAAA-MM` (escopo financeiro): recebido, saiu, sobrou, a receber, atrasado, previsto, recorrente e pendências.
- `GET agenda`: gravações dos próximos 14 dias, pendências do dia e prazos de edição.
- `GET historico/<id>`: prospecto (id `pr…`) ou lead (id `ld…`): o que aconteceu e o próximo passo.
- `GET relatorio?de=AAAA-MM-DD&ate=AAAA-MM-DD`: posts por status e por rede, leads, prospecção e anúncios. Sem datas: últimos 7 dias. Máximo 92 dias.
- `GET clientes/<id ou nome>/memoria` (escopo clientes): tom, chamada, hashtags, o que evitar, grafia de nomes, últimos posts, ajustes pedidos, produção e gravações.
- `GET resumo-voz`: uma frase para o Atalho da Siri ler (fila de hoje, próxima publicação, falhas, leads, itens para aprovar). Sem nome de cliente, telefone ou e-mail.
- `GET pedidos`: pedidos que a IA interna não conseguiu e passou para o Muse (vem `entrada.instrucoes` com o mesmo pedido que a IA recebeu).
- `GET eventos?desde=<ISO>`: os mesmos eventos do webhook, para quem prefere consultar.

## Escrita (tudo entra para aprovar)

`POST conteudo`

```json
{
  "cliente": "lnd",
  "tema": "Carrossel de Natal",
  "slides": [{ "titulo": "Capa", "texto": "..." }],
  "legenda": "Texto principal (Instagram)",
  "versoes": { "instagram": { "texto": "..." }, "facebook": { "texto": "..." }, "x": "texto do X", "google": { "texto": "..." } },
  "midias": [
    { "nome": "slide-1.jpg", "tipo": "image/jpeg", "base64": "/9j/4AAQSkZJRgABAQ..." },
    { "nome": "slide-2.jpg", "tipo": "image/jpeg", "base64": "data:image/jpeg;base64,/9j/4AAQ..." },
    { "nome": "slide-3.png", "tipo": "image/png", "base64": "iVBORw0KGgo..." },
    { "url": "https://.../slide-4.jpg", "tipo": "image/jpeg" }
  ],
  "data": "2027-01-05", "hora": "18:00",
  "pedidoId": "pd... (quando responde a um pedido)"
}
```

Resposta (201):

```json
{ "ok": true, "id": "mc...", "status": "aprovar", "midiasRecebidas": 4, "midiasSalvas": 4,
  "midias": [{ "n": 1, "nome": "slide-1.jpg", "tipo": "image/jpeg", "bytes": 182344, "url": "https://..." }],
  "versoesSalvas": ["instagram", "facebook", "twitter", "googlebusiness"], "versoesIgnoradas": [],
  "avisos": [] }
```

### Versões por rede

- Campo `versoes`: um objeto por rede. Chaves aceitas: `instagram`, `tiktok`, `youtube` (ou "youtube shorts"), `threads`, `facebook`, `linkedin`, `pinterest`, `google` (ou `googlebusiness`, "google meu negocio") e `x` (ou `twitter`).
- Valor: o texto direto (`"x": "texto"`) ou `{ "texto": "...", "titulo": "..." }` (título no YouTube e no Pinterest). Também aceita uma lista `[{ "rede": "instagram", "texto": "..." }]`.
- **Post de foto (imagem ou carrossel) sempre leva a versão do Google** (`"google": { "texto": "...", "botao": "site" }`) quando o cliente tem o Google Meu Negócio conectado. Sem ela o conteúdo é recusado (400) e nada é salvo. Texto curto, sem hashtags, até 1.500 caracteres. Se o post não combina com o Google, mande o texto mesmo assim com `"usar": false`. Vídeo não precisa (o Google não aceita vídeo).
- A resposta diz `versoesSalvas` (as redes gravadas) e `versoesIgnoradas` (rede e motivo: rede desconhecida, sem texto ou repetida). As ignoradas também aparecem em `avisos`. Nada some em silêncio.

```json
"versoes": {
  "instagram": { "texto": "..." },
  "x": "texto do X",
  "google": { "texto": "..." },
  "youtube": { "titulo": "...", "texto": "..." }
}
```

As versões chegam marcadas como vindas do Muse. No card da Produção, **Gerar versões por rede** abre a tela lado a lado (já com as versões do Muse, se vieram) para editar e aprovar rede por rede. **Agendar com estas mídias** só libera depois dessa aprovação. Sem versões do Muse, o botão gera as versões das 9 redes com a IA.

### Mídias

- Campo `midias` (também lê `imagens`, se `midias` não vier). A ordem da lista é a ordem dos slides: 1, 2, 3...
- Cada item: `{ "nome", "tipo", "base64" }` (o base64 pode vir com o prefixo `data:image/jpeg;base64,`) ou `{ "url", "tipo" }` para arquivo já enviado. Um texto `"https://..."` sozinho também vale.
- Tipos aceitos: `image/jpeg`, `image/png`, `video/mp4`. O sistema confere o tipo **de verdade** pelos primeiros bytes do arquivo (no link, lê só o começo). Tipo declarado diferente do arquivo é recusado.
- Limites: até **10** mídias por conteúdo, imagem até **8 MB**, vídeo até **100 MB**. Carrossel (2 a 10 slides) aceita imagens, vídeos MP4 ou os dois misturados. Um vídeo sozinho vira post de vídeo.
- Fora da regra (tipo, tamanho, quantidade, base64 quebrado, link que não abre, slide repetido): erro **400** em português dizendo qual mídia e por quê, e **nada é salvo**.
- As mídias vão para o mesmo armazenamento da mídia dos posts. Se alguma falhar na hora de salvar, o conteúdo entra com as outras e o campo `avisos` diz qual não foi salva e por quê (`midiasSalvas` menor que `midiasRecebidas`). Se nenhuma for salva, erro **502** e o conteúdo não entra.
- **Tamanho da chamada:** o servidor aceita no máximo **6 MB** por chamada (o base64 aumenta o arquivo em cerca de 1/3). Na prática, até uns **4 MB de arquivos** no total cabem em base64. Passou disso (todo vídeo e carrossel pesado), use o envio direto:

`POST midias` (escrita): pede o endereço para enviar um arquivo grande.

```json
{ "nome": "reel-natal.mp4", "tipo": "video/mp4", "tamanho": 48211234 }
```

Resposta: `{ "ok": true, "uploadUrl": "https://...", "metodo": "PUT", "cabecalhos": { "Content-Type": "video/mp4" }, "url": "https://..." }`. Envie o arquivo com `PUT` no `uploadUrl` (com o cabeçalho `Content-Type`) e depois mande `{ "url": "<url>", "tipo": "video/mp4" }` em `midias` no `POST conteudo`. O sistema confere o tipo real e o tamanho no link antes de aceitar.

### Carrossel de vídeos (padrão oficial da LND desde 27/12)

- Até **10 MP4** em `midias`, na ordem dos slides, cada um até **100 MB**. Mesmo fluxo do carrossel de imagens: `tema`, `legenda`, `versoes`, `data` e `hora`.
- Como vídeo passa do limite de 6 MB da chamada, mande **cada vídeo** antes pelo `POST midias` (envio direto) e use o link em `midias`: `{ "url": "<url>", "tipo": "video/mp4" }`.
- **Capa:** quando o 1º slide é vídeo, mande `"capa"` com a imagem (JPG ou PNG, até 8 MB) do 1º slide: `{ "nome": "capa.jpg", "tipo": "image/jpeg", "base64": "..." }` ou `{ "url": "https://..." }`. Se o 1º slide é imagem, ele mesmo é a capa. Sem capa num carrossel que começa com vídeo: erro **400** e nada é salvo.
- Na publicação, cada rede sai com a versão dela:
  - **Instagram e Threads:** carrossel inteiro, com os vídeos.
  - **Facebook, LinkedIn, X, TikTok, Pinterest e Google Meu Negócio:** a capa do 1º slide (essas redes não aceitam carrossel de vídeo pela Zernio). O Google segue a regra de sempre: só sai com a versão `google` aprovada.
  - **YouTube:** não recebe carrossel. O post registra o aviso.
- Resposta: igual à do carrossel de imagens, com `"formato": "carrossel de vídeos"` e `"capa": "<url>"`.
- Erro de regra (capa faltando, mais de 10 slides, arquivo que não é MP4/JPG/PNG de verdade, vídeo acima de 100 MB, link que não abre): **400** explicando o motivo, nada é salvo. Nunca 500.

```json
{ "cliente": "lnd", "tema": "Carrossel animado", "legenda": "Texto principal",
  "versoes": { "instagram": { "texto": "..." }, "threads": "...", "facebook": "...", "linkedin": "...", "tiktok": "...",
               "pinterest": { "titulo": "...", "texto": "..." }, "google": { "texto": "...", "botao": "whatsapp" }, "youtube": { "titulo": "...", "texto": "..." } },
  "midias": [ { "url": "https://.../slide-1.mp4", "tipo": "video/mp4" }, { "url": "https://.../slide-2.mp4", "tipo": "video/mp4" } ],
  "capa": { "nome": "capa.jpg", "tipo": "image/jpeg", "base64": "/9j/4AAQ..." },
  "data": "2027-01-05", "hora": "18:00" }
```

Exemplo completo com 2 imagens (curl):

```
curl -X POST https://producoeslnd.com.br/api/muse/conteudo \
  -H "Authorization: Bearer $CHAVE_MUSE" -H "Content-Type: application/json" \
  -d '{"cliente":"lnd","tema":"Teste","legenda":"Texto","midias":[
        {"nome":"s1.jpg","tipo":"image/jpeg","base64":"'"$(base64 -w0 s1.jpg)"'"},
        {"nome":"s2.jpg","tipo":"image/jpeg","base64":"'"$(base64 -w0 s2.jpg)"'"}]}'
```

### Na tela e ao aprovar

Aparece em **Muse > Conteúdo do Muse para aprovar**, com as miniaturas na ordem. Com mídia há dois botões:

- **Aprovar e agendar:** vira post no horário pedido (ou no próximo livre), passando pelas mesmas travas de linguagem do Calendário. O card na Produção leva as mídias.
- **Aprovar para a Produção:** vira card na Produção com as mídias, sem agendar. No card, aprove as versões por rede (**Gerar versões por rede**) e toque em **Agendar com estas mídias**: agenda sem subir arquivo de novo.

Se alguma trava barrar o agendamento, vira card na Produção com as mídias e o motivo. Sem mídia, vira card na Produção.

Carrossel de imagens: sai como carrossel no Instagram, Facebook, Threads, LinkedIn e X (até 4 imagens). Nas outras redes vai só a 1ª imagem, e o post registra o aviso. O YouTube só recebe vídeo.

Carrossel de vídeos: sai inteiro no Instagram e no Threads; Facebook, LinkedIn, X, TikTok, Pinterest e Google Meu Negócio recebem a capa do 1º slide. Na tela **Para aprovar**, cada slide tem prévia: toque na miniatura e os slides tocam na ordem.

Pelo `POST aprovar`, `"destino": "producao"` faz o mesmo que **Aprovar para a Produção**.

`POST prospectos` (entram para aprovar) |
| aprovar | `POST aprovar` (registra a decisão que o Léo deu no chat do Muse) |
| financeiro | `GET financeiro` e o valor recebido no relatório |
| clientes | `GET clientes/<id>/memoria` |

## Leitura

- `GET resumo`: por cliente, posts de hoje e status por rede, fila (próxima, próximos 3 dias, vazia), falhas e atrasadas dos últimos 7 dias, posts esperando aprovação do cliente, prospecção e conteúdo do Muse para aprovar, e `ia` (se a IA interna está disponível; quando não está, vem o aviso para o Muse mandar o conteúdo).
- `GET contas/saude`: contas conectadas de cada cliente, se o acesso está bom, se precisa reconectar e a validade. Acesso curto (horas ou 1 a 2 dias) a Zernio renova sozinha.
- `GET prospeccao`: contagem por canal e status, para aprovar, fila, enviados (14 dias), respostas, leads e contatos do site (30 dias).
- `GET trafego`: anúncios dos últimos 30 dias por cliente. A Zernio não informa o saldo pré-pago; conta sem pagamento ou anúncio parado chega como evento.
- `GET financeiro?mes=AAAA-MM` (escopo financeiro): recebido, saiu, sobrou, a receber, atrasado, previsto, recorrente e pendências.
- `GET agenda`: gravações dos próximos 14 dias, pendências do dia e prazos de edição.
- `GET historico/<id>`: prospecto (id `pr…`) ou lead (id `ld…`): o que aconteceu e o próximo passo.
- `GET relatorio?de=AAAA-MM-DD&ate=AAAA-MM-DD`: posts por status e por rede, leads, prospecção e anúncios. Sem datas: últimos 7 dias. Máximo 92 dias.
- `GET clientes/<id ou nome>/memoria` (escopo clientes): tom, chamada, hashtags, o que evitar, grafia de nomes, últimos posts, ajustes pedidos, produção e gravações.
- `GET resumo-voz`: uma frase para o Atalho da Siri ler (fila de hoje, próxima publicação, falhas, leads, itens para aprovar). Sem nome de cliente, telefone ou e-mail.
- `GET pedidos`: pedidos que a IA interna não conseguiu e passou para o Muse (vem `entrada.instrucoes` com o mesmo pedido que a IA recebeu).
- `GET eventos?desde=<ISO>`: os mesmos eventos do webhook, para quem prefere consultar.

## Escrita (tudo entra para aprovar)

`POST conteudo`

```json
{
  "cliente": "lnd",
  "tema": "Bastidores de gravação",
  "slides": [{ "titulo": "Capa", "texto": "..." }],
  "legenda": "Texto principal (Instagram)",
  "versoes": { "instagram": { "texto": "..." }, "tiktok": { "texto": "..." }, "youtube": { "titulo": "...", "texto": "..." } },
  "midias": ["https://.../video.mp4"],
  "data": "2027-01-05", "hora": "18:00",
  "pedidoId": "pd... (quando responde a um pedido)"
}
```

Aparece em **Muse > Conteúdo para aprovar**. Ao aprovar: com mídia, vira post agendado no horário pedido, passando pelas mesmas travas de linguagem do Calendário; sem mídia, ou se alguma trava barrar, vira card na Produção com o motivo.

`POST prospectos`: o mesmo JSON da aba Prospecção (lista com `nome`, `canais`, `email_comercial`, `fonte_email`, `assunto_email`, `mensagem_email`, `username`, `mensagem_instagram`...). Entra em **Para aprovar**.

`POST aprovar` (escopo aprovar)

```json
{ "tipo": "prospecto", "ids": ["pr..."], "decisao": "aprovar", "canais": ["email"], "por": "Leonardo" }
{ "tipo": "conteudo", "ids": ["mc..."], "decisao": "rejeitar" }
{ "tipo": "conteudo", "ids": ["mc..."], "decisao": "aprovar", "destino": "producao" }
```

Prospecto aprovado passa pelas mesmas barreiras da tela (descadastro, bounce, repetido) e vai para a fila de envio, que respeita o limite de 3 por dia. Fica registrado quem aprovou e quando.

## Webhook (avisos para o Muse)

Em **Muse > Avisos para o Muse**: endereço https, ligar, gerar segredo (aparece uma vez). Cada aviso é um POST JSON:

```json
{ "id": "ev...", "tipo": "lead_quente", "at": "2026-12-25T10:26:54Z", "resumo": "Novo contato pelo site" }
```

Cabeçalhos: `x-lnd-evento` e `x-lnd-assinatura: sha256=<HMAC-SHA256 do corpo com o segredo>`. Sem telefone, e-mail ou valor de cliente.

Tipos: `lead_quente`, `resposta_prospecto`, `post_falhou`, `fila_vazia`, `token_vencendo` (7 dias ou pedindo reconexão), `saldo_anuncio_baixo` (conta sem pagamento ou anúncio parado; abaixo de R$ 50 só quando a plataforma informar o saldo), `pagamento_recebido`, `pedido_conteudo` (Plano B), `conteudo_para_aprovar`.

## Plano B

Quando a IA interna falha numa legenda, nas versões por rede, nas pautas, no roteiro ou no carrossel, e existe chave ativa com escopo escrita, o pedido vai sozinho para `GET pedidos` e sai o evento `pedido_conteudo`. A tela avisa: "O pedido foi para o Muse". O Muse responde com `POST conteudo` e o `pedidoId`.

## Siri

Atalho: **Obter conteúdo de URL** `https://producoeslnd.com.br/api/muse/resumo-voz`, cabeçalho `Authorization: Bearer <chave só leitura>`, depois **Falar texto**. Use uma chave só com o escopo leitura.
