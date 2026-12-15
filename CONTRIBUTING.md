# Contribuire a feriadata

Grazie! Il contributo più prezioso è aggiungere o correggere il **santo patrono del tuo comune**.

## Aggiungere o correggere un patrono

1. Trova il **codice ISTAT** del comune (6 cifre, es. `063049` per Napoli). È nell'elenco dei comuni pubblicato dall'ISTAT.
2. Trova una **fonte primaria**: un atto o una pagina ufficiale del comune che indichi il patrono e il giorno di festa. Per esempio:
   - il sito istituzionale del comune (pagina sulla festa patronale, avvisi di chiusura degli uffici);
   - un'ordinanza, una delibera o un atto pubblicato all'albo pretorio;
   - lo statuto comunale (la raccolta ufficiale è sul portale del Ministero dell'Interno), anche se molti statuti non nominano il patrono;
   - in mancanza di fonti del comune, un avviso ufficiale di **un altro ente pubblico con sede in quella città** (Camera di commercio, ufficio scolastico, tribunale, università, uffici regionali o statali) che chiude **per la festa del Santo Patrono** in quella data.

   Se le fonti si contraddicono sulla data, lascia il comune fuori da `patroni.json` e apri una issue.

   Giornali, blog, siti turistici e siti di calendari **non** bastano: possono aiutarti a trovare la fonte, ma non la sostituiscono. Nel file entrano solo dati verificati.
3. Aggiungi o modifica la voce in [`data/patroni.json`](data/patroni.json), mantenendo l'ordine per codice ISTAT. VS Code ti suggerisce i campi e segnala gli errori grazie allo schema [`data/patroni.schema.json`](data/patroni.schema.json):

```json
{
  "istat": "063049",
  "comune": "Napoli",
  "provincia": "NA",
  "patroni": [{ "nome": "San Gennaro", "tipo": "fissa", "mese": 9, "giorno": 19 }],
  "fonte": {
    "ente": "Comune di Napoli",
    "url": "https://link-alla-fonte",
    "verificatoIl": "2026-12-14"
  }
}
```

4. Esegui `npx changeset`, scegli `patch` e scrivi ad esempio "Patrono di Napoli verificato".
5. Apri la pull request.

### Regole sui dati

- **Solo dati verificati**, con la fonte in `fonte.url`, l'ente che la pubblica in `fonte.ente` e la data del controllo in `fonte.verificatoIl`.
- **Non copiare da Wikipedia**: i suoi contenuti hanno una licenza (CC BY-SA) incompatibile con la licenza MIT del progetto. Wikipedia può aiutarti a trovare la fonte, ma il dato va preso dalla fonte stessa.
- Il giorno è quello della festa civile nel comune, che non sempre coincide con la festa liturgica del santo. Può essere:
  - fisso: `{ "tipo": "fissa", "mese": 9, "giorno": 19 }`;
  - un giorno della settimana in un mese: `{ "tipo": "giorno-settimana", "mese": 5, "giornoSettimana": "martedì", "ordinale": 1 }` (primo martedì di maggio; `"ordinale": -1` = ultimo). Con `"scostamento": 1` si sposta di un giorno: domenica + 1 = "il lunedì dopo la prima domenica";
  - legato alla Pasqua: `{ "tipo": "pasqua", "giorni": 50 }` (Lunedì di Pentecoste);
  - **annuale**, quando la data cambia ogni anno senza una regola certa: `{ "tipo": "annuale", "date": [{ "anno": 2026, "mese": 9, "giorno": 7, "fonte": { … } }] }`. Ogni anno ha la sua data e, se serve, la sua fonte. Negli anni non elencati la festa non viene calcolata: meglio un buco che una data inventata. Quando due anni confermano una regola, passa al tipo che la descrive.
- Più patroni festeggiati in giorni diversi vanno in più voci dell'array `patroni`.
- I test controllano lo schema, l'ordine dei codici ISTAT e che ogni data esista davvero: se `npm test` passa, il formato è giusto.

## Codice

```sh
npm install
npm run check
```

Ogni modifica al comportamento deve avere un test. Ogni modifica che finisce in una release deve avere un changeset (`npx changeset`).
