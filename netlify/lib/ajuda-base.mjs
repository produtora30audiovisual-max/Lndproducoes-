// Base de conhecimento do agente de Ajuda do Sistema LND.
// Gerada a partir dos treinamentos (11/12, 12/12 e 18/12/2026) e das abas do sistema.
// niveis: quem pode receber cada parte. O servidor só manda à IA as partes do nível de quem está logado.
// Regra do Léo: Financeiro, orçamentos e valores só para administrador; transporte e alimentação nunca para cliente.
export const BASE = [
 {
  "niveis": [
   "cliente"
  ],
  "t": "Abas que você vê (cliente)",
  "x": "Na frente: \"Meu plano\", \"Calendário\", \"Resultados\" e \"Caixa de entrada\".\nEm \"Mais\" (no fim da linha de abas): \"Produção\", \"Tráfego\", \"Histórico\", \"Contas\", \"Horários\" (só no plano de automação) e \"Tutoriais\".\nSe você tem mais de uma empresa liberada, escolha qual no seletor do topo.\nPara falar com uma pessoa da LND: botão \"Falar com a LND\" em \"Meu plano\" ou WhatsApp (21) 97013-1471."
 },
 {
  "niveis": [
   "equipe"
  ],
  "t": "Abas que você vê (equipe LND)",
  "x": "Na frente: \"Hoje\", \"Calendário\", \"Produção\", \"Agenda\", \"Caixa de entrada\" e \"Resultados\".\nEm \"Mais\": \"Meu plano\", \"Tráfego\", \"Histórico\", \"Contas\", \"Horários\" e \"Tutoriais\".\nVocê vê só os clientes que um administrador liberou para você. Para ver outro cliente, peça a um administrador.\nNo topo: seletor de cliente, sino de avisos e o botão com o seu nome (Minha conta)."
 },
 {
  "niveis": [
   "equipe"
  ],
  "t": "O que fica só com a administração",
  "x": "Financeiro, orçamentos de vídeos avulsos e edição avulsa, vendas, cadastro e valores dos clientes, contratos de outras pessoas, cachês e pagamentos são assuntos só dos administradores da LND.\nSe a pergunta for sobre isso, diga com gentileza que é com a administração e oriente a falar com um administrador (o Léo)."
 },
 {
  "niveis": [
   "equipe"
  ],
  "t": "Seu contrato e seu acesso (equipe LND)",
  "x": "- Quem trabalha com a LND recebe o contrato por e-mail, com um link para ler, baixar o PDF e imprimir. Dúvidas sobre cláusulas, valores ou prazos do contrato são com um administrador.\n- Quem tem perfil Equipe só pode ser escalado na \"Agenda\" (campo Equipe) e na \"Produção\" (Responsável) depois de assinar o contrato. Na lista de nomes aparece \"sem contrato\" para quem ainda não assinou.\n- Se o seu contrato prevê acesso ao sistema, depois de assinar você recebe um e-mail com um link para criar o seu usuário e PIN. O link vale 7 dias e funciona uma vez só. Se vencer, peça a um administrador para mandar de novo.\n- Depois do primeiro acesso, um administrador escolhe quais clientes você vê.\n- A diária só conta no seu mês depois de marcada como feita (\"Foi feita\" na aba \"Hoje\" ou na \"Agenda\") e com o seu nome no campo \"Equipe\". Valores de cachê e pagamentos são vistos só com o administrador."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "Abas que você vê (administrador)",
  "x": "Na frente: \"Painel\", \"Hoje\", \"Calendário\", \"Produção\", \"Agenda\" e \"Financeiro\".\nEm \"Mais\": \"Meu plano\", \"Caixa de entrada\", \"Resultados\", \"Tráfego\", \"Histórico\", \"Contas\", \"Horários\", \"Vídeos avulsos\", \"Vendas\", \"Equipe\", \"Contratos\", \"Clientes\" e \"Tutoriais\".\nAdministrador vê todos os clientes. A equipe comum vê só os clientes liberados em \"Equipe\" → \"Editar cadastro\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "1.1 A LND Produções",
  "x": "A LND Produções é uma produtora audiovisual do Rio de Janeiro. Faz vídeos para redes sociais (Reels), vídeos institucionais, eventos e after movie, conteúdo em tempo real durante eventos, foto e drone, estratégia de marca, foto de produto, gestão de tráfego pago e atendimento no WhatsApp com inteligência artificial. Lema do site: \"Sua marca precisa aparecer. A gente produz.\"\n- Site: producoeslnd.com.br\n- WhatsApp oficial: (21) 97013-1471\n- Razão social que aparece nos termos: 53.922.367 LEONARDO PEIXOTO DE FREITAS, CNPJ 53.922.367/0001-29, Rio de Janeiro/RJ."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "1.2 O Sistema LND",
  "x": "O Sistema LND é o painel online da LND. Fica em producoeslnd.com.br/sistema e funciona no navegador do celular ou do computador, sem instalar nada. Nele a LND e os clientes:\n- publicam fotos, vídeos e carrosséis em até 8 redes de uma vez (Instagram, Facebook, TikTok, YouTube, LinkedIn, Threads, Pinterest e X), no horário certo;\n- recebem legendas escritas por inteligência artificial no tom da marca;\n- aprovam cada post antes de ir ao ar, por um link no WhatsApp ou dentro do sistema;\n- respondem comentários e mensagens de todas as redes num lugar só;\n- acompanham resultados (visualizações, alcance, engajamento) e recebem um relatório mensal;\n- acompanham e criam anúncios (impulsionamentos) na Meta, Google e TikTok;\n- organizam a produção dos vídeos, da pauta à publicação, e a agenda das gravações (diárias).\nExiste uma demonstração aberta, sem login, em producoeslnd.com.br/sistema/demo. É o melhor link para quem quer conhecer antes de contratar."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "1.3 As inteligências artificiais do sistema",
  "x": "Quem | O que faz no sistema\nClaude (Anthropic) | Escreve textos: legendas, roteiros, pautas, legenda e lâminas de carrossel, sugestões de resposta, respostas automáticas de comentários e relatórios de resultados.\nChatGPT (OpenAI) | Só gera imagens para posts e capas. A logo original do cliente é colocada por cima depois; a IA não desenha logos.\nGemini (Google) | Só assiste vídeos: revisa um vídeo antes de publicar, dá nota ao gancho dos 3 primeiros segundos e mostra o que os melhores vídeos têm em comum.\nMeta, Google e TikTok | Recebem os anúncios (impulsionamentos e campanhas). A verba é paga pelo cliente direto nessas plataformas.\nA publicação nas redes, a caixa de entrada e os números de resultado passam por uma empresa parceira chamada Zernio, que liga o sistema às redes sociais. O cliente não precisa ter conta na Zernio.\nTudo o que a IA escreve pode ser revisado e editado antes de publicar. A IA nunca inventa preço, promoção, prazo ou resultado que não esteja nas informações do cliente."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "2.1 Perfis de acesso",
  "x": "Perfil | O que vê e faz\nCliente | Vê só a própria empresa (ou as empresas liberadas para ele). Acompanha, aprova, pede ajuste, vê resultados e anúncios. No plano de automação também sobe e agenda os próprios posts.\nEquipe LND | Vê só os clientes que o administrador liberou para ela. Produz, publica, envia para aprovação, atende, impulsiona e cuida da agenda de diárias.\nAdministrador | Vê todos os clientes e cuida da gestão da LND."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "2.2 Como entrar",
  "x": "1. Abrir producoeslnd.com.br/sistema (ou tocar em \"Sistema\" no site).\n2. Digitar o \"USUÁRIO\" (o nome de usuário que a LND passou; não importa se é maiúscula ou minúscula).\n3. Digitar o \"PIN\" (de 4 a 8 números) no campo ou no teclado numérico da tela.\n4. Tocar em \"Entrar\". Se a pessoa ligou a verificação em 2 etapas, o sistema pede também o \"CÓDIGO DE VERIFICAÇÃO\" de 6 números do app autenticador.\nNa próxima vez, o sistema já lembra o usuário naquele aparelho e mostra \"Bem-vindo de volta\". Ao entrar, o cliente cai em \"Meu plano\", a equipe cai em \"Hoje\" e o administrador cai em \"Painel\".\n[Quem cria o acesso] Ninguém se cadastra sozinho no sistema. Quem cria o usuário e o PIN inicial é um administrador da LND, que também define quais clientes a pessoa pode ver. Se alguém pedir acesso, encaminhe para a equipe."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "2.3 Segurança e regras do login",
  "x": "- Depois de 5 PINs errados seguidos, o acesso daquele usuário fica bloqueado por 15 minutos. A tela mostra \"Muitas tentativas. Tente de novo em X min.\"\n- A sessão dura 12 horas. Depois disso aparece \"Sua sessão expirou. Entre de novo.\" e é só entrar de novo.\n- Quando o PIN é trocado, quem estava logado em outro aparelho com o PIN antigo precisa entrar de novo.\n- O PIN é guardado criptografado: nem a LND consegue ler. Por isso a LND não \"recupera\" PIN, ela cria um novo.\n- O sistema usa só um cookie essencial para manter a pessoa conectada."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "2.4 Minha conta (botão com o próprio nome, no topo)",
  "x": "- Trocar PIN: preencher \"PIN atual\" e \"Novo PIN (4 a 8 números)\" e tocar em \"Salvar\".\n- Verificação em 2 etapas: tocar em \"Ligar verificação em 2 etapas\", instalar o Google Authenticator (ou Microsoft Authenticator), tocar em \"Abrir no app autenticador\" ou colar a chave de configuração no app, digitar o código de 6 números e tocar em \"Ativar\". Para desligar: PIN e código do app.\n- Sair: \"Sair do sistema\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "Parte 3. Os dois jeitos de ser cliente",
  "x": "O que o cliente pode fazer depende do plano. Isso é a coisa mais importante para orientar certo.\nCliente de produção | Cliente de automação (autoatendimento)\nPlanos | LND Presença, LND Impacto, LND Domínio, LND Dia de Conteúdo, planos antigos Plano 15/30/45, Automação Gerenciada. | LND Automação Essencial (e o antigo \"Só automação\").\nQuem sobe e agenda os posts | A equipe LND. | O próprio cliente.\nO cliente pode | Acompanhar o calendário, aprovar ou pedir ajuste, ver produção, resultados, anúncios, histórico, responder comentários e mensagens, conectar redes. | Tudo do cliente de produção e mais: subir fotos e vídeos, gerar legenda com IA, agendar, publicar na hora, remover e reenviar posts, pausar redes e mudar tipos e horários.\nAba \"Horários\" | Não aparece. | Aparece.\nA LND pode mudar esse comportamento cliente por cliente no cadastro (campo \"Cliente sobe e agenda os próprios posts?\": pelo plano, sim ou não). Se um cliente de produção perguntar por que não consegue subir vídeo, a resposta é: no plano dele quem publica é a equipe LND; se quiser publicar por conta própria também, a equipe avalia.\nQuando um cliente sem permissão tenta uma ação da equipe, o sistema responde: \"Só a equipe LND pode ... Fale com a LND pelo WhatsApp.\""
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.1 Meu plano",
  "x": "É a tela inicial do cliente: o resumo do mês com a LND. Mostra:\n- Quatro números: vídeos do plano usados no mês (ex.: 12/30), publicados pela LND no mês, posts aguardando a aprovação dele e próximas captações (gravações) marcadas.\n- Barra do plano: quantos vídeos do plano já foram usados. Ao passar de 80%, aparece um aviso, e ao chegar a 100% aparece \"Você usou todos os vídeos do plano neste mês.\", sempre com o botão \"Pedir mais vídeos\", que abre o WhatsApp da LND.\n- \"Para aprovar\": cada post esperando o ok dele, com o vídeo ou a imagem, a legenda, a data prevista e os botões \"Aprovar\" e \"Pedir ajuste\". Se houver mais de um, aparece \"Aprovar todos (N)\".\n- \"Próximas captações\": as próximas diárias de gravação marcadas para a empresa, com data, hora, local e situação.\n- \"Próximas publicações\": os próximos 5 posts agendados.\n- \"Publicados nos últimos 30 dias\": os posts recentes, com um botão para abrir o post em cada rede.\n- \"Último relatório de resultados\": o relatório mensal mais recente, com o plano do mês.\n- Botão \"Como usar\": abre os vídeos de tutorial.\n\n### Como a cota do plano é contada\n- Limites: LND Presença (ou Plano 15) = 15 por mês; LND Impacto (ou Plano 30) = 30; LND Domínio (ou Plano 45) = 45. Outros planos podem ter uma cota definida no cadastro.\n- Conta cada post do mês que não foi removido, pela data marcada para ir ao ar (agendado, em aprovação ou publicado).\n- A cota vale por mês e não acumula para o mês seguinte, salvo combinado por escrito.\n- Quando passa de 80%, a equipe recebe um aviso e o cliente recebe um e-mail (se tiver e-mail no cadastro), uma vez por mês."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.2 Aprovar um post",
  "x": "Quando a aprovação está ligada para o cliente, cada post novo fica \"aguardando aprovação\" e só vai ao ar depois do \"Aprovar\". A aprovação vem ligada por padrão nos planos mensais de produção (Presença, Impacto, Domínio e os antigos Plano 15/30/45). Para os outros planos, a LND liga ou desliga no cadastro.\n\n### Jeito 1: pelo link no WhatsApp (sem login)\n1. A equipe manda uma mensagem no WhatsApp: \"Olá! Tem conteúdo novo da LND Produções para você aprovar\" com um link.\n2. O cliente abre o link. Vê o tipo do conteúdo, a data e a hora previstas, o vídeo ou a imagem e a legenda.\n3. Escreve o nome no campo \"Seu nome\" (é obrigatório; aparece para a equipe como quem decidiu e fica lembrado naquele aparelho).\n4. Toca em \"Aprovar\". Aparece \"Conteúdo aprovado\" e a data e a hora em que o post vai ao ar.\n5. Ou toca em \"Pedir ajuste\", escreve em \"O que precisa mudar?\" e toca em \"Enviar pedido de ajuste\". Aparece \"Pedido enviado\".\n\n### Jeito 2: dentro do sistema\nEm \"Meu plano\", na parte \"Para aprovar\", o cliente toca em \"Aprovar\" ou em \"Pedir ajuste\" (escreve o que precisa mudar e toca em \"Salvar\"). \"Aprovar todos\" aprova de uma vez todos os que estão aguardando.\n\n### Regras da aprovação\n- Prazo: o horário previsto só é mantido se a aprovação chegar até 10 minutos antes dele. A tela mostra \"Aprove até [dia] às [hora] para sair no horário previsto.\" Se aprovar depois, o post vai para o próximo horário livre daquele tipo de conteúdo.\n- Depois de aprovado, o post entra na fila de publicação e não volta mais para aprovação.\n- Quando o cliente pede ajuste, a equipe recebe um aviso na hora. A equipe corrige e manda o post de novo para aprovação. Enquanto isso o cliente vê \"A equipe está fazendo o ajuste.\"\n- O mesmo link continua valendo depois do ajuste; a equipe manda de novo para avisar.\n- \"Link de aprovação inválido ou expirado\": pedir um link novo à equipe.\n- \"Este conteúdo foi retirado\": a equipe removeu aquele post. Se tiver dúvida, falar com a equipe."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.3 Calendário",
  "x": "Mostra o mês inteiro, com um ponto colorido para cada post em cada dia. Setas para mudar de mês e botão \"Hoje\". Embaixo do título: quantos estão agendados, publicados, com ressalva, em aprovação e com falha. Dá para filtrar por tipo de conteúdo. Tocar num dia abre a lista daquele dia.\nPara o cliente de produção, o topo diz \"Suas publicações\": a equipe prepara, escreve as legendas e agenda; o cliente acompanha. Os posts que precisam do ok dele ficam em \"Meu plano\".\n\n### O que significa a situação de cada post\nNa tela | Significado\nAgendada para HH:MM | Está na fila e vai ao ar nesse horário.\nPublicando… | O horário chegou e as redes estão processando.\nPublicada | Saiu em todas as redes.\nPublicada · X de N com falha | Saiu em parte das redes; em alguma não foi (chamado de \"com ressalva\").\nFalhou | Não saiu. A equipe (ou o cliente de automação) pode reenviar.\nAguardando sua aprovação | Esperando o \"Aprovar\" do cliente.\nVocê pediu ajuste | O cliente pediu mudança; a equipe está ajustando.\n\"Detalhes\" mostra a legenda inteira, quem escreveu (\"Legenda escrita pela IA\", \"Legenda padrão do cadastro\" ou \"Legenda digitada\") e a situação em cada rede, com link para o post publicado. Se um post antigo saiu só com o nome do arquivo no lugar da legenda, o cliente vê \"Post publicado sem legenda\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.4 Publicar sozinho (só cliente de automação)",
  "x": "No topo do Calendário fica a área \"Publicação automática\".\n1. \"Classificar como\": deixar \"Automático\" ou escolher o tipo de conteúdo (ex.: Comercial). No automático, se o nome do arquivo tiver o nome de um tipo, ele usa esse tipo; senão usa o tipo com o próximo horário livre mais cedo.\n2. \"Do que fala o post?\": uma frase sobre o assunto. Ajuda muito a IA a acertar a legenda.\n3. \"Legenda pronta (opcional)\": deixar em branco para a IA escrever, ou colar a própria legenda.\n4. \"Publicar agora, sem esperar o horário\": marcar só se quiser que saia na hora.\n- \"Vídeo também nos Stories do Instagram\": marcado, cada vídeo sai como Reels e também como Story no Instagram, no mesmo horário. O Story vai sem legenda (o Instagram não mostra legenda em Story) e aceita vídeo de até 60 segundos: vídeo mais longo sai só como Reels, com aviso. Fotos e carrosséis não vão para o Story. A escolha fica lembrada para cada cliente. Nos Detalhes do post aparece \"Instagram Stories\" com o status próprio, e o \"Reenviar\" manda de novo só o que falhou (o Story sozinho, se for ele).\n5. Tocar em \"Toque para escolher fotos e vídeos\" (ou arrastar os arquivos). Aceita JPG, PNG, WebP, MP4 e MOV, vários de uma vez.\n6. Para cada arquivo, a IA escreve a legenda e abre \"Revisar legenda\": dá para editar, tocar em \"Gerar outra\", \"Agendar com esta legenda\" ou \"Cancelar este envio\".\n7. O post entra no próximo horário livre do tipo (pelo menos 10 minutos depois de agora) e aparece a mensagem \"Agendada: [tipo] [dia] [hora]\".\n- Se a aprovação estiver ligada para esse cliente, o post vai para \"aguardando aprovação\" em vez de agendado.\n- A legenda pode ter até 2.200 caracteres. O Threads aceita só 500: o sistema manda lá uma versão curta (sem as hashtags do fim e cortada no fim de uma frase) e avisa embaixo da legenda. As outras redes recebem a legenda inteira.\n- Legenda vazia ou que parece nome de arquivo não é aceita.\n- \"Remover\" tira da fila um post agendado ou em aprovação (pede confirmação; ele não vai ao ar).\n- \"Reenviar\" tenta de novo um post que falhou ou saiu com ressalva.\n\n### Regras das redes na hora de publicar\n- Carrossel (várias imagens no mesmo post) vai só para Instagram, Facebook, Threads, LinkedIn e X (no X, até 4 imagens). As outras redes são puladas e o sistema avisa.\n- Foto não vai para o YouTube, que só aceita vídeo.\n- Reels e TikTok pedem vídeo vertical 9:16.\n- Contas pausadas em \"Contas\" não recebem os posts novos."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.5 Caixa de entrada",
  "x": "Comentários e mensagens (direct) de todas as redes da empresa num lugar só. Tem duas abas: \"Comentários\" e \"Mensagens (direct)\".\n\n### Comentários\n- O mesmo post publicado em várias redes aparece numa linha só, com um botão por rede e o número de comentários de cada uma.\n- Filtros: \"Todos\", \"Com comentários\" e \"Comentários novos\" (novos desde a última vez que a pessoa abriu, naquele aparelho).\n- Ao abrir: lista de comentários com \"Responder\", \"Sugerir\" (a IA escreve uma sugestão de resposta), \"Curtir\"/\"Descurtir\" e \"Ocultar\"/\"Mostrar\", quando a rede permite. Também dá para responder ao post de forma geral. Toque em \"Responder\" para publicar.\n\n### Mensagens (direct)\n- Lista de conversas com o nome da pessoa, a última mensagem, a rede e o número de mensagens não lidas.\n- Ao abrir: o histórico da conversa, o campo \"Mensagem\", o botão \"Sugerir resposta\" (a IA lê a conversa e sugere) e \"Enviar\".\n\n### Resposta automática com IA (comentários)\nNo topo da Caixa de entrada aparece se a resposta automática está ligada ou desligada para a empresa. Só a equipe LND liga ou desliga. Quando ligada:\n- Roda a cada 30 minutos, das 8h às 21h30 (horário de Brasília).\n- Responde só comentários simples: elogios, emojis, \"amei\", marcações de amigos, cumprimentos, \"quero\" e perguntas de preço, orçamento, como contratar ou onde fica.\n- Em pergunta de preço nunca diz valor: convida para o direct ou para o WhatsApp da empresa.\n- Pula e deixa \"para você\" (para a equipe): reclamação, crítica, dúvida técnica ou específica, saúde, dinheiro, assunto sensível, ofensa, spam, golpe, ironia ou qualquer dúvida.\n- Respostas curtas (até 200 caracteres), no tom da marca, com no máximo 1 emoji, sem hashtags.\n- Máximo de 60 respostas por dia por empresa. Olha comentários das últimas 72 horas em posts dos últimos 21 dias. Não responde comentários de anúncios.\n- Comentários da madrugada são respondidos na primeira rodada da manhã.\n- \"Últimas ações da IA\" mostra o que foi respondido, o que ficou para a equipe e os erros."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.6 Produção (esteira)",
  "x": "Mostra os vídeos com a LND da pauta até a publicação, em colunas: Pauta, Roteiro, Captação, Edição, Aprovação, Agendado e Publicado. Para o cliente, a tela é só de leitura: tocando num card ele vê título, etapa, responsável, prazo, observações, roteiro e legenda.\n- Os vídeos do mês que subiram direto pelo Calendário aparecem como \"vídeo do mês\" nas colunas Aprovação, Agendado e Publicado.\n- O card anda sozinho quando o post ligado a ele muda: aguardando aprovação vai para Aprovação, agendado para Agendado, publicado para Publicado. Se o post for removido, o card volta para Edição."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.7 Resultados",
  "x": "Desempenho das postagens em todas as redes conectadas. Períodos: \"Últimos 7 dias\", \"Últimos 30 dias\" e \"Últimos 90 dias\".\n- Quatro números: visualizações, pessoas alcançadas, interações (curtidas, comentários, compartilhamentos e salvamentos) e engajamento médio.\n- Totais de curtidas, comentários, compartilhamentos, salvamentos e novos seguidores.\n- \"Por rede\": as visualizações e o engajamento de cada rede.\n- \"Posts com mais alcance\" e \"Posts com mais engajamento\" (5 de cada, com link para o post).\n- \"Análise da LND\": aparece para o cliente quando a equipe gerou o feedback daquele período.\n\n### Como explicar os números\n- A contagem de publicações soma cada rede separado e inclui stories e posts feitos direto nas redes (fora do sistema). Por isso é maior que o \"publicados pela LND\" de \"Meu plano\". O próprio sistema mostra quantos desses são posts da LND.\n- As métricas aparecem algumas horas depois de cada post.\n- Para abrir rápido, a tela mostra os últimos números guardados (\"Números de [dia hora]\") e atualiza sozinha em seguida (\"atualizando…\").\n- Engajamento = interações divididas pela maior base entre visualizações, impressões e alcance, com teto de 100%. Post com menos de 50 visualizações mostra \"engajamento: poucos dados ainda\" e não entra no ranking de engajamento.\n- A LND não garante números de visualizações, seguidores ou vendas.\n\n### Relatório mensal\nNo dia 1º de cada mês o sistema gera um relatório para cada cliente ativo que teve posts no período: resumo dos últimos 30 dias, o que funcionou, o que pode melhorar, os anúncios (quando houver) e o plano para o mês que começa (com a cota, os posts já agendados, as diárias e as pautas). O relatório vai para o e-mail do cadastro do cliente e fica em \"Meu plano\". A equipe também pode mandar pelo WhatsApp."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.8 Tráfego (anúncios)",
  "x": "Os anúncios da empresa na Meta (Facebook e Instagram), no Google (Pesquisa, YouTube e Display) e no TikTok. O cliente vê; quem cria, pausa, muda orçamento e exclui é a equipe. A verba sai da conta de anúncios do próprio cliente.\n- Períodos de 7, 30 ou 90 dias.\n- Verba mensal combinada e quanto já foi usado em impulsos no mês.\n- Números: investido, impressões, cliques e CTR, resultados e custo por resultado, custo por clique e alcance.\n- \"Investimento por dia\": gráfico dos últimos 14 dias.\n- \"Contas de anúncio\": as contas ligadas e se estão sem forma de pagamento ou indisponíveis.\n- \"Teste entre dois vídeos\": aparece para o cliente quando a equipe fez um teste.\n- \"Campanhas\": cada campanha com a situação, o orçamento e os números.\nSituação da campanha | O que quer dizer\nAtiva | Rodando.\nPausada | Parada de propósito; não gasta.\nEm análise / Ativa · anúncio em análise na Meta | A Meta ainda está revisando o anúncio.\nAtiva · ainda sem gasto registrado | Ligada há mais de 1 dia sem gasto registrado. A Meta debita uma vez por dia e poucas impressões custam centavos, então não quer dizer erro.\nParada: conta sem forma de pagamento | A conta de anúncios está sem cartão ou sem saldo. Só roda depois de cadastrar ou recarregar no Gerenciador de Anúncios.\nReprovada | A Meta reprovou. Não roda até ser corrigido.\nCom erro | Problema na plataforma; a equipe confere.\nConcluída / Cancelada | Terminou."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.9 Histórico",
  "x": "Todos os posts já enviados (publicados, com ressalva e com falha), dos mais novos para os mais antigos, com filtros \"Todas\", \"Publicadas\", \"Com ressalva\" e \"Falharam\". Mostra até 80 posts."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.10 Contas (conectar as redes)",
  "x": "1. Abrir \"Contas\".\n2. Na rede desejada (Instagram, Facebook, TikTok, YouTube, LinkedIn, Threads, Pinterest ou X), tocar em \"Conectar\" (ou \"+ Outra\" para mais uma conta da mesma rede).\n3. O sistema abre a tela oficial da rede. A pessoa faz o login lá e autoriza.\n4. Volta sozinha para o sistema com a mensagem \"[Rede] conectada. Confira a conta na lista.\"\n- A senha nunca passa pela LND: o login é feito na própria rede. Dá para desconectar quando quiser.\n- Para o Instagram aparecer nos anúncios da Meta, a Meta exige uma Página do Facebook ligada.\n- Tocar numa conta pausa ou reativa (pede confirmação). Conta pausada não recebe as próximas publicações. Só a equipe e o cliente de automação pausam.\n- Se a conexão de uma rede expirar, aparece \"A conexão com uma das redes expirou. Vá em Contas e conecte essa rede de novo.\""
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.11 Horários (só cliente de automação e equipe)",
  "x": "Cada empresa tem tipos de conteúdo, cada um com horários próprios. O padrão é \"Comercial\" às 9h, 12h e 18h e \"Complementar\" às 15h (horário de Brasília). Cada mídia nova ocupa o próximo horário livre do tipo dela.\n- Renomear o tipo (até 24 caracteres) e tocar em \"Salvar nome\".\n- \"Novo horário\": escolher a hora e tocar em \"Adicionar\".\n- Tocar num horário para excluir (pede confirmação).\n- \"Novo tipo de conteúdo\": dar um nome e tocar em \"Criar tipo\" (começa com 12h).\n- \"Excluir tipo\": apaga o tipo e os horários (precisa sobrar pelo menos um tipo).\n- Mudar horários não mexe nos posts que já estão agendados."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4.12 Tutoriais",
  "x": "Vídeos curtos com capítulos (tocar num assunto pula direto para ele). O cliente vê o \"Guia do cliente\": link de aprovação, aprovar, pedir ajuste, entrar no sistema, Meu plano, aprovar por dentro, próximos passos, calendário, resultados, caixa de entrada e contratar ou renovar. A equipe vê também o \"Guia da equipe\"."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.1 Hoje",
  "x": "A tela inicial da equipe: o que precisa de atenção agora, em todos os clientes que a pessoa acessa. Tocar num item abre a tela certa já no cliente certo. Os itens, do mais urgente para o menos:\n- (urgente) posts com pedido de ajuste do cliente;\n- (urgente) posts que falharam ao publicar nos últimos 7 dias;\n- (urgente) fila vazia: cliente que publica sem nada agendado nos próximos 3 dias;\n- comentários que a IA deixou para a equipe responder (últimas 72 horas);\n- posts esperando aprovação do cliente.\nEmbaixo: \"Em dia\", com os clientes sem pendência e a data do próximo post, e \"Diárias de hoje e amanhã\". Clientes pausados ou encerrados não aparecem."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.2 Sino de avisos",
  "x": "O sino no topo mostra os avisos e o número de não lidos (atualiza a cada minuto). Tocar num aviso abre o cliente e a tela certa. A equipe recebe: aprovações e pedidos de ajuste, comentários para responder, fila de posts vazia, diárias novas ou alteradas, anúncios com problema e cota do plano passando de 80%. Quem tem e-mail no cadastro também recebe cada aviso por e-mail.\nAviso | Quando chega\nConteúdo aprovado / pedido de ajuste | Na hora em que o cliente decide (pelo link ou pelo sistema).\nComentários para a equipe responder | Quando a resposta automática deixa algum comentário \"para você\".\nFila de posts vazia | Todo dia às 9h10, para cliente ativo ou em teste que publica e está sem post nos próximos 3 dias. No máximo 1 por cliente por dia.\nNova diária / Diária alterada | Quando alguém cria uma diária ou muda data, hora, local, equipe ou status.\nAnúncio com problema | Conferido às 9h, 13h e 17h: conta sem pagamento ou indisponível, anúncio reprovado ou com problema, anúncio ativo sem gastar há mais de 1 dia. No máximo 1 aviso a cada 3 dias por problema.\nCota passou de 80% | Uma vez por mês por cliente."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.3 Publicar para um cliente",
  "x": "É o mesmo passo a passo da seção 4.4, mais estas ferramentas exclusivas da equipe:\n\n### Criar carrossel com IA\n1. No Calendário, tocar em \"Criar carrossel com IA\".\n2. Escrever o tema, escolher o número de lâminas (3 a 10), o modelo (Escuro, Claro ou Destaque), as cores de fundo, texto e destaque, a marca do topo e o @ do rodapé.\n3. Tocar em \"Gerar lâminas e legenda\". A IA escreve as lâminas e a legenda; o sistema desenha as artes (1080 x 1350).\n4. Editar os textos (a arte atualiza na hora), escolher o tipo, marcar \"Publicar agora\" se quiser e tocar em \"Agendar carrossel\". \"Baixar imagens\" salva as artes.\n\n### Criar imagem com o ChatGPT\n1. Tocar em \"Criar imagem com o ChatGPT\" e descrever a cena.\n2. Escolher o formato (Quadrado 1:1, Retrato 4:5 ou Vertical 9:16), as cores da marca e se pode ter texto escrito.\n3. Tocar em \"Gerar imagem\". Depois enviar a logo original (de preferência PNG com fundo transparente; fica guardada naquele aparelho) e escolher a posição.\n4. Tocar em \"Gerar legenda (Claude)\" ou escrever, escolher o tipo e tocar em \"Agendar post\". Também dá para \"Baixar imagem\" ou \"Gerar outra\".\n- Cada imagem é cobrada pela OpenAI e existe um limite de imagens por dia, somando todos os clientes (30 por padrão). A imagem gerada fica guardada 3 dias.\n- A IA não desenha logos nem pessoas reais conhecidas.\n\n### Revisar vídeo com o Gemini\n1. Tocar em \"Revisar vídeo com o Gemini\" (ou \"Revisar com o Gemini\" num post de vídeo, ou \"Revisar vídeo (Gemini)\" numa pauta).\n2. Escolher o vídeo (MP4 ou MOV, até 200 MB) e, se quiser, escrever uma observação.\n3. Tocar em \"Analisar vídeo\". O Gemini assiste até os 3 primeiros minutos e devolve: nota geral, se está pronto para publicar, nota e sugestão para o gancho dos 3 primeiros segundos, trechos arrastados com o tempo, texto na tela, áudio, final, ajustes em ordem de importância e pontos fortes.\n- Pode levar alguns minutos. As últimas 5 análises do mesmo post ou pauta ficam em \"Análises anteriores\".\n- Cada análise é cobrada pelo Google e existe um limite de análises por dia, somando todos os clientes (20 por padrão).\n\n### Ações da equipe em cada post\nBotão | O que faz\nEnviar p/ aprovação | Abre o WhatsApp do cliente com a mensagem e o link de aprovação.\nCopiar link | Copia o link de aprovação.\nEditar legenda | Muda a legenda antes da aprovação. Se o cliente tinha pedido ajuste, o post volta para \"aguardando aprovação\".\nAprovar | Aprova no lugar do cliente e agenda.\nRemover | Tira da fila (agendado ou em aprovação).\nReenviar | Tenta de novo um post que falhou ou saiu com ressalva.\nImpulsionar | Cria um anúncio com um post já publicado (seção 5.7).\nAbrir pauta / Ver roteiro | Quando o post nasceu de uma pauta da esteira.\nPara trocar o vídeo de um post depois de pronto, é preciso remover e subir de novo: o sistema não troca a mídia de um post existente."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.4 Produção (esteira) para a equipe",
  "x": "- \"Sugerir pautas\": a IA sugere 6 pautas com gancho e motivo; marcar as que quer e tocar em \"Adicionar à esteira\".\n- \"+ Nova pauta\": título, etapa, responsável, prazo, observações, roteiro e legenda.\n- No card: \"Gerar roteiro com IA\" (roteiro de 30 a 60 segundos em 6 takes: gancho, problema, consequência, nova perspectiva, solução e chamada; a pauta passa para Roteiro).\n- \"Gerar legenda do roteiro\" (precisa ter roteiro).\n- \"Virar post\": leva para o Calendário com a legenda do card já no campo; escolher um arquivo só. O post leva o título e o roteiro da pauta.\n- \"Capa com o ChatGPT\" e \"Revisar vídeo (Gemini)\" a partir da pauta.\n- \"Excluir pauta\".\n- Em Resultados, as pautas sugeridas pelo Gemini têm o botão \"+ Adicionar à esteira\"."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.5 Agenda de diárias (gravações)",
  "x": "Captações de todos os clientes, com equipe e equipamento. \"+ Nova diária\" pede: cliente (ou \"interna\"), título, data, início, fim, status (a confirmar, confirmada, realizada ou cancelada), local, equipe, equipamento e notas.\n- Em cada diária: \"Editar\", \"Google Agenda\" (põe aquela diária na agenda na hora), \"iPhone/Outlook\" (baixa o arquivo da agenda, com lembrete 12 horas antes) e \"Lembrar cliente\" (abre o WhatsApp do cliente com a confirmação da diária).\n- \"Minha agenda no Google\": cria um link pessoal para assinar uma vez no Google Agenda (ou iPhone/Outlook). Depois as diárias entram sozinhas. Dá para escolher só as diárias com o próprio nome no campo Equipe ou todas da LND. \"Trocar link\" invalida o antigo; \"Desligar\" para de funcionar. O Google pode levar algumas horas para atualizar agendas assinadas.\n- O cliente vê as próximas diárias da empresa em \"Meu plano\", mas não edita."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.6 Caixa de entrada para a equipe",
  "x": "Igual à seção 4.5, e só a equipe liga ou desliga a \"Resposta automática com IA\" de cada cliente (o sistema pede confirmação). A primeira rodada acontece em até 30 minutos, dentro do horário das 8h às 21h30."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.7 Tráfego para a equipe",
  "x": "### Conectar conta de anúncios\nEm Tráfego, \"Conectar\" na Meta, Google ou TikTok, com o login de quem administra a conta de anúncios do cliente. Se a conta da rede social já dá acesso, o sistema avisa \"Já conectada usando a conta da rede social.\"\n\n### Impulsionar um post publicado\n1. No post publicado (Calendário ou dia), tocar em \"Impulsionar\".\n2. Escolher a conta de anúncio (Meta ou TikTok; o Google não impulsiona post).\n3. Vídeo precisa de nota do gancho: tocar em \"Checar gancho com o Gemini\". A nota mínima para impulsionar é 6 de 10 (o administrador pode mudar). Gancho abaixo do mínimo bloqueia o impulso.\n4. Escolher o objetivo: \"Mensagens no Direct\" (recomendado), \"Engajamento\", \"Visualizações do vídeo\", \"Visitas ao perfil/site\" ou \"Alcance\".\n5. Escolher o público: \"Automático da Meta\" (recomendado) ou manual com idade. Para a própria LND o padrão é manual de 25 a 54 anos.\n6. Informar o investimento total (mínimo R$ 5) e a duração (1 a 30 dias).\n7. \"Onde mostrar\": buscar cidades ou estados (até 10; cidades com raio de 17 a 80 km). Sem local, o anúncio vai para o Brasil todo.\n8. Marcar \"Confirmo o investimento, cobrado na conta de anúncios do cliente.\" e tocar em \"Impulsionar\". Pode levar até 1 minuto; não fechar a tela.\n\n### Regras do impulsionamento\n- Só posts já publicados.\n- O cliente precisa ter a \"Verba mensal máxima de anúncios\" no cadastro. O sistema bloqueia o impulso que passa da verba do mês (somando os impulsos já feitos no mês).\n- \"Mensagens no Direct\" só funciona se a legenda ou o vídeo pedirem para chamar no Direct (ex.: \"Me chama no Direct com a palavra SISTEMA\"). Senão o sistema bloqueia e pede outro objetivo.\n- Post do Facebook com objetivo de mensagem leva para o Messenger da Página, não para o Direct.\n- O TikTok não tem anúncio de mensagem: o sistema usa Engajamento. Na Meta, \"Visitas\" vira Engajamento porque post do Instagram não tem link.\n- Depois de enviado, o anúncio fica em análise na Meta.\n\n### Teste entre dois vídeos\n\"Testar dois vídeos\" cria dois impulsionamentos iguais (mesma verba, dias, objetivo, público e local), um para cada vídeo publicado, só na Meta. O valor informado é por vídeo, então o teste gasta o dobro. Quando os dois já gastaram, o sistema aponta o vencedor pelo menor custo por resultado (ou pelas pessoas alcançadas por real, se não houver resultados).\n\n### Campanhas\n- \"Pausar\" e \"Ativar\" (pede confirmação).\n- \"Alterar orçamento\": por dia ou total. O sistema não deixa passar da verba mensal do cliente (por dia x 30).\n- \"Excluir campanha\": não tem volta. Apaga a campanha com os conjuntos e anúncios dela. É preciso digitar EXCLUIR e marcar a confirmação. Para só parar de gastar, use \"Pausar\"."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.8 Resultados para a equipe",
  "x": "- \"Gerar feedback\": a IA analisa os números do período e escreve um relatório pronto para mandar no WhatsApp. Botões \"Copiar texto\" e \"Enviar no WhatsApp\". Depois de gerado, o cliente vê em \"Análise da LND\".\n- \"O que os melhores vídeos têm em comum\": o Gemini assiste aos 3 vídeos com mais alcance (30 ou 90 dias) e mostra o padrão, com pautas para repetir. Precisa de pelo menos 2 vídeos com resultado no período."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6.1 Painel",
  "x": "- Testes de funcionamento: \"Testar IA\" (legendas), \"Testar chave\" do ChatGPT e do Gemini (os testes não gastam nada).\n- Visão geral: clientes, contas conectadas, pessoas com acesso, publicações no mês e situação de cada cliente.\n- \"Capacidade da equipe\": quantos vídeos por mês a equipe consegue entregar e quantos foram vendidos.\n- Próximas diárias e \"Relatórios do mês\" (gerados no dia 1º; \"Gerar agora\", \"Enviar por e-mail\", \"Enviar no WhatsApp\").\n- Equipe cadastrada, com o último acesso de cada pessoa."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6.2 Financeiro",
  "x": "- Receita recorrente por mês, recebido no mês, a receber, em atraso e gráfico dos últimos 6 meses.\n- Contratos (\"+ Contrato\"): cliente, serviço, valor, mensal ou pagamento único, dia de vencimento, início, fim, se foi assinado, link do contrato e observações. \"Marcar como recebido\", \"Desfazer pagamento do mês\" e \"Cobrar no WhatsApp\".\n- Contratos vencendo em 30 dias.\n- Cópias de segurança: o sistema guarda uma cópia de todos os dados toda segunda-feira de madrugada (as 12 mais recentes). \"Fazer cópia agora\" e \"Baixar\". Pode mandar a cópia também para uma pasta do Google Drive."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6.3 Vendas",
  "x": "- Vendas feitas no site: pagas, aguardando, canceladas, assinaturas ativas e recibos pendentes.\n- Em cada venda: \"Enviar recibo no WhatsApp\", \"Reenviar por e-mail\", \"Marcar como pago\" (venda recebida por fora), \"Cancelar\" (só se não foi paga), \"Atualizar assinatura\" e \"Cancelar assinatura\" (precisa tocar duas vezes para confirmar).\n- \"Pacotes à venda no site\": nome, preço, mensal ou avulso, se aparece no site, forma de venda (pagamento online ou contrato à parte), grupo e descrição.\n- \"Leads\": contatos do formulário da home e pedidos de teste grátis, com status Novo, Contatado, Teste ativado, Fechado ou Descartado, e botões \"Chamar no WhatsApp\" e \"Mandar e-mail\"."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6.4 Equipe e Clientes",
  "x": "- Equipe: \"+ Novo cadastro\" cria um membro da equipe ou um cliente com nome de usuário, PIN inicial, perfil, clientes que pode ver, função, telefone e e-mail (o e-mail recebe os avisos). \"Editar cadastro\", \"Novo PIN\" e \"Remover acesso\".\n- Clientes: cadastro completo de cada empresa e status Ativo, Teste grátis, Pausado ou Encerrado. Cliente encerrado some para a equipe e para o próprio cliente, mas o histórico fica guardado. Criar um cliente já cria o perfil dele para conectar as redes.\n- Clientes de plano mensal sem aprovação ligada aparecem num aviso, com o botão para ligar a aprovação de todos de uma vez.\n\n### Campos do cadastro que mudam o trabalho da IA\nTom de voz das legendas, chamada para ação, hashtags fixas, o que evitar nas legendas, nomes com grafia certa (a IA escreve sempre assim e o sistema corrige nomes parecidos), exemplo de legenda ideal (a IA copia o estilo), segmento, cidade e observações. Para clientes da advocacia, a IA segue automaticamente as regras do Provimento 205/2021 da OAB: nada de tom de venda, promessa de resultado, preço ou captação de clientes."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.1 Pacotes cadastrados no sistema",
  "x": "Valores padrão cadastrados no sistema em 11/12/2026. O administrador pode mudar preços e pacotes a qualquer momento: antes de citar um valor, mande a pessoa para producoeslnd.com.br/contratar.\nPacote | O que inclui | Valor | Cobrança\nLND Presença | Até 15 vídeos/mês, até 1 diária de captação | R$ 5.900 | Mensal\nLND Impacto (recomendado) | Até 30 vídeos/mês, até 2 diárias, publicação automática inclusa | R$ 8.900 | Mensal\nLND Domínio | Até 45 vídeos/mês, até 3 diárias, publicação automática inclusa; contrato recomendado de 3 ou 6 meses | R$ 11.900 | Mensal\nLND Dia de Conteúdo | 1 diária intensiva, 10 a 15 conteúdos | R$ 3.500 | Avulso\nLND Automação Essencial | O cliente sobe os vídeos; o sistema publica em até 4 redes com legenda por IA e relatório mensal. Rede extra + R$ 39/mês | R$ 197 | Mensal\nLND Automação Gerenciada | A equipe sobe, revisa legendas, agenda e manda o feedback mensal. Até 4 redes. Rede extra + R$ 39/mês | R$ 697 | Mensal\nAutomação Gerenciada, adicional LND Presença | Para clientes do Presença: a LND também publica e acompanha | R$ 297 | Mensal\nGestão de Tráfego Essencial | Meta, verba de até R$ 5 mil/mês, relatório mensal. Verba à parte | R$ 1.497 | Mensal\nGestão de Tráfego Pro | Meta, Google e TikTok, verba de até R$ 15 mil/mês, otimização semanal, relatório quinzenal. Verba à parte | R$ 2.497 | Mensal\nFoto de Produto Essencial | Meia diária (até 4h), até 30 fotos tratadas, entrega em até 7 dias úteis | R$ 1.490 | Avulso\nFoto Catálogo | 1 diária (até 8h), até 60 fotos, entrega em até 10 dias úteis | R$ 2.490 | Avulso\nFoto Campanha | 2 diárias, até 120 fotos; modelos e locação à parte | R$ 4.490 | Avulso\nFoto Recorrente | 1 diária por mês, até 40 fotos | R$ 1.990 | Mensal\nImplantação do Atendimento com IA | Configuração no WhatsApp oficial; obrigatória para os planos de atendimento | R$ 1.497 | Único\nAtendimento IA Essencial | IA 24h no WhatsApp, até 1.000 conversas/mês. Taxas da Meta à parte | R$ 597 | Mensal\nAtendimento IA Pro | Até 3.000 conversas/mês, agendamento, follow-up, leads em planilha ou CRM. Taxas da Meta à parte | R$ 997 | Mensal\nSocial Media Completo | Contrato próprio, escopo sob medida | a partir de R$ 1.997 | Proposta\nVideocast para Empresas | Contrato próprio, por temporada ou episódio | a partir de R$ 3.500 | Proposta\nDiárias adicionais, viagens, cenografia e produções especiais são orçadas à parte. Verba de anúncios e taxas de mensagens do WhatsApp cobradas pela Meta são pagas pelo cliente, direto nas plataformas."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.2 Como contratar online (producoeslnd.com.br/contratar)",
  "x": "1. Escolher o pacote e tocar em contratar. Pacotes de \"contrato próprio\" mostram \"Pedir proposta\", que abre o WhatsApp.\n2. Nos planos mensais, escolher como pagar: \"Assinatura mensal no cartão\" (renova sozinha todo mês, com recibo a cada renovação, e pode cancelar quando quiser) ou \"Pagar só este mês\" (Pix, cartão ou boleto; no mês seguinte paga de novo).\n3. Preencher nome, empresa, WhatsApp com DDD e e-mail e marcar o aceite dos Termos de Uso e da Política de Privacidade.\n4. Tocar em \"Ir para o pagamento\" e concluir no Mercado Pago.\n5. Ao voltar, a página confirma o pedido. Pix costuma confirmar na hora; boleto leva até 2 dias úteis.\n6. O recibo, com o período contratado, chega no e-mail informado. A equipe chama para agendar o planejamento e a captação.\n- Período: plano mensal vale um mês a partir do dia do pagamento; pacote avulso tem a diária a agendar em até 30 dias.\n- A LND não recebe nem guarda dados de cartão: o pagamento é todo no Mercado Pago.\n- Se aparecer \"Muitas tentativas\", esperar um pouco: o site limita 5 pedidos por hora para o mesmo e-mail.\n- Na assinatura, o e-mail precisa ser diferente do e-mail da conta da LND no Mercado Pago.\n- Se o pagamento falhar: \"Nada foi cobrado. Você pode tentar de novo ou falar com a gente no WhatsApp.\"\n- Se a contratação online estiver fora do ar, a página diz para falar pelo WhatsApp."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.3 Teste grátis da Publicação Automática",
  "x": "- Página: producoeslnd.com.br/publicacao-automatica. 7 dias grátis, sem cartão.\n- Formulário: nome, empresa, WhatsApp com DDD, e-mail, quais redes usa e aceite dos termos. Depois aparece \"Pedido recebido! Em breve a equipe da LND chama você no WhatsApp para liberar o acesso.\"\n- A equipe cria o acesso e ajuda a conectar as redes. Depois do teste, a pessoa escolhe o plano e paga com Pix ou assinatura no cartão."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.4 Formulário de contato do site",
  "x": "Na página inicial, \"Falar com a LND\" pede nome, e-mail, número, empresa e mensagem. O contato chega para a LND na hora. O site diz que só 6 projetos entram na agenda por mês e que a LND avalia se o projeto faz sentido."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.5 Cancelamento, arrependimento e direitos",
  "x": "- Assinatura: cancela quando quiser, pela conta do Mercado Pago ou falando com a LND. As próximas cobranças param e o mês pago vale até o fim.\n- Arrependimento: em compras pela internet, até 7 dias depois do pagamento, com devolução integral, se o serviço ainda não foi prestado. Se parte já foi feita (diária realizada, conteúdos entregues), o valor correspondente pode ser descontado.\n- Conteúdos finalizados e pagos podem ser usados pelo cliente por tempo indeterminado. Os arquivos brutos ficam com a LND, salvo combinado.\n- A LND pode mostrar os trabalhos no portfólio, a menos que o cliente peça por escrito para não mostrar.\n- O cliente garante o direito de uso de marcas, músicas e imagens de pessoas e passa informações corretas de preços e produtos.\n- Dados pessoais (LGPD): a pessoa pode pedir para acessar, corrigir, apagar ou transferir os dados pelo WhatsApp (21) 97013-1471 ou pelo e-mail dos termos. A LND responde em até 15 dias.\nPedido de cancelamento, reembolso ou dados pessoais sempre vai para uma pessoa da equipe (Parte 10)."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "8.2 De clientes",
  "x": "P: Como entro no sistema?\nR: Em producoeslnd.com.br/sistema, com o usuário e o PIN que a LND passou. Se ainda não tem acesso, eu peço para a equipe.\nP: Onde aprovo os vídeos?\nR: Pelo link que a equipe manda no WhatsApp ou dentro do sistema, em \"Meu plano\", na parte \"Para aprovar\".\nP: Aprovei tarde, o post saiu em outro horário. Por quê?\nR: O horário previsto só é mantido se a aprovação chegar até 10 minutos antes. Depois disso o post vai para o próximo horário livre daquele tipo de conteúdo.\nP: Como peço para mudar um vídeo ou legenda?\nR: Toque em \"Pedir ajuste\" no link ou em \"Meu plano\" e escreva o que precisa mudar. A equipe recebe na hora, ajusta e manda de novo.\nP: Quantos vídeos ainda tenho no mês?\nR: Em \"Meu plano\" aparece quantos já foram usados e o limite do plano. Se precisar de mais, use \"Pedir mais vídeos\".\nP: Sobra vídeo para o mês seguinte?\nR: Não. A quantidade do plano vale por mês e não acumula, salvo combinado por escrito.\nP: Por que não consigo subir vídeo?\nR: No seu plano quem publica é a equipe LND, e você acompanha e aprova. Se quiser publicar por conta própria também, eu passo para a equipe avaliar.\nP: Por que os números de Resultados são maiores que os de Meu plano?\nR: Resultados conta cada rede separado e inclui stories e posts feitos direto nas redes. \"Meu plano\" conta só os posts que a LND publicou pelo sistema.\nP: Quando chega o relatório?\nR: No dia 1º de cada mês, no e-mail do seu cadastro. Ele também fica em \"Meu plano\".\nP: Meu anúncio está \"Ativa · ainda sem gasto registrado\".\nR: Não é erro: a Meta debita uma vez por dia e poucas impressões custam centavos. Se aparecer \"Parada: conta sem forma de pagamento\", aí é preciso cadastrar ou recarregar o pagamento no Gerenciador de Anúncios.\nP: Posso impulsionar um post sozinho?\nR: Os impulsionamentos são feitos pela equipe LND, dentro da verba mensal combinada. Posso pedir para a equipe.\nP: A IA responde os comentários sozinha?\nR: Se a resposta automática estiver ligada para sua empresa, a IA responde comentários simples a cada 30 minutos, das 8h às 21h30. Reclamações e dúvidas específicas ficam para a equipe.\nP: Como conecto uma rede nova?\nR: Em \"Contas\", toque em \"Conectar\" na rede e faça o login na tela oficial dela. Volta sozinho para o sistema.\nP: Posso ver quando é a próxima gravação?\nR: Sim, em \"Meu plano\", na parte \"Próximas captações\"."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "8.3 Da equipe",
  "x": "P: Por que o post foi para outro horário?\nR: Cada mídia ocupa o próximo horário livre do tipo dela, pelo menos 10 minutos à frente. Se o cliente aprovar depois do prazo, o sistema também empurra para o próximo horário livre.\nP: Não consigo impulsionar o vídeo.\nR: Confira: o post está publicado; o gancho tem nota do Gemini de pelo menos 6; a verba mensal está no cadastro e não estoura; e, se o objetivo é Mensagens no Direct, a legenda ou o vídeo pedem para chamar no Direct.\nP: Como faço a diária aparecer no meu Google Agenda?\nR: Em Agenda, \"Minha agenda no Google\": crie o link e adicione uma vez. Para pôr uma diária na hora, use o botão \"Google Agenda\" dela.\nP: O cliente pediu ajuste. E agora?\nR: Em \"Hoje\" ou no sino aparece o pedido. Use \"Editar legenda\" (o post volta para aprovação) ou, se for o vídeo, remova e suba de novo. Depois toque em \"Enviar p/ aprovação\".\nP: Como saio do sistema?\nR: No botão com o seu nome, no topo, \"Sair do sistema\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "Parte 9. Problemas comuns e como resolver",
  "x": "Mensagens que podem aparecer na tela, o que querem dizer e o que orientar. Quando a solução depende de configuração da LND, passe para a equipe.\nMensagem na tela | O que fazer\nSua sessão expirou. Entre de novo. | Entrar de novo com usuário e PIN.\nCódigo de verificação incorreto. | Usar o código novo do app autenticador e conferir se o horário do celular está certo.\nVocê não tem acesso a este cliente. / Nenhum cliente liberado para você ainda. | A equipe libera o cliente para aquele usuário.\nSó a equipe LND pode ... | Ação da equipe. Passar o pedido para a equipe.\nA conexão com uma das redes expirou. Vá em Contas e conecte essa rede de novo. | Em \"Contas\", conectar aquela rede de novo.\nNenhuma conta ativa. Conecte as redes em Contas. | Conectar pelo menos uma rede ou reativar uma conta pausada.\nFormato não aceito. / Formato de mídia não aceito por alguma das redes. | Usar JPG, PNG, WebP, MP4 ou MOV.\nArquivo grande demais para alguma das redes. | Exportar uma versão mais leve.\nA proporção da mídia não é aceita por alguma das redes. | Reels e TikTok pedem vídeo vertical 9:16.\nA duração do vídeo não é aceita por alguma das redes. | Ajustar a duração do vídeo.\nA legenda passou do limite de caracteres de alguma das redes. | Encurtar a legenda (máximo 2.200).\nO Threads aceita no máximo 500 caracteres... | Tocar em \"Reenviar\": o sistema manda a versão curta só para o Threads.\nA legenda está vazia. / A legenda parece o nome do arquivo. | Escrever a legenda ou deixar a IA gerar.\nSem horário livre ... para este tipo. | Criar mais horários em \"Horários\" ou escolher outro tipo.\nCrie um tipo de conteúdo em Horários. | Criar pelo menos um tipo com horário.\nCarrossel ... não vai para ... / Foto não vai para ... | Aviso normal: algumas redes não aceitam carrossel ou foto.\nA IA demorou demais. / A IA está sobrecarregada agora. | Tentar de novo em 1 minuto ou escrever a legenda à mão.\nA conta da IA está sem créditos. / A IA ainda não foi configurada. | Problema de configuração da LND. Passar para a equipe.\nLimite de ... imagens / análises de vídeo por dia atingido. | Libera no dia seguinte. A equipe pode aumentar o limite.\nLimite do plano da Zernio atingido. / O plano atual permite só X contas conectadas. | Configuração da LND. Passar para a equipe.\nA caixa de entrada precisa do complemento Inbox... / Os resultados precisam do Analytics... | Configuração da LND. Passar para a equipe.\nA Zernio está instável agora. | Tentar de novo em alguns minutos.\nLink de aprovação inválido ou expirado. | Pedir um link novo à equipe.\nOutra pessoa salvou ao mesmo tempo. Tente de novo. | Tocar de novo no botão.\nPassa da verba do mês... / Defina a verba mensal de anúncios... | A equipe ajusta a verba no cadastro do cliente, com o ok dele.\nGancho fraco: nota X/10... | Impulsionar outro vídeo ou regravar a abertura.\nCom o objetivo \"Mensagens no Direct\", o post precisa pedir para chamar no Direct... | Escolher outro objetivo ou outro post.\nA Meta recusou o valor... | Aumentar o investimento ou diminuir os dias.\nEste post foi publicado numa conta que não está ligada à conta de anúncios... | Impulsionar um post da conta da empresa ligada ao Meta Ads.\nMuitas tentativas. Tente de novo mais tarde. (no site) | Esperar e tentar depois, ou chamar no WhatsApp."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "Parte 11. Horários automáticos do sistema",
  "x": "Tudo no horário de Brasília.\nO quê | Quando\nResposta automática de comentários (clientes com ela ligada) | A cada 30 minutos, das 8h às 21h30\nConferência das assinaturas no Mercado Pago | Todo dia às 7h20\nAviso de fila de posts vazia | Todo dia às 9h10\nConferência dos anúncios | Todo dia às 9h, 13h e 17h\nRelatório mensal de cada cliente | Dias 1 e 2 de cada mês, um cliente por vez\nCópia de segurança dos dados | Toda segunda-feira, de madrugada (guarda as 12 últimas)\nAtualização da situação dos posts | Sempre que alguém abre o Calendário ou o Histórico, e a cada 90 segundos com a tela aberta\nSino de avisos da equipe | Atualiza a cada minuto"
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "Parte 12. Glossário",
  "x": "Palavra | Significado\nPost / publicação | Uma foto, vídeo ou carrossel com legenda, enviado para as redes conectadas.\nTipo de conteúdo | Categoria do post (ex.: Comercial, Complementar), cada uma com horários próprios.\nHorário livre | O próximo horário do tipo que ainda não tem post marcado.\nCom ressalva | Post que saiu em parte das redes e falhou em alguma.\nAprovação | Etapa em que o cliente aprova ou pede ajuste antes de o post ir ao ar.\nPauta | Ideia de vídeo na esteira de produção.\nEsteira / Produção | O caminho do vídeo: Pauta, Roteiro, Captação, Edição, Aprovação, Agendado, Publicado.\nDiária | Dia (ou período) de gravação da equipe na empresa do cliente.\nCaptação | Gravação.\nGancho | Os 3 primeiros segundos do vídeo, que fazem a pessoa parar de rolar a tela.\nImpulsionar | Transformar um post já publicado em anúncio pago.\nVerba mensal | O valor máximo que o cliente aceita investir em anúncios por mês.\nCota do plano | Quantos vídeos o plano inclui por mês.\nAutoatendimento | Quando o próprio cliente sobe e agenda os posts (plano de automação).\nSino | Os avisos da equipe dentro do sistema.\nZernio | Empresa parceira que liga o sistema às redes sociais."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "1. Vídeos avulsos: orçamento em PDF (novidade de 12/12)",
  "x": "Nova aba \"Vídeos avulsos\" no sistema, para a equipe e o administrador. Serve para orçar trabalhos que não fazem parte de um plano mensal, como uma gravação pontual com drone ou a edição de um material que o cliente já tem. O sistema gera um PDF de orçamento no layout da LND, pronto para mandar ao cliente. O cliente não tem acesso a essa aba: ele só recebe o PDF."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "1.1 Os três tipos de serviço (novidade de 12/12)",
  "x": "Tipo | O que é | O que o PDF mostra\nSó captação | A LND grava e entrega o material sem edição. | Data da gravação, local e o que inclui.\nCaptação e edição | A LND grava e entrega os vídeos editados. | Data da gravação, local, quantos vídeos editados são entregues e a regra de alterações.\nEdição avulsa | A LND só edita o material que o cliente manda. Não tem gravação. | Prazo de entrega no lugar da data da gravação e do local, quantos vídeos editados são entregues e a regra de alterações.\nUm orçamento pode ter de 1 a 4 opções, de tipos iguais ou diferentes, para o cliente escolher uma."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "1.2 O que vem no PDF que o cliente recebe (novidade de 12/12)",
  "x": "- Cabeçalho \"LND PRODUÇÕES · ORÇAMENTO\", o título do projeto e um subtítulo.\n- Contratante, data de emissão, validade (em dias), serviço, e data da gravação e local (ou, na edição avulsa, prazo de entrega). Sem data marcada, aparece \"A confirmar\".\n- \"ESCOLHA A SUA OPÇÃO\" (ou \"PROPOSTA\", quando há uma opção só): cada opção com o tipo, o nome, o valor e a lista do que inclui. Nas opções com edição: \"Entrega: N vídeos editados\" e a regra de alterações.\n- \"CONDIÇÕES DE PAGAMENTO\": sinal no ato da contratação e saldo na entrega do material, com a tabela de sinal e saldo de cada opção. Se o sinal for 100%, aparece \"Pagamento integral no ato da contratação\"; se for 0%, \"Pagamento integral na entrega do material\".\n- A linha do Pix da LND, quando o administrador cadastrou a chave.\n- Uma nota no fim. A nota padrão é: \"Horas adicionais de captação e demandas fora do escopo são orçadas separadamente. Orçamento sujeito a confirmação de data, local e horário da gravação.\" Na edição avulsa: \"Demandas fora do escopo são orçadas separadamente.\"\n\n### Valores padrão que costumam aparecer no PDF\nA equipe pode mudar cada um deles. O que vale para o cliente é sempre o que está escrito no PDF dele.\n- Validade: 30 dias.\n- Sinal: 50% no ato da contratação e 50% na entrega do material.\n- Alterações nas opções com edição: as 3 primeiras são gratuitas e, a partir da 4ª, cada alteração custa R$ 25,00.\n[O que nunca sai no PDF e nunca se fala com o cliente] O PDF do cliente nunca mostra transporte nem alimentação da equipe, nem como o valor foi calculado. O valor de cada opção é o preço fechado do serviço. Se o cliente perguntar se o deslocamento está incluído ou como o preço foi montado, diga que o valor do PDF é o valor fechado da opção, e que horas adicionais e demandas fora do escopo são orçadas à parte. Se ele insistir, passe para a equipe."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "1.4 Perguntas do cliente sobre o orçamento (novidade de 12/12)",
  "x": "P: Até quando vale o orçamento?\nR: Pela validade escrita no PDF, contada da data de emissão. O padrão é 30 dias.\nP: Como eu pago?\nR: Como está em \"Condições de pagamento\" no seu PDF. O padrão é 50% de sinal no ato da contratação e 50% na entrega do material, e o PDF traz a chave Pix da LND.\nP: Quantas alterações posso pedir?\nR: Nas opções com edição, a regra está no PDF. O padrão é: as 3 primeiras alterações são gratuitas e, a partir da 4ª, cada uma custa R$ 25,00.\nP: Quero a opção 2. Como fecho?\nR: Ótimo! Vou passar para a equipe registrar a opção e combinar o sinal e a data com você.\nP: Posso mudar o que está no orçamento?\nR: Pode. A equipe ajusta e manda um PDF novo. Vou passar o pedido para eles.\nP: O orçamento venceu.\nR: A equipe pode refazer com a data de hoje. Vou passar o pedido para eles; os valores podem mudar.\nP: Vocês editam um vídeo que eu já gravei?\nR: Sim, é a Edição avulsa. A LND edita o material que você manda e o orçamento traz o prazo de entrega e quantos vídeos editados você recebe."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "1.5 Para a equipe: como fazer um orçamento (novidade de 12/12)",
  "x": "[Uso interno] Esta seção é para orientar pessoas da equipe LND. Não repasse a clientes.\n1. Abrir a aba \"Vídeos avulsos\" e tocar em \"+ Novo orçamento\".\n2. Preencher contratante, título, subtítulo, serviço, emissão, validade, data da gravação (vazio = a confirmar), horário, prazo de entrega da edição (quando houver), local (como aparece no PDF) e endereço da gravação.\n3. Em \"Equipe e transporte\", preencher pessoas, diárias, refeições, carros e a ida e a volta em km e minutos. Se aparecer o botão \"Calcular rota\", ele preenche km e minutos pelo endereço; confira se o lugar achado é o certo. Se não aparecer ou der erro, digite os km e minutos (pode olhar no Google Maps ou no app do Uber).\n4. Deixar marcado \"Somar transporte e alimentação no valor de cada opção\" para que o valor do PDF já cubra esses custos. O cliente nunca vê esses números.\n5. Em \"Opções para o cliente\", escolher o tipo, a quantidade de vídeos entregues (nas opções com edição), o nome da opção, o valor do serviço e o que inclui (um item por linha). \"+ Adicionar opção\" vai até 4; \"Tirar\" remove.\n6. Conferir o sinal (%), a nota do fim do PDF (vazio = nota padrão) e a observação interna (não sai no PDF).\n7. Conferir a prévia com os totais, o sinal e o saldo de cada opção.\n8. Tocar em \"Salvar\" ou \"Salvar e baixar PDF\".\n- Na lista: a situação de cada orçamento (\"Rascunho\", \"Enviado\", \"Aprovado\" ou \"Recusado\") e os botões \"Baixar PDF\", \"Enviar PDF\" (no celular, abre o compartilhamento, como o WhatsApp), \"Editar\", \"Duplicar\" e \"Excluir\" (não tem volta).\n- Mude a situação para \"Aprovado\" quando o cliente fechar: o orçamento passa a aparecer no Financeiro, onde o administrador registra a opção fechada e os pagamentos.\n- Opções de Edição avulsa não somam transporte nem alimentação.\n- \"Valores\": a equipe ajusta os valores usados no cálculo. Só o administrador muda a chave Pix e a nota padrão do PDF.\n- Cada orçamento guarda os valores do dia em que foi feito. Ao editar um orçamento antigo, a opção \"Usar os valores de hoje\" aparece quando os valores mudaram.\n- Mensagens da rota: \"Preencha o endereço da gravação.\", \"Não achei o endereço...\", \"Não achei um caminho de carro entre os dois endereços.\" e \"O limite diário grátis... acabou\". Em todos os casos, dá para digitar km e minutos à mão."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "2. Avisos e recibos agora chegam por e-mail (novidade de 12/12)",
  "x": "O sistema não manda mais mensagens automáticas por WhatsApp (o serviço Bird foi desligado). Tudo o que o sistema avisa sozinho chega por e-mail, com o remetente LND Produções:\nE-mail | Quem recebe | Quando\nRecibo de compra e de renovação | Quem comprou no site | Quando o Mercado Pago confirma o pagamento e a cada renovação da assinatura\nRelatório mensal de resultados | O cliente, no e-mail do cadastro | Dia 1º de cada mês\nAviso de cota do plano | O cliente, no e-mail do cadastro | Quando passa de 80% dos vídeos do plano no mês (uma vez por mês)\nAvisos da equipe (os mesmos do sino) | Pessoas da equipe com e-mail no cadastro | Na hora de cada aviso\n- O cliente precisa ter e-mail no cadastro para receber relatório e aviso de cota. Se disser que não recebe, peça para olhar o spam e passe para a equipe conferir o e-mail cadastrado.\n- A equipe ainda pode mandar o recibo e o relatório pelo WhatsApp, à mão, pelos botões do sistema.\n- O link de aprovação continua sendo mandado pela equipe no WhatsApp, pelo botão \"Enviar p/ aprovação\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "3.1 Aprovação (novidade de 12/12)",
  "x": "- A aprovação vem ligada por padrão para clientes novos dos planos mensais de produção (LND Presença, LND Impacto, LND Domínio e os antigos Plano 15, 30 e 45). Esses posts só vão ao ar depois do \"Aprovar\" do cliente.\n- Em \"Meu plano\", quando há mais de um post esperando, aparece \"Aprovar todos (N)\".\n- Cada post mostra até quando aprovar para sair no horário previsto: \"Aprove até [dia] às [hora]\". O prazo é até 10 minutos antes do horário. Depois disso, o post vai para o próximo horário livre.\n- O link de aprovação pede o nome de quem aprova (obrigatório)."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "3.2 Quem opera o sistema (novidade de 12/12)",
  "x": "Nos planos de produção, só a equipe LND sobe, agenda, remove e reenvia posts, muda horários e pausa redes. O cliente acompanha, aprova, pede ajuste, vê resultados e anúncios e conecta as redes. No plano de automação (LND Automação Essencial), o cliente continua subindo e agendando os próprios posts. Quando um cliente sem permissão tenta uma ação da equipe, aparece \"Só a equipe LND pode ... Fale com a LND pelo WhatsApp.\""
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "3.3 Outras melhorias que o cliente vê (novidade de 12/12)",
  "x": "- \"Meu plano\" mostra os posts publicados nos últimos 30 dias com um botão para abrir cada post em cada rede.\n- Se o relatório do mês ainda não tem texto, \"Meu plano\" mostra o último relatório que tiver.\n- Produção mostra os vídeos do mês nas etapas Aprovação, Agendado e Publicado, mesmo os que subiram direto pelo Calendário (\"vídeo do mês\"). Para o cliente, a tela é só de leitura.\n- Caixa de entrada: o mesmo post publicado em várias redes aparece numa linha só, com o número de comentários de cada rede e o filtro \"Comentários novos\".\n- Tráfego: o cliente vê os anúncios, mas não aparecem mais os botões da equipe.\n- Resultados: separa os posts que a LND publicou dos feitos direto nas redes e abre mais rápido, mostrando os últimos números guardados enquanto atualiza.\n- Legenda que é só o nome do arquivo (ex.: \"IMG_2041\") é bloqueada e não vai ao ar. Se um post antigo saiu assim, o cliente vê \"Post publicado sem legenda\".\n- Nomes com grafia certa: o sistema escreve sempre do jeito cadastrado e corrige nomes parecidos nas legendas."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "3.4 Clientes da advocacia (novidade de 12/12)",
  "x": "A IA segue automaticamente o Provimento 205/2021 da OAB em legendas, roteiros, pautas e respostas: nada de tom de venda, promessa de resultado, preço, honorários ou captação de clientes. O agente também não sugere esse tipo de texto para esses clientes."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "4.1 Tela \"Hoje\" (novidade de 12/12)",
  "x": "A equipe agora abre o sistema na tela \"Hoje\": o que precisa de atenção em todos os clientes que a pessoa acessa, do mais urgente ao menos urgente. Tocar num item abre a tela certa.\n- Urgentes: pedido de ajuste do cliente; post que falhou nos últimos 7 dias; fila vazia (cliente que publica sem nada agendado nos próximos 3 dias).\n- Depois: comentários que a IA deixou para a equipe responder; posts esperando aprovação.\n- Embaixo: clientes em dia (com a data do próximo post) e as diárias de hoje e amanhã."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "4.2 Sino de avisos (novidade de 12/12)",
  "x": "- Aviso diário de fila vazia, às 9h10, no máximo um por cliente por dia.\n- Comentário que a resposta automática não respondeu vira aviso no sino (e no e-mail de quem tem e-mail no cadastro).\n- A resposta automática de comentários roda a cada 30 minutos, das 8h às 21h30. Comentários da madrugada são respondidos na primeira rodada da manhã."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "4.3 Esteira de produção (novidade de 12/12)",
  "x": "- A pauta vira post levando o título, o roteiro e a legenda (\"Virar post\"), e o card anda sozinho: Aprovação, Agendado, Publicado. Se o post for removido, o card volta para Edição.\n- O sistema guarda o dia em que o vídeo saiu da edição. Coloque o nome da pessoa no campo \"Responsável\" do card para o trabalho dela contar certo no mês.\n- \"Gerar roteiro com IA\" e \"Gerar legenda do roteiro\" continuam no card; \"Capa com o ChatGPT\" e \"Revisar vídeo (Gemini)\" foram adicionados."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "4.4 Agenda de diárias (novidade de 12/12)",
  "x": "- \"Minha agenda no Google\": cada pessoa cria um link pessoal e adiciona uma vez no Google Agenda (ou iPhone/Outlook). As diárias entram sozinhas, só as que têm o nome dela no campo \"Equipe\" ou todas, à escolha. O Google pode levar algumas horas para atualizar.\n- Cada diária também tem os botões \"Google Agenda\", \"iPhone/Outlook\" e \"Lembrar cliente\".\n- Depois da gravação, marque a diária como \"realizada\" e confira se o nome de quem gravou está no campo \"Equipe\": só a diária realizada conta no mês da pessoa."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.1 Regras novas para impulsionar (novidade de 12/12)",
  "x": "- Trava do gancho: um vídeo só pode ser impulsionado depois que o Gemini dá nota aos 3 primeiros segundos. A nota mínima é 6 de 10. Abaixo disso o sistema bloqueia e sugere como melhorar a abertura.\n- \"Mensagens no Direct\" só pode ser usado se a legenda ou o próprio vídeo pedirem para chamar no Direct. Senão o sistema pede outro objetivo.\n- Público: \"Automático da Meta\" é o recomendado para os clientes. Para a própria LND, o padrão é manual de 25 a 54 anos.\n- \"Testar dois vídeos\": dois impulsionamentos iguais, um para cada vídeo; o sistema mostra o vencedor pelo menor custo por resultado. O valor informado é por vídeo.\n- Todo impulso respeita a verba mensal de anúncios do cadastro do cliente."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "5.2 Campanhas (novidade de 12/12)",
  "x": "- \"Excluir campanha\" (Meta e Google): não tem volta. É preciso digitar EXCLUIR e confirmar. Para só parar de gastar, use \"Pausar\".\n- Os números da Meta (gasto, impressões, alcance e cliques) agora vêm ao vivo, iguais aos do Gerenciador de Anúncios.\n- Um alerta avisa a equipe às 9h, 13h e 17h quando a conta de anúncios fica sem pagamento, um anúncio é reprovado ou tem problema, ou um anúncio ativo fica mais de 1 dia sem gastar.\nSituação na tela | Como explicar ao cliente\nParada: conta sem forma de pagamento | A conta de anúncios está sem cartão ou sem saldo. Só volta a rodar depois de cadastrar ou recarregar no Gerenciador de Anúncios.\nAtiva · anúncio em análise na Meta | A Meta ainda está revisando o anúncio. É normal levar algumas horas.\nAtiva · ainda sem gasto registrado | Não é erro. A Meta debita uma vez por dia e poucas impressões custam centavos.\nA verba de anúncios é sempre paga pelo cliente, direto na plataforma, e não entra no valor dos pacotes da LND."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "6.1 Imagens com o ChatGPT (equipe) (novidade de 12/12)",
  "x": "A equipe descreve a cena e o ChatGPT gera a imagem nas cores da marca, em quadrado (1:1), retrato (4:5) ou vertical (9:16). A logo original do cliente é colocada por cima depois; a IA não desenha logos nem pessoas reais conhecidas. O Claude escreve a legenda e o post é agendado. Também serve para a capa de uma pauta. Existe um limite diário de imagens."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "6.2 Análise de vídeo com o Gemini (equipe) (novidade de 12/12)",
  "x": "- \"Revisar vídeo com o Gemini\": antes de publicar, o Gemini assiste ao vídeo (até os 3 primeiros minutos, arquivo de até 200 MB) e devolve nota geral, nota e sugestão para o gancho, trechos arrastados com o tempo, texto na tela, áudio, final e ajustes em ordem de importância.\n- \"O que os melhores vídeos têm em comum\" (em Resultados): o Gemini assiste aos 3 vídeos com mais alcance e sugere pautas para repetir o padrão, que podem ir direto para a esteira.\n- Existe um limite diário de análises."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "6.3 Quem faz o quê (novidade de 12/12)",
  "x": "IA | Função no sistema\nClaude | Textos: legendas, roteiros, pautas, carrossel, sugestões e respostas automáticas de comentários, relatórios.\nChatGPT | Só imagens.\nGemini | Só vídeos.\nMeta, Google e TikTok | Anúncios."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "6.4 Threads com legenda curta (novidade de 12/12)",
  "x": "O Threads aceita no máximo 500 caracteres. Quando a legenda é maior, o sistema manda para o Threads uma versão curta (sem as hashtags do fim e cortada no fim de uma frase). As outras redes recebem a legenda inteira. Se um post falhou no Threads por tamanho, \"Reenviar\" manda a versão curta."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.1 Financeiro novo (novidade de 12/12)",
  "x": "O Financeiro passou a mostrar entradas e saídas do mês: o que entrou, o que saiu, o que sobrou, o que falta receber e pagar, despesas, pagamentos à equipe, vídeos avulsos aprovados e lucro por cliente, com navegação por mês."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "7.2 Fichas da equipe (novidade de 12/12)",
  "x": "Na aba \"Equipe\", o administrador vê a ficha do mês de cada pessoa: diárias realizadas, vídeos entregues, pautas atrasadas e pagamentos. O cachê de cada pessoa é cadastrado pelo administrador e só ele vê.\nO que a equipe pode saber: as diárias contam quando estão marcadas como \"realizada\" na Agenda com o nome da pessoa no campo \"Equipe\", e os vídeos contam quando saem da edição na esteira com o nome no \"Responsável\". Dúvidas sobre valores vão para o administrador."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "8.1 De clientes e de quem ainda não é cliente (novidade de 12/12)",
  "x": "P: Não recebi o recibo pelo WhatsApp.\nR: Os recibos agora chegam por e-mail, no endereço informado na compra. Dá uma olhada também no spam. Se não estiver lá, eu peço para a equipe reenviar.\nP: Não recebi o relatório do mês.\nR: O relatório sai no dia 1º, no e-mail do seu cadastro, e também fica em \"Meu plano\". Se não chegou, a equipe confere o e-mail cadastrado.\nP: Por que meu post não saiu no horário?\nR: Quando a aprovação está ligada, o post precisa ser aprovado até 10 minutos antes do horário. Depois disso ele vai para o próximo horário livre.\nP: Por que no Threads a minha legenda está menor?\nR: O Threads aceita só 500 caracteres, então o sistema manda lá uma versão curta. Nas outras redes a legenda vai inteira."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "1. Aprovação dos conteúdos por e-mail (novidade de 18/12)",
  "x": "- Quando a LND prepara conteúdo novo para a empresa aprovar, o cliente recebe um e-mail da LND Produções com o assunto \"Conteúdo novo para você aprovar\" (ou \"N conteúdos novos para você aprovar\").\n- O e-mail tem o botão \"Ver e aprovar\". Ele abre uma página com todos os conteúdos que esperam o ok da empresa: o vídeo ou a foto, a legenda e o dia e a hora previstos de cada um.\n- Na página dá para tocar em \"Aprovar\" em cada conteúdo, ou em \"Aprovar todos\" de uma vez. Para pedir mudança, é só tocar em \"Pedir ajuste\" e escrever o que precisa mudar.\n- Não precisa de usuário nem de PIN. A página só pede o nome de quem está aprovando, e o aparelho lembra o nome na próxima vez.\n- Os e-mails saem de hora em hora, das 8h às 20h. Um conteúdo preparado de noite gera o e-mail na manhã seguinte.\n- Prazo: para sair no horário previsto, o conteúdo precisa ser aprovado até 10 minutos antes desse horário. Se a aprovação chegar depois, ele vai para o próximo horário livre.\n- Quando o prazo está perto (menos de 20 horas) e o conteúdo ainda não foi aprovado, o cliente recebe um e-mail de lembrete, uma vez só.\n- Depois de um pedido de ajuste, a equipe arruma e o conteúdo volta para aprovação, com novo aviso.\n- Quem já usa o sistema continua podendo aprovar em \"Meu plano\", na parte \"Para aprovar\".\n[Cuidado com o link] O link do e-mail é da empresa. Quem tiver o link consegue aprovar os conteúdos. Oriente o cliente a não repassar o link para fora da empresa.\nP: Não recebi o e-mail de aprovação.\nR: Peça para conferir a caixa de spam e a pasta Promoções. O e-mail vai para o endereço que está no cadastro da empresa na LND. Se ainda assim não chegou, diga que a equipe vai conferir o e-mail do cadastro e mandar o link pelo WhatsApp.\nP: Posso aprovar pelo celular?\nR: Pode. A página de aprovação funciona no navegador do celular, sem instalar nada e sem senha.\nP: Aprovei e o post saiu em outro horário.\nR: Se a aprovação chegou com menos de 10 minutos para o horário previsto, ou depois dele, o sistema coloca o post no próximo horário livre da empresa. A equipe pode ajustar o horário se precisar."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "1. Aprovação dos conteúdos por e-mail (equipe LND) (novidade de 18/12)",
  "x": "- O botão \"Enviar p/ aprovação\" de cada post agora manda pelo WhatsApp um link só da empresa, com todos os conteúdos pendentes. \"Copiar link\" copia esse mesmo link. Os links antigos, de um post só, continuam funcionando.\n- Na aba \"Hoje\", o aviso \"N posts esperando aprovação do cliente\" tem o botão \"Mandar o link no WhatsApp\", que abre a conversa com o telefone do cadastro do cliente.\n- Se o e-mail não sair por algum problema do envio, a equipe recebe o aviso no sino.\n- Se o cliente não tem e-mail no cadastro, a aba \"Hoje\" avisa que ele não recebe o aviso de aprovação. Nesse caso, mande o link pelo WhatsApp ou peça a um administrador para cadastrar o e-mail."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "2. Esqueci meu PIN (novidade de 18/12)",
  "x": "1. Abrir producoeslnd.com.br/sistema.\n2. Digitar o próprio \"USUÁRIO\" e tocar em \"Esqueci meu PIN\", embaixo do botão \"Entrar\".\n3. Abrir o e-mail \"Criar um PIN novo · Sistema LND\" e tocar em \"Criar PIN novo\".\n4. Escolher o PIN novo, de 4 a 8 números, e tocar em \"Salvar PIN novo\".\n5. Entrar com o usuário e o PIN novo.\n- O link vale por 30 minutos e funciona uma vez só. Se vencer, é só pedir de novo.\n- O e-mail vai para o endereço do cadastro da pessoa. Para o usuário do cliente sem e-mail próprio, vai para o e-mail da empresa.\n- A tela sempre mostra a mesma mensagem, por segurança, mesmo quando o usuário não existe ou não tem e-mail. Se nada chegar em alguns minutos (confira o spam), a pessoa fala com a LND.\n- Para evitar abuso, o sistema manda no máximo um e-mail a cada 3 minutos para o mesmo usuário.\n- Se a pessoa não pediu e recebeu o e-mail, é só ignorar: o PIN atual continua valendo.\n[Nunca peça o PIN] Nem o atual, nem o novo. O PIN é escolhido pela própria pessoa na tela do sistema. A LND não consegue ver PIN de ninguém."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "2. Esqueci meu PIN (equipe LND) (novidade de 18/12)",
  "x": "- Administradores não podem usar \"Esqueci meu PIN\". Eles recuperam o acesso pelo código de primeiro acesso do sistema.\n- Quando alguém pede PIN novo e não tem e-mail no cadastro, a equipe recebe o aviso no sino para criar um PIN novo em \"Equipe\"."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "3. Menu mais curto e botão \"Falar com a LND\" (novidade de 18/12)",
  "x": "- Se o cliente não achar uma aba, diga para tocar em \"Mais\", no fim da linha de abas.\n- Em \"Meu plano\" agora tem o botão \"Falar com a LND\", que abre o WhatsApp oficial da LND, (21) 97013-1471, com a mensagem já começada."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "4. Cadastro do cliente pelo link (novidade de 18/12)",
  "x": "- Depois que o pagamento do plano é confirmado, o cliente recebe o e-mail \"Faça seu cadastro no Sistema LND\". No link ele confere os dados da empresa e escolhe o próprio nome de usuário e o PIN.\n- O link vale por 48 horas e funciona uma vez só. Se vencer, é só responder o e-mail ou falar com a LND que a equipe manda outro.\n- Quem contrata só um serviço avulso (vídeo avulso, edição avulsa ou LND Dia de Conteúdo) não recebe o link automático. Se precisar de acesso, a equipe combina.\n- O link é pessoal: não deve ser repassado, porque cria o acesso em nome da empresa."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "4. Cadastro do cliente pelo link (equipe LND) (novidade de 18/12)",
  "x": "- O administrador manda ou reenvia o link pelo contrato no Financeiro, pelo pedido em \"Vendas\" ou pelo cadastro do cliente. Reenviar troca o link: o anterior para de valer.\n- No contrato do Financeiro, o link só aparece para Plano 15, 30 e 45. No cadastro do cliente, o botão aparece sempre."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "5. Recibos por e-mail e botão \"Imprimir\" (novidade de 18/12)",
  "x": "- Quando a LND registra um pagamento do cliente (plano, contrato ou vídeo avulso), o cliente recebe o recibo por e-mail.\n- Quem compra pelo site recebe o recibo da compra por e-mail.\n- No sistema, o cliente pode imprimir o último relatório de resultados (em \"Meu plano\" ou \"Resultados\", botão \"Imprimir\").\n- Se o recibo não chegou, peça para conferir o spam. A equipe pode reenviar."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "5. Recibos por e-mail e botão \"Imprimir\" (equipe LND) (novidade de 18/12)",
  "x": "- Pagamento à equipe gera um comprovante por e-mail para a pessoa da equipe.\n- Recibos, ficha do contrato, recibo de compra do site e orçamento de vídeo avulso têm a versão para imprimir, no botão \"Imprimir\".\n- Se um recebimento for desfeito depois de o recibo ter saído, o sistema avisa no sino."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "6. Contratos gerados pelo sistema (novidade de 18/12)",
  "x": "- A LND agora monta o contrato de cada serviço no próprio sistema: plano mensal, vídeo avulso, edição avulsa, fotografia, social media, videocast, automação de publicação, tráfego pago, atendimento com IA no WhatsApp e outros.\n- O contrato chega por e-mail, com um link para ler, baixar o PDF e imprimir.\n- Dúvidas sobre cláusulas, valores e prazos do contrato são sempre respondidas por uma pessoa da LND.\n- Como assinar: a equipe da LND explica ao mandar o contrato."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6. Contratos gerados pelo sistema (equipe LND) (novidade de 18/12)",
  "x": "- Contratos da equipe em 3 regimes: \"Freelancer / por diária\" (prestação de serviço, com valor da diária, horas por diária e hora extra), \"PJ\" (prestação de serviço com a empresa ou o MEI da pessoa, com CNPJ) e \"CLT\" (contrato de trabalho com salário e jornada).\n- Funções com modelo próprio: Videomaker, Editor, Fotógrafo, Social Mídia, Executivo Comercial e \"Outra função\".\n- Em \"Contratos\", cada pessoa da equipe tem os botões \"Gerar contrato como: Freelancer / PJ / CLT\". O rascunho mostra no topo o tipo escolhido.\n- \"Editar contrato\": um contrato emitido ou enviado volta a ser rascunho, ganha versão nova e o link antigo para de valer. Contrato assinado não se edita: use \"Gerar novo contrato\".\n- Trava: na \"Agenda\" (campo Equipe) e na \"Produção\" (Responsável), quem tem perfil Equipe só pode ser escalado depois de assinar o contrato. Administradores não travam.\n- Antes de emitir, o administrador preenche em \"Contratos\" os dados da LND: razão social, CNPJ e quem assina pela LND.\n\n### Novo em 18/12: contratar fica mais fácil\n- \"Contratar\" em \"Equipe\" → \"Candidaturas\": cria o rascunho do contrato com nome, e-mail, WhatsApp, cidade, função e regime preferido da ficha da pessoa. Quando o contrato é assinado, a candidatura passa para \"Contratado\".\n- \"+ Contrato sem acesso ao sistema\": para o freelancer que só faz diária e não vai entrar no sistema. Pede nome, e-mail, CPF, função e regime.\n- Caixa \"Vai usar o Sistema LND\" no rascunho: marcada, quando a pessoa assina, ela recebe por e-mail um link para criar o próprio usuário e PIN (vale 7 dias, uma vez só) e já entra como Equipe LND. O administrador escolhe depois quais clientes ela vê, em \"Equipe\" → \"Editar cadastro\".\n- No contrato assinado há o botão \"Mandar link de acesso ao sistema\", para mandar de novo. Cancelar o contrato derruba o link."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "7. Agenda e Produção: menos digitação (novidade de 18/12)",
  "x": "- Diária com um toque: na aba \"Hoje\", a parte \"Diárias que já passaram\" mostra as diárias dos últimos 45 dias que ninguém marcou. Toque em \"Foi feita\" ou \"Não aconteceu\". Os mesmos botões aparecem na \"Agenda\". A diária só conta no mês da pessoa depois de marcada como feita.\n- Nomes com um toque: ao criar ou editar uma diária (campo Equipe) ou uma pauta (campo Responsável), aparecem os nomes da equipe para tocar e pôr ou tirar. Quem ainda não assinou o contrato aparece com \"sem contrato\". O freelancer com contrato assinado sem acesso ao sistema também aparece. Ainda dá para digitar um nome que não está na lista."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "8. Trabalhe Conosco (novidade de 18/12)",
  "x": "- Quem quer trabalhar na LND preenche a ficha em producoeslnd.com.br/trabalhe-conosco. Também há o link \"Trabalhe conosco\" no menu e no rodapé do site.\n- Vagas: Videomaker, Editor, Fotógrafo, Social Mídia e Executivo Comercial.\n- A ficha pede dados de contato, cidade, formação, experiência, portfólio (menos para Executivo Comercial), quando pode começar, pretensão de remuneração e por que quer trabalhar na LND.\n- Se a pessoa sair no meio, a ficha fica salva naquele aparelho e volta preenchida quando ela abrir a página de novo. Tem o botão \"Começar do zero\".\n- Depois de enviar, a equipe lê a ficha. Se o perfil combinar com a vaga, a LND chama no WhatsApp."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "8. Trabalhe Conosco (equipe LND) (novidade de 18/12)",
  "x": "- As candidaturas chegam em \"Equipe\" → \"Candidaturas\" e por e-mail ao Léo. Dali sai o botão \"Contratar\" (veja a parte 6)."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "9. Calendário, Pinterest e anúncios (novidade de 18/12)",
  "x": "- No \"Calendário\", cada post mostra a situação em cada rede. Em \"Meu plano\", os posts publicados nos últimos 30 dias têm um botão para cada rede, que abre o post.\n- Se um post não saiu em alguma rede, a equipe reenvia só para essa rede.\n- Em \"Tráfego\", os números do Google Ads aparecem ao vivo, como os da Meta.\n- As campanhas da LND levam as pessoas para conversar no WhatsApp da empresa."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "9. Calendário, Pinterest e anúncios (equipe LND) (novidade de 18/12)",
  "x": "- O botão \"Reenviar\" aparece assim que uma rede falha e reenvia só para as redes que falharam. \"Remover\" some quando o post já saiu em alguma rede.\n- Pinterest: o pin vai para uma pasta que existe no perfil (de preferência \"Reels\", depois \"Vídeo\") e leva link de destino aceito (site do cliente, Instagram ou site da LND).\n- O sistema confere a situação de cada rede a cada minuto, nas 6 horas depois do horário do post."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "10. Site da LND (novidade de 18/12)",
  "x": "- A página inicial ganhou visual de cinema: títulos que entram em foco ao rolar, foto do case em destaque, uma faixa com o vídeo da LND (no computador), textura de filme e marcações de cena em cada parte. No celular os efeitos são mais leves.\n- Quem prefere menos animação (opção \"reduzir movimento\" do celular ou do computador) vê o site sem esses efeitos.\n- Na página inicial há o aviso de vídeo avulso e edição avulsa sob orçamento, com o botão \"Pedir orçamento no WhatsApp\".\n- A página \"Publicação automática\" (producoeslnd.com.br/publicacao-automatica) mostra as novidades do sistema: checagem do gancho dos vídeos, anúncios que levam ao WhatsApp, contrato e recibo por e-mail. Ela tem botões de WhatsApp para tirar dúvidas e o teste grátis.\n- Ao enviar o formulário de contato da página inicial, o botão vira uma barra e mostra \"Pronto! Abrimos o WhatsApp\". A conversa continua no WhatsApp da LND.\n- A Política de Privacidade foi atualizada em 18/12/2026, em producoeslnd.com.br/privacidade.\n- Preços e pacotes: a fonte oficial continua sendo a página producoeslnd.com.br/contratar."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "10. Site da LND (equipe LND) (novidade de 18/12)",
  "x": "- No sistema, apagar ou desfazer agora pede para segurar o botão por cerca de 1 segundo (\"segure para confirmar\"). Soltar antes cancela. Vale, por exemplo, para remover publicação e excluir horário e tipo.\n- Envios que demoram (carrossel com IA, imagem com o ChatGPT, análise de vídeo, impulsionar) mostram uma barra de progresso no próprio botão."
 },
 {
  "niveis": [
   "cliente",
   "equipe",
   "admin"
  ],
  "t": "11. Perguntas frequentes — 11.1 De clientes (novidade de 18/12)",
  "x": "P: Como aprovo os vídeos?\nR: Pelo e-mail \"Conteúdo novo para você aprovar\": toque em \"Ver e aprovar\". Na página, aprove cada um ou toque em \"Aprovar todos\". Se precisar mudar algo, toque em \"Pedir ajuste\" e escreva o que mudar. Também dá para aprovar no sistema, em \"Meu plano\".\nP: Até quando posso aprovar?\nR: Até 10 minutos antes do horário previsto de cada conteúdo, que aparece na página. Depois disso ele vai para o próximo horário livre.\nP: Esqueci meu PIN.\nR: Na tela de entrada do sistema, digite o seu usuário e toque em \"Esqueci meu PIN\". Chega um e-mail com o botão \"Criar PIN novo\", que vale por 30 minutos. Se não chegar, confira o spam ou fale com a equipe.\nP: Não acho a aba Histórico (ou Contas, ou Produção).\nR: Ela está em \"Mais\", no fim da linha de abas.\nP: Recebi um e-mail para fazer cadastro. É seguro?\nR: É da LND Produções e chega depois do pagamento do plano. O link vale 48 horas e cria o seu acesso, com usuário e PIN que você escolhe. Não repasse o link.\nP: Quero trabalhar na LND.\nR: Mande o link producoeslnd.com.br/trabalhe-conosco e diga que, se o perfil combinar com a vaga, a LND chama no WhatsApp."
 },
 {
  "niveis": [
   "equipe",
   "admin"
  ],
  "t": "11. Perguntas frequentes — 11.2 Da equipe (novidade de 18/12)",
  "x": "P: Por que não consigo pôr uma pessoa na diária?\nR: Quem tem perfil Equipe só pode ser escalado depois de assinar o contrato. O nome aparece com \"sem contrato\" na lista. O administrador gera ou confere o contrato em \"Contratos\".\nP: A diária de ontem não entrou no meu mês.\nR: Marque a diária como feita: na aba \"Hoje\", em \"Diárias que já passaram\", toque em \"Foi feita\". Também dá para fazer na \"Agenda\".\nP: Como mando para o cliente aprovar?\nR: O cliente já recebe o e-mail sozinho, de hora em hora, das 8h às 20h. Para reforçar, use \"Enviar p/ aprovação\" no post ou \"Mandar o link no WhatsApp\" na aba \"Hoje\": vai um link só com todos os pendentes.\nP: O freelancer que só faz diária precisa de acesso ao sistema?\nR: Não. O administrador faz o contrato pelo botão \"+ Contrato sem acesso ao sistema\". Depois de assinado, o nome aparece para escalar na Agenda."
 },
 {
  "niveis": [
   "admin"
  ],
  "t": "6.3 Nota fiscal pronta para copiar (novidade de 21/12)",
  "x": "- No Financeiro, a seção \"Notas fiscais do mês\" lista cada entrada com \"nota emitida\" ou \"falta nota\".\n- O botão \"Nota fiscal\" mostra os dados prontos: CPF ou CNPJ e nome do cliente, e-mail, endereço, data, descrição do serviço e valor. Cada um tem \"Copiar\", e há \"Copiar tudo\".\n- Cole no app NFS-e Mobile, em \"Emitir NFS-e\". O tipo de serviço se escolhe nos \"Serviços Favoritos\" do app.\n- O sistema não emite a nota sozinho: isso pede o certificado digital A1 da LND.\n- Se faltar o CPF ou CNPJ, digite na própria tela (o sistema confere os números) ou complete o cadastro do cliente. CNPJ digitado entra também no cadastro, se ele estiver vazio.\n- Depois de emitir, toque em \"Marcar nota como emitida\" (o número da nota é opcional). Isso não muda nenhum valor do Financeiro e pode ser desmarcado."
 }
];
