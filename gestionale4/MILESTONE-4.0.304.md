# I.T.E. 4.0.304 — revisioni documentali e consultazione TEST

Base verificata: `bee70c90b345202c21e1d4aca8f89c43b8c444ef`, ramo `sviluppo-4.0.0-base`. La pipeline 4.0.303 della base è terminata con successo: [run 46504568483](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46504568483). Backup preventivo remoto `backup/pre-revisioni-documentali-304-20261130` sullo stesso SHA, più bundle Git completo locale verificato.

## Utilizzo e risultato

La pagina resta `/gestionale4/documenti303.html`, ora intestata 4.0.304, e il pannello documentale rimane disponibile nella pagina principale. Percorsi e chiave `ite-integrated-299-TEST` sono conservati per continuare a usare i dati TEST esistenti senza migrazione. Il workspace 298 mantiene il proprio archivio distinto.

- **Nuova revisione:** dal documento corrente scegliere il pulsante, inserire motivazione obbligatoria (massimo 500 caratteri), selezionare il nuovo file fittizio e salvare. Il vecchio file resta intatto e scaricabile. Categoria, anagrafica/intervento e rapporto sono conservati, senza spostare il documento a un altro fascicolo.
- **Storico:** l'elenco mostra normalmente solo le versioni correnti. Lo storico permette di scaricare tutte le versioni; la casella «Mostra anche le versioni precedenti» le include nella ricerca. Si può revisionare solo la versione corrente. La rimozione singola resta disponibile per allegati senza storico; non si possono cancellare componenti di una catena di revisioni.
- **Ricerca:** nome file, categoria, archivio, riferimento, rapporto e motivazione; combinabile con categoria e fascicolo intervento. I documenti degli antenati restano visibili nel fascicolo corretto; nessuna inclusione dei documenti di interventi fratelli.
- **Fotografie:** anteprima JPEG/PNG locale, chiusura e liberazione degli URL temporanei alla chiusura, al cambio ricerca e all'uscita dalla pagina. Nessun caricamento del file su server.
- **Backup e quota:** il backup comprende originali e revisioni. Tutti i byte conservati concorrono al limite complessivo di 2 MiB; rimane il limite di 1 MiB per file. L'interfaccia indica lo spazio occupato.

Il motore rifiuta riferimenti mancanti, cicli, ramificazioni, motivazioni assenti e collegamenti modificati, anche all'importazione di un backup. Il salvataggio mantiene i controlli 303 su schede obsolete, revisione, quota, rilettura e ripristino degli errori. I vecchi allegati 303 senza storico restano validi.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 44 test, eseguiti localmente con UTC ed Europe/Rome.
- I 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate su PDF, preventivi/fatture, contratti e fascicoli tecnici.
- `node gestionale4/tests/workspace298.browser.cjs`: ciclo integrato 298 e navigazione mobile degli undici moduli.
- `node gestionale4/tests/documents303.browser.cjs`: ciclo 299–303, backup con file, errori quota/rilettura/corruzione, concorrenza fra schede e pagina principale senza errori JavaScript.
- `node gestionale4/tests/documents304.browser.cjs`: nuova revisione con motivo e rapporto conservato, blocco salvataggio senza motivo, byte originali invariati, download storico, ricerca corrente/storica, categoria, annullamento, anteprima immagine realmente decodificata, liberazione URL, reload e backup/ripristino. Larghezza mobile 390 px, nessuno scorrimento orizzontale o errore JavaScript.

Browser locale: Playwright con Chrome su Windows. Per riprodurre usare Playwright/Chromium, oppure configurare `PLAYWRIGHT_MODULE` e `CHROME_PATH`. La variabile facoltativa `ITE_SCREENSHOT_DIR` salva un'immagine del pannello con soli dati sintetici. L'ispezione visiva locale ha portato a correggere il campo motivazione, che rimaneva visibile dopo l'annullamento a causa dello stile delle etichette.

La pipeline `ite-workspace298.yml` include ora il terzo percorso browser nei due fusi orari. L'esito remoto della 304 deve essere verificato separatamente da quello locale e da quello della base 303. La pipeline non pubblica una demo.

## Limiti e preservazione

Le condizioni della 303 restano applicabili: solo dati fittizi, archiviazione locale non cifrata, nessuna sincronizzazione/autenticazione, controllo CRC32 di corruzione accidentale e firme iniziali del formato, nessuna validazione completa PDF/immagine o normativa, emissione Di.Co./Di.Ri., firma digitale o OCR. L'anteprima riguarda le fotografie; i PDF vengono scaricati. Nessun nuovo PDF o binario di test viene inserito nel repository: le fixture vengono generate durante i test.

Lo storico è una funzione dell'archivio locale, non un registro immutabile certificato. Un ripristino completo del backup può sostituire l'archivio, compreso lo storico. Il confronto localStorage fra schede non equivale a una transazione multiutente atomica. Le quote del browser possono essere inferiori ai limiti applicativi.

Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5. Nessuna scrittura a main/3.0.74. Nessuna pubblicazione demo dichiarata verificata e nessun collaudo hardware iPad/Safari; i test mobile Chrome non sostituiscono quest'ultimo. La validazione copre i percorsi descritti, non tutto lo storico del repository.
