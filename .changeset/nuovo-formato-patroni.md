---
"festivo": minor
---

Nuovo formato dei dati sui patroni (modifica incompatibile della forma restituita da `patroniDi` ed `elencoPatroni`):
- ogni comune ha `provincia` e una `fonte` strutturata (`ente`, `url`, `verificatoIl`);
- ogni patrono ha `tipo` (`fissa`, `giorno-settimana`, `pasqua`) con campi espliciti; il nuovo `scostamento` permette regole come "il lunedì dopo la prima domenica";
- il dataset contiene solo dati verificati: rimossi il campo `stato` e il tipo `StatoDato`; `strict` ora segnala i comuni mancanti;
- schema JSON `data/patroni.schema.json`, controllato in CI.
