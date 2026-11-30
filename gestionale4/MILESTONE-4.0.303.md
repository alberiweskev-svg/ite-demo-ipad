# I.T.E. 4.0.303 — gestione documentale TEST

Base verificata: `6c2cbf2cbcc77efce7a94f6a6e425fbf7c675b79`, ramo `sviluppo-4.0.0-base`. Backup remoto `backup/pre-documentale-303-20261130` sul medesimo SHA; bundle Git locale completo creato e verificato prima delle modifiche.

## Utilizzo

Servire il repository via HTTP locale e aprire `/gestionale4/documenti303.html`, oppure il pannello Documenti e fotografie nella pagina principale. La pagina dedicata usa esattamente l'archivio `ite-integrated-299-TEST` dei moduli 299–302. Il workspace 298 mantiene il proprio archivio distinto: nessuna migrazione automatica o fusione degli archivi.

Inserire anagrafiche nella gerarchia cliente → sede → impianto → apparecchiatura → intervento. Selezionare categoria e collegamento, scegliere un file fittizio, confermare i dati TEST e salvare. PDF Di.Co./Di.Ri., fotografie JPEG/PNG e allegati PDF/JPEG/PNG sono conservati localmente insieme ai dati, non caricati su server. Un allegato può essere associato anche a un rapporto dell'intervento. Il fascicolo intervento include i documenti collegati ai suoi antenati, senza includere quelli di interventi fratelli. Scaricamento e rimozione sono disponibili; il backup JSON completo include i byte dei file e li ripristina. I vecchi backup senza allegati restano importabili.

## Consolidamento 299–302

- Blocco del doppio arrivo per stesso operatore/intervento anche nel motore.
- Salvataggio condiviso con controllo dello snapshot persistito, rilettura e rollback verificato. Una scheda obsoleta deve ricaricare; un archivio illeggibile non viene sostituito automaticamente.
- Decisioni Extra booleane; prove di approvazione parziale e annullamento atomico del lotto non valido.
- TD04 del banco 299–302: eredita il preventivo della vendita, rifiuta una commessa diversa e il superamento cumulativo dell'importo originario. Il workspace 298 conserva il requisito esplicito del preventivo.
- Riparata una sequenza letterale `\n` nel lettore PDF locale e il confine di parola TEST nel fallback; corretti gli avvii anticipati di sei coppie motore/interfaccia nella pagina principale. Nessuna modifica alle implementazioni POS, CAD, GAS o ai moduli originali 2.7.5.

## Test riproducibili

- `node --test gestionale4/tests/*.test.cjs`: 37 test, eseguiti con UTC ed Europe/Rome.
- I 17 script `gestionale4/test-*.js` e 8 regressioni mirate del lettore PDF, preventivi/fatture, contratti e fascicoli tecnici.
- `node gestionale4/tests/workspace298.browser.cjs`: ciclo completo dell'archivio 298 e navigazione mobile degli undici moduli.
- `node gestionale4/tests/documents303.browser.cjs`: inserimento anagrafica guidato, agenda, arrivo, chiusura, revisione motivata, PDF Di.Co./Di.Ri., fotografia, fascicolo gerarchico, byte scaricati identici, persistenza, backup/ripristino, rimozione, file non valido, seconda scheda obsoleta, quota, errore di rilettura e archivio corrotto. Verifica anche il caricamento della pagina principale senza errori JavaScript.

Browser locale: Playwright con Chrome su Windows, pagina documentale a larghezza 390 px. Per riprodurre usare Playwright/Chromium, oppure impostare `PLAYWRIGHT_MODULE` e `CHROME_PATH`. La pipeline `ite-workspace298.yml` esegue entrambe le suite browser e i test in due fusi; l'esito remoto deve essere distinto da quello locale. Non pubblica una demo.

## Limiti e pubblicazione

Massimo 1 MiB per file e 2 MiB totali di allegati; il browser può imporre una quota inferiore. Sono verificati estensione, MIME, firma iniziale, dimensione e CRC32, non la conformità completa PDF/immagine, l'autenticità o le firme digitali. Il CRC32 rileva corruzione accidentale e non sostituisce una firma crittografica. Nessun OCR, compilazione, emissione o validazione normativa di Di.Co./Di.Ri. La conferma TEST non può determinare automaticamente se il contenuto è realmente fittizio.

Archivio locale, non cifrato, senza autenticazione o sincronizzazione fra dispositivi. Il controllo delle schede rileva snapshot obsoleti ma localStorage non offre una transazione multiutente atomica. Esportare regolarmente i backup e custodirli come i file originali. Nessun PDF reale o file binario aggiunto al repository: i test generano soltanto byte sintetici durante l'esecuzione.

Nessuna pubblicazione demo dichiarata verificata. Nessun collaudo hardware iPad/Safari; la larghezza mobile Chrome non lo sostituisce. I rami main/3.0.74 non fanno parte delle modifiche. I test coprono i percorsi descritti, non certificano l'intero storico dei numerosi moduli del repository.
