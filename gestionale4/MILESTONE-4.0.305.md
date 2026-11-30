# I.T.E. 4.0.305 — esportazione fascicolo ZIP TEST

Base verificata: `8250ff763e08a5e2cffeb27d9f71f420ce91037f`, ramo `sviluppo-4.0.0-base`. La pipeline della 304 è conclusa con successo: [run 46506582757](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46506582757). Backup preventivo remoto `backup/pre-fascicolo-zip-305-20261130` sul medesimo SHA e bundle Git locale completo verificato.

## Utilizzo

Aprire `/gestionale4/documenti303.html`, ora intestata 4.0.305, oppure il pannello documentale nella pagina principale. Scegliere un intervento nel filtro Fascicolo e premere **Esporta fascicolo ZIP TEST**. Il pulsante resta disabilitato senza un intervento selezionato. La casella «Includi tutte le revisioni nello ZIP» abilita lo storico completo; altrimenti vengono incluse solo le versioni correnti.

La ricerca testuale, il filtro categoria e la visualizzazione storica dell'elenco non restringono il pacchetto: lo ZIP contiene l'intero fascicolo selezionato e il suo ambito è dichiarato accanto al pulsante. Include gli allegati del cliente, della sede, dell'impianto e dell'apparecchiatura antenati dell'intervento. Esclude documenti e rapporti degli altri interventi, anche quando appartengono allo stesso cliente.

## Contenuto del pacchetto

- `indice-TEST.json`: schema, flag TEST, intervento, revisione dell'archivio, data di esportazione e scelta storico; per ogni file elenca percorso, dimensione e SHA-256. Per gli allegati riporta nome originale, categoria, proprietà gerarchica, rapporto, numero di versione, stato corrente, predecessore e motivazione.
- `intervento-TEST.json`: gerarchia e fascicolo del motore 296, compresi appuntamenti, preventivi e riferimenti contabili collegati, più rapporti dell'intervento selezionato e relative revisioni.
- `allegati/<progressivo>-<id>.<estensione>`: byte originali verificati, senza conversioni. I percorsi impiegano un progressivo e gli ID validati, evitando collisioni su file system che ignorano maiuscole/minuscole e nomi riservati Windows; nomi originali uguali non sovrascrivono file diversi. Il nome originale è conservato nell'indice.
- `LEGGIMI-TEST.txt`: ambito, uso e limiti del pacchetto.

L'indice contiene hash di tutti gli altri file e non di se stesso. Con sole versioni correnti, un riferimento al predecessore può indicare una versione non inclusa: è metadato storico, non un percorso di file mancante da ripristinare. La casella storico include tutti i predecessori del fascicolo.

L'esportazione fotografa una sola revisione prima di avviare le operazioni asincrone. Una modifica successiva dell'archivio non mescola dati nuovi e vecchi nel pacchetto. Il nome ZIP e l'indice identificano la revisione esportata; non è promessa l'identità binaria di esportazioni ripetute. L'operazione non modifica archivio, revisioni o audit. Un fascicolo senza allegati può esportare comunque indice, contesto e istruzioni.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 51 test, eseguiti localmente in UTC ed Europe/Rome.
- 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate su PDF, preventivi/fatture, contratti e fascicoli tecnici.
- I percorsi browser precedenti `workspace298.browser.cjs`, `documents303.browser.cjs` e `documents304.browser.cjs`.
- `node gestionale4/tests/dossier305.browser.cjs`: download ZIP reale, lettura CRC32, byte identici e SHA-256, versioni correnti/storico, inclusione antenati, esclusione altri interventi, rapporti, separazione dai filtri dell'elenco, immutabilità dell'archivio, errore di esportazione senza download parziale e riabilitazione del pulsante, layout mobile 390 px e pagina principale senza errori JavaScript.
- Prove del motore: nomi originali duplicati senza collisioni, fascicolo vuoto, file corrotto, flag non TEST, intervento inesistente, nome con attraversamento di directory, modifica dello stato durante il calcolo asincrono e fallimento delle dipendenze.

Playwright con Chrome su Windows per i test locali; configurare `PLAYWRIGHT_MODULE` e `CHROME_PATH` se necessario, oppure installare Playwright/Chromium. La pipeline `ite-workspace298.yml` esegue ora quattro percorsi browser nei due fusi orari e conserva anche la dipendenza ZIP nell'artifact di sorgenti. L'artifact non è un sito completo autonomo né una pubblicazione demo. L'esito remoto della 305 deve essere verificato separatamente.

## Dipendenze, limiti e preservazione

Riutilizzata la libreria locale `vendor/jszip.min.js` 3.10.1 già presente con la relativa licenza; nessun CDN o invio di file a server. SHA-256 usa Web Crypto: occorre HTTPS oppure localhost in un browser compatibile.

Lo ZIP è una consegna di consultazione, **non un backup ripristinabile**. Il recupero dell'archivio rimane affidato al backup JSON TEST completo. Il pacchetto non è cifrato, firmato digitalmente o certificato: SHA-256 permette il confronto con l'indice, non prova autenticità o identità. Nessuna emissione o validazione normativa Di.Co./Di.Ri., OCR, conversione o controllo completo della conformità PDF/immagine. I test generano byte PDF/immagine sintetici; nessun PDF reale o nuovo binario viene aggiunto al repository.

Restano archiviazione locale, limiti 1 MiB per file e 2 MiB complessivi, assenza di sincronizzazione/autenticazione e le altre condizioni della 304. Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5; nessuna scrittura a main/3.0.74. Nessuna demo dichiarata verificata e nessun collaudo hardware iPad/Safari. La validazione copre i percorsi descritti, non tutto lo storico del repository.
