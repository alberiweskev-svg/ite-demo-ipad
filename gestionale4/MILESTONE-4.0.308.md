# I.T.E. 4.0.308 — ricerca e modifica guidata delle anagrafiche TEST

Base verificata: `7a0d74492270f95de54653df2c5cbddeadaabbfb`, ramo `sviluppo-4.0.0-base`. La pipeline della 307 è conclusa con successo: [run 46516191216](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46516191216). Backup preventivo remoto `backup/pre-anagrafiche-308-20261130` sullo stesso SHA e bundle Git locale completo verificato.

## Utilizzo

Il nuovo pannello **Ricerca e modifica anagrafiche TEST** è disponibile prima del pannello di inserimento nella pagina `/gestionale4/documenti303.html`, ora intestata 4.0.308, e nella pagina principale.

Scegliere Clienti, Sedi, Impianti, Apparecchiature o Interventi. La ricerca considera i campi testuali, compresi nome, indirizzo, marca, modello, matricola, descrizione e identificativi; non distingue maiuscole e minuscole. Premere **Modifica** sul record desiderato, aggiornare i dati descrittivi e scegliere **Salva modifica TEST**. **Annulla modifica** conserva lo stato già salvato. L'inserimento dei nuovi record resta nelle maschere sottostanti, senza richiedere JSON.

Campi modificabili nel nuovo percorso:

- Clienti: nome.
- Sedi: nome e indirizzo.
- Impianti: nome.
- Apparecchiature: nome, marca, modello e matricola.
- Interventi: nome e descrizione.

Identificativi e collegamenti alla gerarchia sono mostrati ma non modificabili. Non viene offerta la riassegnazione di sedi, impianti, apparecchiature o interventi ad altri genitori. Il motore rifiuta tali campi anche se passati direttamente all'API. Rapporti e revisioni dei lavori conclusi conservano il percorso specifico già esistente; modificare la descrizione dell'anagrafica intervento non riscrive il rapporto chiuso.

## Integrità, storico e concorrenza

Le modifiche mantengono gli ID e tutti i collegamenti; contenuti, checksum, revisioni e proprietà degli allegati restano identici. Nuovi nomi e descrizioni vengono usati dalle viste e dai fascicoli preparati successivamente. Le esportazioni già scaricate restano snapshot indipendenti.

Ogni modifica registra revisione dell'archivio, data e copie indipendenti del record prima e dopo. L'elenco permette di aprire lo storico descrittivo del record; le date sono mostrate in Europe/Rome. Il backup completo conserva anche questi dati. Lo storico locale non è un registro immutabile certificato e un ripristino completo può sostituirlo.

I testi sono limitati a 2.000 caratteri per campo; sono rimossi gli spazi iniziali/finali. Non si può svuotare un campo descrittivo già compilato; la matricola facoltativa può essere cancellata. Campi facoltativi non presenti nei record precedenti non vengono aggiunti vuoti automaticamente. Un salvataggio senza cambiamenti effettivi non incrementa la revisione.

La revisione viene catturata all'apertura dell'editor. Una modifica dell'archivio prima del salvataggio richiede di annullare e ricaricare il record: la bozza rimane nel modulo dopo l'errore. Una scheda browser obsoleta non può sovrascrivere lo stato salvato da un'altra scheda. Un errore di quota non sostituisce né l'archivio salvato né la bozza. Il recupero completo 307 chiude l'editor per evitare l'uso di una bozza riferita al vecchio archivio.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 71 test in UTC ed Europe/Rome.
- I 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate.
- I sei percorsi browser precedenti e `node gestionale4/tests/master308.browser.cjs`.
- Prove del motore: modifica dei cinque livelli, stabilità di identificativi/gerarchia/byte allegati, campi protetti, archivio non supportato, record assente, testi vuoti/troppo lunghi, modifica nulla, conflitto revisione, ricerca indipendente dai risultati restituiti, audit prima/dopo senza alias e roundtrip del backup, cancellazione matricola e rifiuto dati non TEST.
- Prove browser: ricerca, modifica cliente e storico, reload, annullamento e salvataggio nullo, indirizzo sede e dati apparecchiatura/intervento, aggiornamento dei selettori documentali, conflitto nella stessa scheda, seconda scheda concorrente, quota senza perdita della bozza, allegati identici, layout mobile 390 px e pagina principale senza errori JavaScript.

Playwright con Chrome su Windows per i test locali. La pipeline `ite-workspace298.yml` esegue sette percorsi browser nei due fusi orari. L'esito remoto deve essere distinto da quello locale. I formati di archivio, allegati, scheda stampabile, ZIP e copie di recupero delle revisioni precedenti restano compatibili.

## Limiti e preservazione

Questa revisione aggiunge modifiche descrittive guidate; non una migrazione della gerarchia, unione di clienti duplicati o cancellazione di anagrafiche. I banchi JSON precedenti restano strumenti TEST separati dal nuovo percorso, con la loro validazione esistente.

Restano archiviazione locale, quote, assenza di sincronizzazione/autenticazione e le condizioni di recupero 307. Il confronto delle revisioni non equivale a una transazione multiutente atomica. Nessun PDF reale o nuovo binario nel repository. Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5; nessuna scrittura a main/3.0.74. Nessuna demo dichiarata verificata e nessun collaudo hardware iPad/Safari. La validazione copre i percorsi descritti, non tutto lo storico del repository.
