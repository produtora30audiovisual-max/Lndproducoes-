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
| escrita | `POST conteudo` e `POST prospectos` (entram para aprovar) |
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
