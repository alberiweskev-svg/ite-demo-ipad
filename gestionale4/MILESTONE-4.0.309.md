# I.T.E. 4.0.309 — agenda grafica TEST giorno/settimana/mese

Base verificata: `14e37084c0c4289d24584411b0c46c9d22b57f63`, ramo `sviluppo-4.0.0-base`. Pipeline della 308 conclusa con successo: [run 46517652565](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46517652565). Backup preventivo remoto `backup/pre-agenda-grafica-309-20261130` sullo stesso SHA e bundle Git locale completo verificato.

## Utilizzo

Nella pagina `/gestionale4/documenti303.html`, ora intestata 4.0.309, e nella pagina principale, il pannello operativo dispone ora di un calendario grafico al posto dell'elenco periodico della 301:

- **Giorno:** appuntamenti della data scelta, ordinati per istante effettivo.
- **Settimana:** sette schede da lunedì a domenica; su schermi stretti vengono disposte verticalmente.
- **Mese:** griglia con intestazioni lunedì-domenica, giorni dei mesi adiacenti evidenziati e conteggio degli appuntamenti. Selezionare un giorno per leggere e scegliere gli appuntamenti nell'area di dettaglio.
- **Periodo precedente/successivo:** spostamento di un giorno, sette giorni o un mese secondo la vista. Nel cambio mese il giorno viene limitato all'ultimo giorno disponibile, anche negli anni bisestili.
- **Filtro agenda per operatore:** suggerimenti dai nomi presenti nell'archivio. Il confronto è sul nome completo, ignorando maiuscole/minuscole; vuoto significa tutti. Un nome non presente mostra un calendario senza appuntamenti.

Gli appuntamenti e la legenda usano colori coerenti calcolati dal nome dell'operatore, senza modificare i dati dell'archivio. La palette contiene sei colori e può essere condivisa da più operatori: i nomi restano sempre disponibili e non si deve usare il solo colore per identificare una persona.

Il conteggio indica gli appuntamenti unici nel calendario visibile, compresi i giorni adiacenti della griglia mensile. Una visita a cavallo di mezzanotte compare nei due giorni interessati, ma non viene contata due volte. Una fine esattamente a mezzanotte non occupa il giorno successivo.

## Intervento e documenti

Selezionare un appuntamento imposta intervento, operatore e preventivo univoco. Viene recuperato il rapporto già arrivato per lo stesso intervento/operatore oppure predisposto un nuovo ID per l'arrivo. La selezione da sola non scrive dati e non registra un arrivo.

Il fascicolo e i selettori documentali vengono aggiornati tramite il collegamento introdotto nella 307. Descrizione operativa, rapporto chiuso selezionato e motivazione precedenti vengono azzerati al cambio di contesto, per non riportare dati di un altro lavoro. L'arrivo duplicato resta bloccato dal motore e dall'interfaccia.

Questa è una griglia di consultazione e selezione delle date/appuntamenti, non un pianificatore orario trascinabile. Inserimento e controllo sovrapposizioni restano nelle maschere guidate esistenti. Nessuna riscrittura o migrazione di appuntamenti, rapporti o altri archivi. Il workspace 298 mantiene il calendario e l'archivio distinti.

## Date, fuso e visualizzazione

La data iniziale, le assegnazioni ai giorni e gli orari visualizzati sono esplicitamente in **Europe/Rome**, indipendentemente dal fuso dell'ambiente che esegue il codice. Il calcolo delle date della griglia usa giorni UTC senza effettuare somme di 24 ore sui confini locali; sono coperti i passaggi all'ora legale/solare e gli appuntamenti memorizzati con offset diversi. L'ordinamento usa gli istanti, non il confronto alfabetico delle stringhe ISO. Appuntamenti importati senza fuso esplicito vengono segnalati come non visualizzabili, senza indovinare o riscrivere gli orari; le maschere guidate producono già orari con fuso.

I pulsanti sono utilizzabili da tastiera; nella vista mese i nomi accessibili riportano data completa e numero di appuntamenti, e il giorno selezionato è indicato. Nella verifica mobile a 390 px non è presente scorrimento orizzontale. L'ispezione visiva ha portato a eliminare gli zeri ripetuti dalle celle vuote e a usare badge separati per gli appuntamenti.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 79 test in UTC ed Europe/Rome.
- I 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate.
- I sette percorsi browser precedenti e `node gestionale4/tests/calendar309.browser.cjs`.
- Prove del motore: griglie e lunedì iniziale, febbraio bisestile, date non valide, offset ISO, mezzanotte e visite su più giorni, cambi d'ora di marzo/ottobre, filtro e colori stabili, navigazione mese/anno, ordine cronologico effettivo e immutabilità dell'archivio.
- Prove browser: viste grafiche, orari Roma, filtro operatore e colori, visite su più celle, navigazione e fine mese, selezione intervento-documenti, riuso del rapporto aperto, blocco doppio arrivo, azzeramento descrizioni precedenti, nessuna scrittura alla selezione, griglia mobile e pagina principale senza errori JavaScript.

Playwright con Chrome su Windows per i test locali; la prova 309 usa anche un contesto browser America/New_York per verificare la presentazione Europe/Rome. `ITE_CALENDAR_TEST_DIR` salva un'immagine sintetica del calendario mobile fuori dal repository. La pipeline `ite-workspace298.yml` esegue otto percorsi browser nei due fusi orari. L'esito remoto deve essere distinto da quello locale.

## Limiti e preservazione

Colori derivati dal nome, non anagrafica operatori con identificativo proprio. Nessun drag-and-drop, sincronizzazione remota, notifica o gestione di fusi per utente. Restano gli strumenti di pianificazione e i limiti dell'archivio locale già documentati. Il rilevamento dei conflitti continua a seguire le regole del motore esistente; questa revisione non modifica l'identità degli operatori o le regole di pianificazione.

Solo dati sintetici nei test. Nessun PDF reale o nuovo binario nel repository. Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5; nessuna scrittura a main/3.0.74. Nessuna demo dichiarata verificata né collaudo hardware iPad/Safari. La validazione copre i percorsi descritti, non tutto lo storico del repository.
