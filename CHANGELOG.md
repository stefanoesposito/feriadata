# festivo

## 0.5.5

### Patch Changes

- d4e8709: Patroni verificati per i capoluoghi delle nuove province sarde: Olbia, Lanusei, Sanluri, Villacidro, Carbonia, Iglesias
- 71f55e1: Patrono di Tempio Pausania verificato (lunedì dopo l'ultima domenica di agosto)

## 0.5.4

### Patch Changes

- 43e6150: Il pacchetto `festivo` è stato rinominato in `feriadata`. L'API non cambia: basta aggiornare l'import. I messaggi di errore ora iniziano con `feriadata:`.
- be7f2b5: Sardegna: codici ISTAT aggiornati dopo la riforma 2025 (Sassari, Nuoro, Oristano, Cagliari) e patrono di Tortolì verificato

## 0.5.3

### Patch Changes

- 1ec0cf7: Trani: San Nicola il Pellegrino, lunedì 3 agosto 2026 (data annuale, Comune di Trani).

## 0.5.2

### Patch Changes

- 33fdd01: Gorizia: Santi Ilario e Taziano, 16 marzo (Comune di Gorizia).

## 0.5.1

### Patch Changes

- 5145d9d: Brindisi: lunedì dopo la prima domenica di settembre (ordinanza sindacale n. 51/2026).

## 0.5.0

### Minor Changes

- 91eb0f7: Nuovo tipo di data `annuale`: per le feste che cambiano ogni anno senza una regola certa si elencano le date documentate anno per anno, ognuna con la sua fonte. Negli anni non elencati la festa non viene calcolata.

### Patch Changes

- 4c67c58: Patroni verificati: Bari (8 maggio) e Bolzano (Lunedì di Pentecoste).

## 0.4.3

### Patch Changes

- ce2eb3a: Patroni verificati: Verona, Venezia, Ravenna, Pesaro, Massa, Lucca e Melito di Napoli.
- 185a17b: Patroni verificati: Padova (13 giugno), Firenze (24 giugno), Vibo Valentia (1 marzo).
- e8485aa: 58 patroni verificati

## 0.4.2

### Patch Changes

- 6a05422: Patroni verificati: Cagliari (30 ottobre), Caltanissetta (29 settembre), Campobasso (23 aprile), Caserta (20 gennaio), Cosenza (12 febbraio), Reggio di Calabria (23 aprile), Savona (18 marzo), La Spezia (19 marzo) e Isernia (19 maggio).

## 0.4.1

### Patch Changes

- 5a736b8: Patroni verificati: Palermo (15 luglio), Messina (3 giugno), Catania (5 febbraio), Rimini (14 ottobre), Prato (8 settembre), Fermo (16 agosto).

## 0.4.0

### Minor Changes

- aa44b1f: Nuovo formato dei dati sui patroni (modifica incompatibile della forma restituita da `patroniDi` ed `elencoPatroni`):
  - ogni comune ha `provincia` e una `fonte` strutturata (`ente`, `url`, `verificatoIl`);
  - ogni patrono ha `tipo` (`fissa`, `giorno-settimana`, `pasqua`) con campi espliciti; il nuovo `scostamento` permette regole come "il lunedì dopo la prima domenica";
  - il dataset contiene solo dati verificati: rimossi il campo `stato` e il tipo `StatoDato`; `strict` ora segnala i comuni mancanti;
  - schema JSON `data/patroni.schema.json`, controllato in CI.

## 0.3.2

### Patch Changes

- 7120b16: Patroni verificati con fonti di enti pubblici delle città: Alessandria (10 novembre), Belluno (11 novembre), Bologna (4 ottobre).

## 0.3.1

### Patch Changes

- c2823a3: Patroni verificati con fonti dei Comuni: Bergamo (26 agosto), Brescia (15 febbraio).

## 0.3.0

### Minor Changes

- b5cf5cd: Ogni festività ora indica `giornoSettimana` (es. `'lunedì'`) e `infrasettimanale` (se toglie davvero un giorno di lavoro). Nuova funzione `motivi(data)`: spiega perché un giorno non è lavorativo (domenica, sabato, festività).

## 0.2.0

### Minor Changes

- d06d1b2: Patroni con data mobile: regole come "primo martedì di maggio" o "50 giorni dopo Pasqua", anche in `patronoOverride`. Nuovi tipi `DataFesta` e `RegolaData`. Patrono di Asti (primo martedì di maggio) verificato.

## 0.1.4

### Patch Changes

- aa5a68a: Patroni verificati con fonti dei Comuni: Agrigento (25 febbraio), Aosta (7 settembre), Arezzo (7 agosto), Avellino (14 febbraio).

## 0.1.3

### Patch Changes

- 7e7bea6: Patroni di Roma (29 giugno), Milano (7 dicembre) e Torino (24 giugno) verificati con fonti ufficiali dei Comuni.

## 0.1.2

### Patch Changes

- 154220a: Patrono di Napoli (San Gennaro, 19 settembre) verificato con fonte ufficiale del Comune.

## 0.1.1

### Patch Changes

- 4d1e186: README: badge di versione npm, CI e licenza. Prima release pubblicata da GitHub Actions con trusted publishing.

## 0.1.0

### Minor Changes

- a5a5ae8: Prima versione: festività nazionali con periodi di validità (incluso San Francesco dal 2026), Pasqua, giorni lavorativi, scadenze e patroni per comune con stato di verifica.
