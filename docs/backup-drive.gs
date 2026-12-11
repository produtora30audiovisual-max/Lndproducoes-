// Backup do Sistema LND no Google Drive
// Recebe a cópia de segurança semanal do sistema e salva na pasta "Backups Sistema LND" do seu Drive.
// 1. Troque a senha abaixo por uma senha longa só sua (a mesma vai no Netlify como DRIVE_BACKUP_TOKEN).
const SENHA = 'TROQUE-POR-UMA-SENHA-LONGA';
const PASTA = 'Backups Sistema LND';
const MANTER = 26; // guarda as 26 cópias mais recentes (cerca de 6 meses) e manda as mais antigas para a lixeira

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (!b || b.token !== SENHA || SENHA === 'TROQUE-POR-UMA-SENHA-LONGA') return saida({ ok: false, error: 'Senha errada.' });
    const nome = String(b.name || '').replace(/[^\w.-]/g, '') || ('lnd-backup-' + Date.now() + '.json');
    const pasta = pegarPasta();
    const arq = pasta.createFile(nome, String(b.data || ''), 'application/json');
    const lista = [];
    const it = pasta.getFiles();
    while (it.hasNext()) { const f = it.next(); if (/^lnd-backup-/.test(f.getName())) lista.push(f); }
    lista.sort((x, y) => y.getDateCreated() - x.getDateCreated());
    lista.slice(MANTER).forEach(f => f.setTrashed(true));
    return saida({ ok: true, id: arq.getId() });
  } catch (err) {
    return saida({ ok: false, error: String(err).slice(0, 200) });
  }
}

function pegarPasta() {
  const it = DriveApp.getFoldersByName(PASTA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PASTA);
}

function saida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Rode esta uma vez pelo editor para o Google pedir a permissão do Drive.
function autorizar() { pegarPasta(); }
