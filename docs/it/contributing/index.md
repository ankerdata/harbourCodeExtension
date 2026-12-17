# Come contribuire

Grazie per voler aiutare! Correzioni, nuove funzioni, traduzioni e documentazione migliore sono tutte
benvenute. Questa pagina spiega il percorso da un'idea a una pull request accettata.

## Il percorso di una modifica

1. **Apri una issue** nel [repository](https://github.com/ankerdata/harbourCodeExtension/issues)
   descrivendo il problema o l'idea, prima di scrivere molto codice. Qualcuno potrebbe già lavorarci,
   o avere un suggerimento.
2. Fai un **fork** del repository su GitHub e clona il tuo fork.
3. **Crea un branch** da `master`, con il tipo di modifica e la issue nel nome:
   `bugfix/80-breve-descrizione` o `feature/40-breve-descrizione`. Un branch per modifica.
4. **Scrivi la modifica**, con i test ([Preparare l'ambiente](./development)).
5. **Aggiorna la documentazione**: la pagina della funzione in `docs/` e le sue traduzioni
   ([Scrivere la documentazione](./docs)), e una voce in `client/CHANGELOG.md` con il problema, la
   causa e la soluzione.
6. **Apri una pull request** dal tuo branch verso `master` del repository originale, collegando la
   issue (`Closes #80`).
7. La CI esegue il controllo dei tipi e i test su Linux, Windows e macOS. Un maintainer la revisiona.

[![Il percorso di una modifica: issue, fork, branch, modifica con test, documentazione, pull request, CI e revisione, accettata](/images/contributing-path-it.svg)](/images/contributing-path-it.svg)

## Regole del progetto

- **Inglese** nel codice, nei commenti, nei messaggi di commit, nelle pull request, nel README e nel
  CHANGELOG. I testi mostrati all'utente vengono tradotti ([Tradurre](./translating)).
- **Generico**: niente di specifico di un'azienda o di un progetto nel codice. Ciò che è specifico va
  nelle impostazioni di quel progetto.
- **Test** per ogni correzione e funzione: si trovano in `client/test` e `server/test` (Jest).
- **Pull request piccole** vengono revisionate prima: un argomento ciascuna.
- **Messaggi di commit** che iniziano con un verbo all'imperativo e dicono cosa cambia:
  *Skip unreadable workspace entries instead of crashing*.

## Branch di un fork con molte modifiche

Quando tieni aperte più pull request insieme, un branch di integrazione aiuta a provarle insieme prima
che vengano accettate:

```
master ─┬─ bugfix/...  ─┐
        ├─ feature/... ─┼─► staging   (tutte insieme, per provare l'estensione completa)
        └─ docs/...    ─┘
```

- Ogni pull request si apre dal proprio branch, mai da `staging`.
- `staging` riceve solo i merge di quei branch; `git config rerere.enabled true` fa ricordare a git come
  è stato risolto ogni conflitto, così il merge successivo è veloce.
- Quando una pull request viene accettata nell'originale, aggiorna il tuo `master` e ricostruisci
  `staging` sopra di esso.
