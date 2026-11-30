# I.T.E. 4.0.306 — scheda fascicolo leggibile e stampabile TEST

Base verificata: `a3ad29acc4697b3d41a5d18a79b3929b79dbcec1`, ramo `sviluppo-4.0.0-base`. La pipeline della 305 è conclusa con successo: [run 46508227111](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46508227111). Backup preventivo remoto `backup/pre-scheda-fascicolo-306-20261130` sul medesimo SHA e bundle Git locale completo verificato.

## Utilizzo

Aprire `/gestionale4/documenti303.html`, ora intestata 4.0.306, oppure il pannello documentale nella pagina principale. Selezionare un intervento nel filtro Fascicolo:

- **Apri scheda stampabile TEST** apre una nuova scheda del browser con il riepilogo. Usare Stampa nel browser per stampare o salvare un PDF.
- **Scarica scheda HTML TEST** salva un documento autonomo consultabile anche senza il gestionale. Le fotografie selezionate sono incorporate nel file e non richiedono collegamenti esterni.
- **Esporta fascicolo ZIP TEST** include ora anche `scheda-TEST.html`, indicizzata con dimensione e SHA-256 insieme agli altri file.

La casella **Includi tutte le revisioni documentali nelle esportazioni** si applica sia allo ZIP sia alla scheda. Senza selezione sono elencate le sole versioni documentali correnti. Le revisioni dei rapporti sono sempre mostrate, se presenti, come dichiarato nell'interfaccia. La casella **Includi fotografie nella scheda** controlla solo le immagini incorporate: disabilitarla mantiene tutte le fotografie nell'indice e tutti i file originali nello ZIP.

Ricerca e filtro categoria restringono soltanto l'elenco della pagina, non il fascicolo esportato. Pulsanti disabilitati senza intervento selezionato. Nessuna modifica dell'archivio, delle revisioni o dell'audit durante la preparazione della scheda.

## Contenuto e impaginazione

La scheda contiene gerarchia cliente → sede → impianto → apparecchiatura → intervento, appuntamenti, rapporti con orari/durata/descrizione, motivazioni e descrizioni precedenti delle revisioni dei rapporti, indice allegati e fotografie facoltative. L'indice riporta versione corrente o precedente, motivazione, categoria e collegamento gerarchico/rapporto.

Sono inclusi i documenti degli antenati dell'intervento; sono esclusi documenti e rapporti degli altri interventi. Gli orari sono presentati esplicitamente in Europe/Rome, con anno a quattro cifre. I PDF sono elencati e restano file separati nello ZIP: non vengono incorporati o convertiti nella scheda.

Stili A4 con margini, intestazioni tabella ripetibili, gestione delle interruzioni e immagini adattate alla pagina. La stampa locale di prova è stata prodotta realmente da Chrome, renderizzata con Poppler e ispezionata pagina per pagina. Corretto un piè di pagina inizialmente isolato: il caso sintetico verificato occupa due pagine A4 senza tagli o sovrapposizioni. Il numero di pagine dipende dai contenuti; non è imposto un limite generale di due pagine.

Ogni testo dell'archivio è convertito in testo HTML escapato. La scheda non contiene script, moduli o risorse di rete; usa una Content Security Policy e immagini data URI verificate dal motore documentale. La finestra aperta non mantiene un riferimento al gestionale. Gli URL temporanei per apertura/scaricamento vengono liberati. Anche testi simulati contenenti markup ostile sono stati provati nel browser come testo inerte.

## Compatibilità del pacchetto

L'indice ZIP mantiene lo schema 305 con campi aggiuntivi `versioneApplicazione: 4.0.306` e `fotografieNellaScheda`. Il contesto JSON e i file originali restano disponibili. Il riepilogo è prodotto dallo stesso snapshot e dalla stessa data dell'esportazione; il suo SHA-256 è nell'indice. Scheda e ZIP possono essere più grandi degli originali perché le foto sono incorporate anche nell'HTML. Il limite di 2 MiB riguarda gli allegati conservati nell'archivio, non la dimensione del pacchetto finale.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 56 test, eseguiti localmente in UTC ed Europe/Rome.
- I 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate su PDF, preventivi/fatture, contratti e fascicoli tecnici.
- I quattro percorsi browser precedenti: `workspace298.browser.cjs`, `documents303.browser.cjs`, `documents304.browser.cjs`, `dossier305.browser.cjs`.
- `node gestionale4/tests/report306.browser.cjs`: apertura senza opener, testo ostile inerte e assenza di richieste esterne, fotografie realmente decodificate, produzione PDF A4 con Chrome, scaricamento HTML autonomo, opzioni storico/fotografie, hash della scheda nello ZIP e permanenza degli originali, archivio invariato, gestione errore, layout mobile e pagina principale senza errori JavaScript.

Browser locale: Playwright con Chrome su Windows. Per riprodurre usare Playwright/Chromium, oppure configurare `PLAYWRIGHT_MODULE` e `CHROME_PATH`. La variabile facoltativa `ITE_REPORT_TEST_DIR` salva PDF e screenshot sintetici per ispezione fuori dal repository. La pipeline `ite-workspace298.yml` esegue ora cinque percorsi browser nei due fusi orari. Il risultato remoto va verificato separatamente da quello locale.

## Limiti e preservazione

La scheda è di consultazione TEST: non emette né sostituisce Di.Co./Di.Ri., firme digitali, certificazioni o documenti normativamente validati. La stampa PDF dipende dal browser e dalle impostazioni scelte; non sono stati collaudati hardware iPad, Safari reale o stampanti fisiche. Nessun OCR, conversione dei PDF allegati o verifica completa della loro conformità.

Scheda HTML, PDF prodotto dal browser e ZIP non sono backup ripristinabili: per il recupero usare il backup JSON TEST completo. File non cifrati; la scheda scaricata incorpora le fotografie quando selezionate. Restano archiviazione locale, quote 1 MiB per file e 2 MiB totali, assenza di sincronizzazione/autenticazione e le condizioni della 305.

Solo dati sintetici nei test. Nessun PDF reale o nuovo binario inserito nel repository. Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5; nessuna scrittura a main/3.0.74. Nessuna demo pubblicata o dichiarata verificata. La validazione copre i percorsi descritti, non tutto lo storico dei moduli del repository.
