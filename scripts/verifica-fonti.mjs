// Controlla le fonti in data/candidati.json: scarica ogni pagina e cerca
// il nome del patrono e la data. Chi passa entra in data/patroni.json.
// Uso: npm run dati:verifica  (aggiungi -- --scrivi per salvare)
import { readFile, writeFile } from 'node:fs/promises';

const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const VUOTE = new Set(['san','santo','santa','santi','sant','madonna','della','delle','dei','del','di','da','e','nostra','signora','maria']);
const oggi = new Date().toISOString().slice(0, 10);
const scrivi = process.argv.includes('--scrivi');

export const pulisci = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ');

export function paroleChiave(nome) {
  return pulisci(nome).split(/[^a-z]+/).filter((w) => w.length > 3 && !VUOTE.has(w));
}

export function controlla(testo, patrono) {
  const t = pulisci(testo);
  const nome = paroleChiave(patrono.nome).some((w) => t.includes(w)) || /\bpatron[oaie]\b|festa patronale|festivita patronale/.test(t);
  const cerca = (g, m) => {
    const mm = String(m).padStart(2, '0'), gg = String(g).padStart(2, '0');
    return new RegExp(`\\b0?${g}(?:°|º)?\\s+${MESI[m - 1]}\\b|\\b0?${g}[./-]${mm}\\b|\\b${gg}[./-]0?${m}\\b`).test(t);
  };
  let data = true;
  if (patrono.tipo === 'annuale') return { nome, data: patrono.date.every((d) => cerca(d.giorno, d.mese)) };
  if (patrono.tipo === 'fissa') {
    const g = patrono.giorno, m = patrono.mese, mm = String(m).padStart(2, '0'), gg = String(g).padStart(2, '0');
    const re = new RegExp(`\\b0?${g}(?:°|º)?\\s+${MESI[m - 1]}\\b|\\b0?${g}[./-]${mm}\\b|\\b${gg}[./-]0?${m}\\b`);
    data = re.test(t);
  }
  return { nome, data };
}

async function scarica(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (feriadata verifica-fonti)' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const tipo = r.headers.get('content-type') ?? '';
  if (tipo.includes('pdf')) throw new Error('PDF: controlla a mano');
  return (await r.text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
}

async function main() {
  const candidati = JSON.parse(await readFile('data/candidati.json', 'utf8'));
  const patroni = JSON.parse(await readFile('data/patroni.json', 'utf8'));
  const ok = [], resto = [], righe = ['| Comune | Esito |', '|---|---|'];
  for (const v of candidati) {
    let esito;
    try {
      const testo = await scarica(v.fonte.url);
      const prove = v.patroni.map((p) => controlla(testo, p));
      const passa = prove.every((p) => p.nome && p.data);
      esito = passa ? '✅' : `❌ ${prove.map((p) => `nome ${p.nome ? 'sì' : 'no'}, data ${p.data ? 'sì' : 'no'}`).join('; ')}`;
      if (passa) {
        const patroni = v.patroni.map((p) => p.tipo === 'annuale'
          ? { ...p, date: p.date.map((d) => ({ ...d, fonte: { ...v.fonte, verificatoIl: oggi } })) }
          : p);
        ok.push({ ...v, patroni, fonte: { ...v.fonte, verificatoIl: oggi } });
      } else resto.push(v);
    } catch (e) {
      esito = `⚠️ ${e.message}`;
      resto.push(v);
    }
    righe.push(`| ${v.comune} | ${esito} |`);
    console.log(v.comune.padEnd(20), esito);
  }
  console.log(`\n${ok.length} verificati, ${resto.length} da controllare a mano.`);
  await writeFile('data/verifica-fonti.md', `# Verifica fonti (${oggi})\n\n${righe.join('\n')}\n`);
  if (scrivi) {
    const tutti = [...patroni, ...ok].sort((a, b) => a.istat.localeCompare(b.istat));
    await writeFile('data/patroni.json', JSON.stringify(tutti, null, 2) + '\n');
    await writeFile('data/candidati.json', JSON.stringify(resto, null, 2) + '\n');
    console.log('Salvato: patroni.json aggiornato, candidati.json ridotto.');
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
