/* Aba Automações do Sistema LND (só administrador) e avisos automáticos no painel do cliente.
   Usa o que a página principal já tem: S (estado), api(), render(), esc(), toast(). */
(function(){
'use strict';
const A=window.LNDApp;if(!A)return;
const S=A.S,api=A.api,render=A.render,esc=A.esc,toast=A.toast;
const H=s=>esc(s);
const dt=t=>t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
const dBr=d=>d?String(d).slice(0,10).split('-').reverse().join('/'):'';
const REDE={instagram:'Instagram',facebook:'Facebook',tiktok:'TikTok',youtube:'YouTube',linkedin:'LinkedIn',threads:'Threads',pinterest:'Pinterest',googlebusiness:'Google Meu Negócio'};
try{const P=A.pst();if(P)P.pausada='pausado (pagamento em aberto)'}catch(e){}

// ---------- o que cada interruptor faz (agrupado pelas 4 áreas do pedido) ----------
const AREAS=[
 ['Cliente',[
  ['onboarding','Onboarding automático','Pagou: o sistema cria o painel, manda o formulário (logo, cores, redes, briefing e datas) e pré-marca a 1ª gravação na Agenda como "a confirmar". Sem resposta, lembrete.',[['lembreteHoras','Lembrete depois de (horas)'],['maxLembretes','Quantos lembretes']]],
  ['aprovacao','Aprovação com prazo','Conteúdo esperando o cliente recebe lembrete por e-mail e no painel. A aprovação automática só roda com a chave ligada aqui E o cliente marcado com a cláusula no contrato (lista Clientes abaixo).',[['horas','Lembrete depois de (horas)'],['dias','Aprovar sozinho depois de (dias)']],[['lembrete','Lembrete'],['autoAprovar','Aprovação automática pela regra do contrato']]],
  ['renovacao','Renovação','Plano vencendo: proposta de renovação por e-mail com os números do mês do cliente e o link dos planos (preços da tabela).',[['dias','Dias antes do fim']]],
  ['cobranca','Cobrança','Régua de lembretes por e-mail nos dias depois do vencimento e, com a pausa ligada, a publicação do cliente pausa no prazo abaixo até o pagamento ser registrado no Financeiro.',[['passos','Dias da régua (ex.: 0, 3, 7, 12)','txt'],['pausaDias','Pausar depois de (dias de atraso)']],[['regua','Régua por e-mail'],['pausar','Pausar a publicação']]],
  ['relatorio','Relatório mensal','Junta no relatório do dia 1 os números do sistema: views, posts por rede, melhor conteúdo e o que vem no próximo mês.',[],[['numeros','Números do sistema no relatório']]],
  ['avaliacao','Pedido de avaliação da LND no Google','Quando o cliente aprova um conteúdo ou fecha o mês melhor que o anterior, o pedido fica pronto na fila e só sai com o seu ok. No máximo 1 pedido no intervalo.',[['intervaloDias','Intervalo entre pedidos (dias)']]],
  ['reviews','Respostas às avaliações do Google do cliente','Toda avaliação nova vai para você aprovar com a resposta sugerida — nenhuma responde sozinha. Positiva com texto vira sugestão de post de prova social na fila. Nota 1 ou 2 abre crise.',[],[['ligado','Ligado']]],
  ['datas','Aniversários e datas do nicho','Datas chegando viram pauta para aprovar. No dia do aniversário da empresa ou do dono, sai a mensagem de parabéns.',[['diasAntes','Avisar quantos dias antes']],[['ligado','Ligado'],['parabens','Mandar parabéns no dia']]],
 ]],
 ['Conteúdo',[
  ['pauta','Pauta que se propõe sozinha','No dia escolhido, o sistema lê desempenho, radar e datas do próximo mês e monta a pauta de cada cliente com plano. Nada vira post sem aprovação.',[['dia','Dia do mês'],['maxPautas','Máximo de pautas por cliente']]],
  ['reaproveitar','Reaproveitamento','Vídeo aprovado gera o roteiro do carrossel no padrão LND, o corte curto, a foto de capa e a versão do Google Meu Negócio, na fila de aprovação.',[]],
  ['tokens','Token vigiado','Avisa 7, 3 e 1 dia antes de vencer o acesso de cada rede. Vencido, pausa só aquela rede e avisa; reconectou, volta sozinha.',[],[['ligado','Ligado'],['pausarRede','Pausar só a rede vencida']]],
  ['horario','Horário ideal','Uma vez por semana aprende com a Zernio a hora em que o público de cada rede mais engaja e troca os horários do cliente pela melhor hora somando as redes (o post sai em todas ao mesmo tempo).',[['minPosts','Mínimo de posts na hora para contar']],[['ligado','Ligado'],['aplicar','Trocar os horários sozinho']]],
  ['capa','Teste de capa','As redes não deixam mostrar duas capas no mesmo post. O sistema alterna o estilo da capa (A: rosto + palavras; B: produto + pergunta) entre os vídeos que entram em Edição e compara as visualizações.',[]],
  ['radar','Radar de concorrentes e tendências','A IA pesquisa na web, uma vez por semana por cliente: concorrente com oferta ou post que explodiu e assunto subindo no nicho. Vira aviso e sugestão de conteúdo.',[['porDia','Clientes por dia'],['buscas','Pesquisas por cliente']]],
  ['crise','Freio de crise','Reclamação em volume nos comentários ou avaliação ruim: segura as respostas automáticas do cliente por 24h e avisa você na hora.',[['negativos','Reclamações para disparar'],['horas','Dentro de (horas)']]],
 ]],
 ['Vendas',[
  ['followup','Lead que esfria volta','Prospecto que respondeu e ficou sem retorno recebe até 3 toques por e-mail (subdomínio, com descadastro). No Direct a Meta não deixa automático depois de 24h: a mensagem fica pronta para a Gabi.',[['dias','Dias sem retorno'],['toques','Toques (até 3)'],['porDia','E-mails por dia (até 3)']]],
  ['proposta','Recuperação de proposta não paga','D+1 WhatsApp da Gabi pronto, D+3 e-mail, D+6 último aviso — cada toque espera o seu ok na fila e só sai com o seu toque. Sem desconto automático; para ao pagar, assinar ou pausar.',[]],
  ['reativacao','Reativação da base','A cada intervalo, monta a campanha com a prova nova da LND para clientes antigos e leads perdidos. Você aprova o texto e ela sai pelo motor da Conversão, com descadastro.',[['intervaloDias','Intervalo (dias)']]],
  ['upsell','Upsell e risco de cancelamento','A partir do dia 20: cliente usando quase tudo recebe a sugestão do plano de cima com os números dele; cliente usando pouco gera alerta para você.',[['uso','Uso para sugerir upsell (%)'],['risco','Uso abaixo do qual é risco (%)']]],
 ]],
 ['Financeiro e operação',[
  ['nota','Nota fiscal pronta','Pagamento confirmado: avisa que a nota está pronta para copiar no Emissor Nacional. Emitir sozinho pede certificado A1.',[]],
  ['das','DAS do MEI','Lembra 5 dias e 1 dia antes do vencimento, com o link do PGMEI. Quem paga é você.',[['dia','Dia do vencimento']]],
  ['fechamento','Fechamento do mês','Dia 1: fecha o fluxo de caixa do mês anterior e sinaliza divergência.',[]],
  ['anuncios','Saldo de anúncio','De hora em hora: conta da Meta ou do Google abaixo do piso avisa com o link para recarregar. Nunca recarrega, pausa ou edita campanha.',[['piso','Piso (R$)']]],
  ['saude','Saúde do sistema','Post atrasado (conta como falha), falha de publicação, rotina parada e relatório que não saiu viram aviso com o que quebrou e onde.',[]],
  ['roteiro','Roteiro do dia','Dia com 2 ou mais gravações: um roteiro só, por horário e bairro, com equipe, equipamento e pauta de cada uma.',[]],
 ]],
];
const TIPO={review:'Avaliação no Google',pauta:'Pauta',pautames:'Pauta do mês',reaproveitar:'Reaproveitamento',reativacao:'Reativação',direct:'Direct para a Gabi',recuperacao:'Recuperação de proposta','avaliacao-pedido':'Pedido de avaliação','prova-social':'Prova social',preco:'Preço mudou'};

async function carrega(){S.au={carregando:1};render();try{S.au=await api('automacoes')}catch(e){S.au={error:e.message}}render()}
window.vAuto=function(){
  const V=S.au,head='<div class="p16"><h1 class="t">Automações</h1><p class="mut">O que antes dependia de alguém lembrar roda sozinho. Você entra para aprovar pauta e entrega, decidir exceção e recarregar anúncio. Tudo o que sai fica no registro.</p></div>';
  if(!V){setTimeout(carrega,0);return `<section class="card">${head}<div class="skel" aria-busy="true"><i></i><i></i><i></i></div></section>`}
  if(V.carregando)return `<section class="card">${head}<div class="skel" aria-busy="true"><i></i><i></i><i></i></div></section>`;
  if(V.error)return `<section class="card">${head}<div class="warnbox" style="margin:0 16px 16px">${H(V.error)}</div></section>`;
  const bl='style="border-top:1px solid var(--line,#e5e5e5)"';
  const fila=V.fila||[],saude=V.saude?.itens||[];
  const topo=`<section class="card">${head}<div class="tiles" style="padding:0 16px 16px"><div class="tile"><b class="num">${fila.length}</b><span>esperando você aprovar</span></div><div class="tile"><b class="num">${saude.length}</b><span>problemas na saúde do sistema</span></div><div class="tile"><b class="num">${(V.onboarding||[]).filter(o=>o.status==='esperando').length}</b><span>clientes novos sem formulário</span></div><div class="tile"><b class="num">${V.semContato||0}</b><span>contatos que não querem mais receber</span></div></div>
   <div class="p16 row" ${bl} style="align-items:center;justify-content:space-between"><span class="mut">${V.ultima?.at?'Última rodada: '+dt(V.ultima.at):'Ainda não rodou'} · roda de hora em hora, das 8h às 22h</span><button class="btn" data-au="rodar">Rodar agora</button></div></section>`;
  // fila
  const itemFila=x=>{const id=H(x.id);let corpo='';
   if(x.tipo==='pautames')corpo=`<div style="margin:6px 0">${(x.pautas||[]).map((p,i)=>`<label class="chk" style="align-items:flex-start"><input type="checkbox" data-aupi="${id}" value="${i}" checked style="margin-top:4px"><span><b>${H(p.titulo)}</b>${p.formato?' <span class="mut">· '+H(p.formato)+'</span>':''}${p.data?' <span class="mut">· '+dBr(p.data)+'</span>':''}<br><span class="mut">${H(p.porque||'')}</span></span></label>`).join('')}</div>`;
   else if(x.tipo==='review')corpo=`${x.texto?`<p style="margin:6px 0">“${H(x.texto)}”</p>`:''}<label class="f">Resposta (edite antes de mandar)<textarea rows="3" id="aut_${id}" maxlength="1200">${H(x.sugestao||'')}</textarea></label>`;
   else if(x.tipo==='reativacao'||x.tipo==='reaproveitar'||x.tipo==='pauta')corpo=`<label class="f">${x.tipo==='reativacao'?'Texto do 1º e-mail (o resto da campanha segue o padrão)':'Texto'}<textarea rows="${x.tipo==='reativacao'?8:5}" id="aut_${id}" maxlength="2500">${H(x.texto||'')}</textarea></label>${x.video?`<p class="mut" style="margin:4px 0">Vídeo de origem: <a href="${H(x.video)}" target="_blank" rel="noopener">abrir</a></p>`:''}`;
   else if(x.tipo==='direct'||x.tipo==='recuperacao')corpo=`<pre style="white-space:pre-wrap;font:inherit;margin:6px 0">${H(x.texto)}</pre>${x.link?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit;margin-right:8px" href="${H(x.link)}" target="_blank" rel="noopener">${x.tipo==='recuperacao'?'Abrir o WhatsApp':'Abrir o Direct'}</a>`:''}<button class="btn" data-aucopy="${id}">Copiar mensagem</button>`;
   else if(x.tipo==='preco'||x.tipo==='prova-social'||x.tipo==='avaliacao-pedido')corpo=`<label class="f">${x.tipo==='preco'?'Diff e texto para colar nos agentes externos':x.tipo==='prova-social'?'Legenda sugerida (só frase real do cliente)':'Texto do pedido'}<textarea rows="${x.tipo==='preco'?10:5}" id="aut_${id}" maxlength="4000">${H(x.texto||'')}</textarea></label>${x.tipo==='preco'?`<button class="btn" data-aucopy="${id}">Copiar texto</button>`:''}`;
   else corpo=`<p style="margin:6px 0;white-space:pre-wrap">${H(x.texto||'')}</p>`;
   const ok={review:'Responder no Google',pautames:'Criar as pautas marcadas',pauta:'Virar pauta',reaproveitar:'Virar pauta de produção',reativacao:'Começar a campanha',direct:'Já mandei',recuperacao:x.rec?.canal==='email'?'Enviar o e-mail':'Já mandei','avaliacao-pedido':'Enviar o pedido','prova-social':'Virar pauta de prova social',preco:'Já colei nos agentes'}[x.tipo]||'Aprovar';
   return `<div class="p16" ${bl}><div class="mut" style="font-size:13px">${H(TIPO[x.tipo]||x.tipo)}${x.cliente?' · '+H(x.cliente):''} · ${dt(x.at)}</div><b>${H(x.titulo)}</b>${corpo}<div class="row" style="gap:8px;margin-top:8px"><button class="btn red" data-aufila="${id}" data-acao="aprovar">${ok}</button><button class="btn" data-aufila="${id}" data-acao="descartar">Descartar</button></div></div>`};
  const sFila=`<section class="card"><div class="p16"><h2>Para você aprovar</h2><p class="mut">Pauta, avaliação do Google, recuperação de proposta, pedido de avaliação, prova social, preço para os agentes e Direct pronto. Nada disso sai sem o seu toque.</p></div>${fila.length?fila.map(itemFila).join(''):'<div class="empty">Nada esperando você agora.</div>'}</section>`;
  const RC=V.recuperacao||{funil:{},lista:[]};
  const sRec=`<section class="card"><div class="p16"><h2>Recuperação de proposta e preço</h2><p class="mut">Proposta não paga: D+1 WhatsApp, D+3 e-mail, D+6 último aviso — tudo esperando seu ok na fila acima. Preço editado no sistema reflete na hora no site, no orçamento e na Gabi; os agentes externos você confirma aqui.${RC.precoDivergencias?` <b class="red">${RC.precoDivergencias} atualização(ões) de preço esperando você colar nos agentes.</b>`:''}</p>
   <div class="tiles"><div class="tile"><b class="num">${RC.funil.propostas||0}</b><span>propostas enviadas</span></div><div class="tile"><b class="num">${RC.funil.emRecuperacao||0}</b><span>em recuperação</span></div><div class="tile"><b class="num">${RC.funil.recuperadas||0}</b><span>recuperadas</span></div><div class="tile"><b class="num">${brlA(RC.funil.valorRecuperado||0)}</b><span>valor recuperado</span></div></div></div>
   ${(RC.lista||[]).length?RC.lista.map(r=>`<div class="p16" ${bl}><b>${H(r.empresa)}</b> <span class="mut">· ${H(r.servico)} · ${brlA(r.total)} · vale até ${r.validoAte?dt(r.validoAte):'—'} · toques feitos: ${(r.toques||[]).length}/3${r.pausada?' · <b>pausada</b>':r.proximo?' · próximo: '+H(r.proximo):''}</span> <button class="btn" data-aurec="${H(r.id)}" data-pausar="${r.pausada?'0':'1'}">${r.pausada?'Retomar':'Pausar esta proposta'}</button></div>`).join(''):'<div class="empty">Nenhuma proposta aguardando pagamento agora.</div>'}</section>`;
  const sSaude=`<section class="card"><div class="p16"><h2>Saúde do sistema</h2><p class="mut">Post atrasado conta como falha até sair. Conferido de hora em hora${V.saude?.at?' (última: '+dt(V.saude.at)+')':''}.</p></div>${saude.length?saude.map(s=>`<div class="p16" ${bl}><span class="${s.nivel===1?'red':''}">●</span> ${H(s.texto)} <span class="mut">· onde: ${H(s.onde)}</span></div>`).join(''):'<div class="empty">Tudo funcionando.</div>'}${V.fechamento?`<div class="p16" ${bl}><b>Fechamento de ${H(V.fechamento.mes.slice(5))}/${H(V.fechamento.mes.slice(0,4))}</b>: entrou ${H(brlA(V.fechamento.entrou))}, saiu ${H(brlA(V.fechamento.saiu))}, sobrou ${H(brlA(V.fechamento.sobrou))}.${V.fechamento.divergencias?.length?'<br><span class="red">Para conferir:</span> '+V.fechamento.divergencias.map(H).join('; '):' Sem divergência.'}</div>`:''}</section>`;
  // onboarding
  const ST={esperando:'esperando o formulário',respondido:'respondido'};
  const sOnb=`<section class="card"><div class="p16"><h2>Onboarding</h2><p class="mut">Cliente que pagou recebe o formulário de boas-vindas. O link é da empresa dele; se precisar, copie e mande no WhatsApp.</p></div>${(V.onboarding||[]).length?(V.onboarding||[]).map(o=>{const r=o.resposta;return `<div class="p16" ${bl}><b>${H(o.empresa||'Cliente novo')}</b> <span class="mut">· ${H(o.servico||'')} · ${H(ST[o.status]||o.status)} · ${dt(o.criado)}${o.criouPainel?' · painel criado':''}</span>
   ${o.semEmail?'<div class="warnbox" style="margin-top:6px">Sem e-mail no pedido: o formulário não saiu por e-mail.</div>':''}
   ${r?`<p style="margin:6px 0;white-space:pre-wrap"><b>Público:</b> ${H(r.publico)}\n<b>Tom:</b> ${H(r.tom)} · <b>Chamada:</b> ${H(r.cta)}${r.cores?.length?'\n<b>Cores:</b> '+r.cores.map(c=>`<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${H(c)};vertical-align:middle"></span> ${H(c)}`).join(' '):''}${r.acessos?.length?'\n<b>Redes:</b> '+r.acessos.map(k=>REDE[k]||k).join(', '):''}${r.concorrentes?'\n<b>Concorrentes:</b> '+H(r.concorrentes):''}${r.datasGravacao?.length?'\n<b>Datas para gravar:</b> '+r.datasGravacao.map(d=>dBr(d.data)+' '+(d.turno==='manha'?'manhã':'tarde')).join('; '):''}</p>${r.logoUrl?`<a class="btn" href="${H(r.logoUrl)}">Baixar a logo</a>`:'<span class="mut">Sem logo</span>'}`
   :`<div class="row" style="gap:8px;margin-top:6px">${o.link?`<button class="btn" data-aucopylink="${H(o.link)}">Copiar o link</button>`:''}<button class="btn" data-auonb="${H(o.id)}">Mandar de novo por e-mail</button></div>`}</div>`}).join(''):'<div class="empty">Nenhum cliente novo ainda. O onboarding começa no próximo pagamento.</div>'}</section>`;
  // clientes
  const sCli=`<section class="card"><div class="p16"><h2>Clientes</h2><p class="mut">Marque a cláusula só para quem tem no contrato a regra de aprovação automática. Datas do nicho no formato DD/MM nome, separadas por ponto e vírgula.</p></div>${(V.clientes||[]).map(c=>`<form class="p16" ${bl} data-aucli="${H(c.id)}"><div class="row" style="justify-content:space-between;align-items:center"><b>${H(c.nome)}</b><span>${c.crise?'<span class="red">Crise aberta até '+dt(c.crise.ate)+'</span> ':''}${c.pausa?`<span class="red">Publicação pausada (venceu ${dBr(c.pausa.venc)})</span> <button type="button" class="btn" data-aulibera="${H(c.id)}">Liberar agora</button>`:''}</span></div>
   <label class="chk"><input type="checkbox" name="aprovTacita" ${c.aprovTacita?'checked':''}><span>Contrato tem a cláusula de aprovação automática</span></label>
   <div class="row" style="gap:8px;flex-wrap:wrap"><label class="f" style="width:170px">Fundação da empresa<input type="date" name="aniversarioEmpresa" value="${H(c.aniversarioEmpresa)}"></label><label class="f" style="width:150px">Aniversário do dono (MM-DD)<input name="aniversarioDono" placeholder="03-21" value="${H(c.aniversarioDono)}" maxlength="5"></label><label class="f" style="flex:1;min-width:220px">Datas do nicho<input name="datasNicho" value="${H(c.datasNicho)}" maxlength="300"></label><label class="f" style="flex:1;min-width:220px">Concorrentes (@)<input name="concorrentes" value="${H(c.concorrentes)}" maxlength="400"></label></div>
   ${c.horario?.geral?.length?`<p class="mut" style="margin:6px 0">Melhor hora (todas as redes): ${c.horario.geral.join(', ')}${Object.entries(c.horario.porRede||{}).filter(([,v])=>v.length).map(([r,v])=>' · '+(REDE[r]||r)+': '+v.map(x=>x.hora).join(', ')).join('')}${c.horario.mudou?.length?'<br>Mudou: '+c.horario.mudou.map(H).join('; '):''}</p>`:''}
   ${Object.values(c.pausaRede||{}).length?`<p class="red" style="margin:6px 0">Rede pausada por acesso vencido: ${Object.values(c.pausaRede).map(x=>REDE[x.rede]||x.rede).join(', ')}. Reconecte em Contas.</p>`:''}
   ${(c.radar||[]).length?`<p class="mut" style="margin:6px 0">Radar: ${c.radar.map(x=>H(x.titulo)).join(' · ')}</p>`:''}
   <div class="row" style="gap:8px"><button class="btn">Salvar</button><button type="button" class="btn" data-aucapa="${H(c.id)}">Resultado do teste de capa</button></div><div id="aucapa_${H(c.id)}"></div></form>`).join('')}</section>`;
  // configurações
  const C=V.cfg,sw=(sec,k,on,t)=>`<label class="chk"><input type="checkbox" data-ausw="${sec}.${k}" ${on?'checked':''}><span>${t==='Ligado'?`<span data-solo="1">${on?'Ligado':'Desligado'}</span>`:`${t} <span class="mut">· ${on?'ligado':'desligado'}</span>`}</span></label>`;
  const sCfg=`<section class="card"><div class="p16"><h2>O que roda sozinho</h2><p class="mut">Mude e toque em Salvar no fim da área. Preço sempre da tabela, nunca promessa de resultado, WhatsApp oficial ${'(21) 97013-1471'}, 8 redes sem X.</p></div>${AREAS.map(([area,L])=>`<form class="p16" ${bl} data-aucfg><h3 style="margin:0 0 8px">${area}</h3>${L.map(([sec,t,d,nums,sws])=>{const c=C[sec]||{};return `<div style="margin:0 0 14px"><b>${t}</b><br><span class="mut">${d}</span>${(sws||[['ligado','Ligado']]).map(([k,tt])=>sw(sec,k,c[k],tt)).join('')}${nums.length?`<div class="row" style="gap:8px;flex-wrap:wrap">${nums.map(([k,tt,tp])=>`<label class="f" style="width:${tp==='txt'?220:180}px">${tt}<input name="${sec}.${k}" ${tp==='txt'?'':'type="number"'} value="${H(Array.isArray(c[k])?c[k].join(', '):c[k])}"></label>`).join('')}</div>`:''}${sec==='avaliacao'&&!V.googleReview?'<div class="warnbox" style="margin-top:6px">Falta o link de avaliação do Google em Painel > Avisos automáticos.</div>':''}</div>`}).join('')}<button class="btn red">Salvar ${area}</button></form>`).join('')}</section>`;
  const sArq=`<section class="card"><div class="p16"><h2>Busca nos arquivos</h2><p class="mut">Procura nos arquivos dos cards da Produção por nome, cliente, card e, quando houver transcrição, pelo que foi falado no vídeo.</p><form class="row" data-auarq style="gap:8px"><input name="q" placeholder="ex.: sofá retrátil" style="flex:1" minlength="2" value="${H(S.auQ||'')}"><button class="btn">Buscar</button></form></div>${S.auArq?(S.auArq.length?S.auArq.map(f=>`<div class="p16" ${bl}><b>${H(f.nome)}</b> <span class="mut">· ${H(f.cliente)} · ${H(f.card)} · ${H(f.area)}${f.data?' · '+dBr(f.data):''}</span>${f.trecho?`<br><span class="mut">“…${H(f.trecho)}…”</span>`:''}</div>`).join(''):'<div class="empty">Nada encontrado.</div>'):''}</section>`;
  const sLog=`<section class="card"><div class="p16"><h2>Registro</h2><p class="mut">Tudo o que as automações fizeram, do mais novo para o mais antigo.</p></div>${(V.log||[]).slice(0,80).map(l=>`<div class="p16" ${bl} style="padding-top:8px;padding-bottom:8px"><span class="mut">${dt(l.at)}</span> · ${H(l.texto)}</div>`).join('')||'<div class="empty">Ainda nada.</div>'}</section>`;
  return topo+sFila+sRec+sSaude+sOnb+sCli+sCfg+sArq+sLog;
};
const brlA=v=>'R$ '+(Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-au],[data-aufila],[data-aucopy],[data-aucopylink],[data-auonb],[data-aulibera],[data-aucapa],[data-aurec]');if(!t)return;
  const ds=t.dataset;
  try{
    if(ds.au==='rodar'){t.disabled=true;await api('automacoes/rodar',{method:'POST',body:{}});toast('Rodada feita.');await carrega();return}
    if(ds.aurec){t.disabled=true;await api(`automacoes/recuperacao/${ds.aurec}`,{method:'POST',body:{pausar:ds.pausar==='1'}});toast(ds.pausar==='1'?'Recuperação pausada nesta proposta.':'Recuperação retomada.');await carrega();return}
    if(ds.aucopy){const x=(S.au.fila||[]).find(y=>y.id===ds.aucopy);await navigator.clipboard.writeText(x?.texto||'');toast('Mensagem copiada.');return}
    if(ds.aucopylink){await navigator.clipboard.writeText(ds.aucopylink);toast('Link copiado.');return}
    if(ds.auonb){t.disabled=true;const r=await api(`automacoes/onboarding/${ds.auonb}/reenviar`,{method:'POST',body:{}});toast(r.ok?'Formulário enviado de novo.':'Não saiu: '+r.why);await carrega();return}
    if(ds.aulibera){if(!confirm('Liberar a publicação deste cliente agora, antes do pagamento aparecer?'))return;await api(`automacoes/cliente/${ds.aulibera}`,{method:'POST',body:{liberarPausa:true}});toast('Publicação liberada.');await carrega();return}
    if(ds.aucapa){const r=await api(`automacoes/capa/${ds.aucapa}`);const el=document.getElementById('aucapa_'+ds.aucapa);if(el)el.innerHTML=`<p class="mut" style="margin:6px 0">${r.A?`Estilo A: ${r.A.n} vídeo(s), média ${r.A.media} views · Estilo B: ${r.B.n} vídeo(s), média ${r.B.media} views. ${r.vencedor==='A'||r.vencedor==='B'?'O estilo '+r.vencedor+' está segurando mais.':r.vencedor==='empate'?'Empate até agora.':'Precisa de pelo menos 4 vídeos de cada estilo.'}`:'Sem dados ainda.'}</p>`;return}
    if(ds.aufila){
      const x=(S.au.fila||[]).find(y=>y.id===ds.aufila),body={acao:ds.acao};
      const ta=document.getElementById('aut_'+ds.aufila);if(ta)body.texto=ta.value;
      if(x?.tipo==='pautames')body.indices=[...document.querySelectorAll(`[data-aupi="${CSS.escape(ds.aufila)}"]:checked`)].map(i=>+i.value);
      if(ds.acao==='aprovar'&&x?.tipo==='review'&&!confirm('Publicar esta resposta no Google do cliente?'))return;
      if(ds.acao==='aprovar'&&x?.tipo==='reativacao'&&!confirm('Começar a campanha de reativação por e-mail?'))return;
      t.disabled=true;const r=await api(`automacoes/fila/${ds.aufila}`,{method:'POST',body});toast('Pronto: '+r.status+'.');await carrega();return}
  }catch(err){t.disabled=false;toast(err.message)}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.ausw){const so=t.closest('label')?.querySelector('[data-solo]');if(so){so.textContent=t.checked?'Ligado':'Desligado';return}const sp=t.closest('label')?.querySelector('.mut');if(sp)sp.textContent='· '+(t.checked?'ligado':'desligado')}});
document.addEventListener('submit',async e=>{
  const f=e.target;
  if(f.matches('[data-aucfg]')){e.preventDefault();const cfg=JSON.parse(JSON.stringify(S.au.cfg));
    f.querySelectorAll('[data-ausw]').forEach(i=>{const[s,k]=i.dataset.ausw.split('.');cfg[s][k]=i.checked});
    f.querySelectorAll('input[name*="."]').forEach(i=>{const[s,k]=i.name.split('.');cfg[s][k]=i.type==='number'?Number(i.value):i.value});
    try{const r=await api('automacoes/cfg',{method:'POST',body:{cfg}});S.au.cfg=r.cfg;toast('Salvo.');render()}catch(err){toast(err.message)}return}
  if(f.matches('[data-aucli]')){e.preventDefault();const g=n=>f.elements[n];
    try{await api('automacoes/cliente/'+f.dataset.aucli,{method:'POST',body:{aprovTacita:g('aprovTacita').checked,aniversarioEmpresa:g('aniversarioEmpresa').value,aniversarioDono:g('aniversarioDono').value.trim(),datasNicho:g('datasNicho').value,concorrentes:g('concorrentes').value}});toast('Salvo.');await carrega()}catch(err){toast(err.message)}return}
  if(f.matches('[data-auarq]')){e.preventDefault();S.auQ=f.elements.q.value;try{S.auArq=(await api('automacoes/arquivos?q='+encodeURIComponent(S.auQ))).itens}catch(err){toast(err.message)}render()}
});

// ---------- painel do cliente: aviso de aprovação esperando e de publicação pausada ----------
let avisos=null,quando=0;
async function pegaAvisos(){quando=Date.now();try{avisos=(await api('automacoes/cliente')).avisos||[]}catch{avisos=[]}mostra()}
function mostra(){
  if(S.me?.role!=='cliente'||!avisos?.length)return;
  const v=document.getElementById('view');if(!v||v.querySelector('[data-auaviso]'))return;
  v.insertAdjacentHTML('afterbegin',avisos.map(a=>`<div class="warnbox" data-auaviso style="margin-bottom:12px">${H(a.texto)} ${a.link?`<a href="${H(a.link)}" target="_blank" rel="noopener"><b>${a.tipo==='pausa'?'Mandar o comprovante':'Ver e aprovar'}</b></a>`:''}</div>`).join(''));
}
window.LNDAuto={depois(){if(S.me?.role==='cliente'){if(!avisos||Date.now()-quando>10*60e3)pegaAvisos();else mostra()}}};
if(S.me?.role==='cliente')pegaAvisos(); // o painel já desenhou antes deste arquivo carregar
if(S.view==='auto')setTimeout(()=>render(),0); // a aba já estava aberta antes deste arquivo carregar
})();
