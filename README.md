# feriadata

[![npm](https://img.shields.io/npm/v/feriadata)](https://www.npmjs.com/package/feriadata) [![CI](https://github.com/stefanoesposito/feriadata/actions/workflows/ci.yml/badge.svg)](https://github.com/stefanoesposito/feriadata/actions/workflows/ci.yml) [![licenza](https://img.shields.io/npm/l/feriadata)](LICENSE)

> Prima si chiamava **`festivo`**: se lo usavi, basta `npm install feriadata` e cambiare l'import. L'API è identica.

Calendario lavorativo italiano per JavaScript e TypeScript: festività nazionali sempre aggiornate, santi patroni per comune, giorni lavorativi e scadenze.

- **Aggiornata alle regole in vigore**, incluso San Francesco d'Assisi (4 ottobre), festa nazionale dal 2026.
- **Corretta anche sugli anni passati:** ogni festività ha il proprio periodo di validità.
- **Patroni per comune** tramite codice ISTAT, ognuno con la sua fonte ufficiale e la data di verifica.
- **Zero dipendenze**, TypeScript, ESM e CommonJS, funziona in Node e nel browser.

> _English summary: Italian public holidays (always up to date), patron saints per municipality (by ISTAT code), business-day counting and deadline shifting. Zero dependencies._

## Installazione

```sh
npm install feriadata
```

## Uso

```ts
import {
  isFestivo,
  isLavorativo,
  giorniLavorativi,
  prossimoGiornoLavorativo,
  aggiungiGiorniLavorativi,
  scadenza,
  festivita,
  motivi,
} from 'feriadata'

isFestivo('2027-10-04')                        // true, San Francesco
isFestivo('2028-09-19', { comune: '063049' })  // true, San Gennaro a Napoli

giorniLavorativi('2027-01-01', '2027-12-31')   // 254
prossimoGiornoLavorativo('2027-12-25')         // '2027-12-27'
aggiungiGiorniLavorativi('2027-12-23', 2)      // '2027-12-27'

// Scadenza che slitta se cade in un festivo (e, con l'opzione, di sabato)
scadenza('2027-01-16', { slittaSabato: true }) // '2027-01-18'

// Elenco completo di un anno, con nome, tipo, fonte e giorno della settimana
festivita(2027, { comune: '015146' })
// [{ data: '2027-01-01', nome: 'Capodanno', giornoSettimana: 'venerdì', infrasettimanale: true, ... }, ...]

// Perché un giorno non è lavorativo
motivi('2026-10-04')                           // ['domenica', "San Francesco d'Assisi, patrono d'Italia"]
motivi('2027-01-18')                           // [] (lavorativo)
```

`infrasettimanale` è `true` quando la festività cade in un giorno che altrimenti sarebbe lavorativo, cioè quando toglie davvero un giorno di lavoro. Per mostrare le date in altri formati o lingue usa `Intl.DateTimeFormat` nel tuo frontend.

Le date si passano come stringhe `YYYY-MM-DD` oppure come oggetti `Date` (letti nel fuso orario locale). Le funzioni restituiscono stringhe `YYYY-MM-DD`, così non ci sono sorprese con i fusi orari.

### Opzioni

| Opzione | Descrizione |
| --- | --- |
| `comune` | Codice ISTAT del comune: aggiunge la festa del santo patrono. |
| `strict` | Se il comune indicato non è nel dataset dei patroni, lancia un errore invece di ignorarlo. |
| `patronoOverride` | Date del patrono da usare al posto del dataset: fisse (`['09-19']`) o regole (`[{ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'martedì', ordinale: 1 }]`). |
| `sabatoLavorativo` | Il sabato conta come lavorativo. |
| `chiusure` | Giorni di chiusura aggiuntivi (`['2027-12-24']`). |

## Patroni

La festa del patrono vale solo nel territorio del comune, e non esiste un elenco ufficiale unico. Il dataset in [`data/patroni.json`](data/patroni.json) è costruito dalla community e contiene **solo dati verificati**: ogni comune indica la fonte (un atto o una pagina ufficiale del comune o di un ente pubblico della città), l'ente che la pubblica e la data della verifica.

```ts
import { patroniDi } from 'feriadata'

patroniDi('063049')
// {
//   istat: '063049', comune: 'Napoli', provincia: 'NA',
//   patroni: [{ nome: 'San Gennaro', tipo: 'fissa', mese: 9, giorno: 19 }],
//   fonte: { ente: 'Comune di Napoli', url: 'https://…', verificatoIl: '2026-12-14' }
// }
```

Le feste a data mobile sono supportate (es. ad Asti il primo martedì di maggio). Se un comune non è nel dataset, il patrono viene ignorato; con `strict: true` viene segnalato con un errore.

**Il tuo comune manca o è sbagliato?** Leggi [CONTRIBUTING.md](CONTRIBUTING.md): basta una pull request con la fonte.

## Limiti e responsabilità

`feriadata` è uno strumento di supporto, non una fonte normativa.

- Gli anni supportati partono dal 2000.
- Il dataset dei patroni è incompleto e le fonti possono cambiare: per buste paga, scadenze legali e fiscali verifica sempre con le fonti ufficiali o con il tuo consulente. Usa `strict: true` per accorgerti dei comuni mancanti e `patronoOverride` per impostare la data corretta per il tuo caso.
- Le regole sullo slittamento delle scadenze variano da adempimento ad adempimento: `scadenza` applica la regola generale, verifica quella specifica.
- Casi non ancora gestiti: festività regionali particolari (es. Lunedì di Pentecoste in Alto Adige) e comuni con regole proprie. Le feste patronali a data mobile (es. "primo martedì di maggio") sono supportate.

Il software è fornito "così com'è", senza garanzie, come previsto dalla [licenza MIT](LICENSE).

## Sviluppo

```sh
npm install
npm test          # test con Vitest
npm run check     # typecheck, test e build
npx changeset     # descrivi la modifica per la prossima release
```

## Licenza

[MIT](LICENSE) © Stefano Esposito
