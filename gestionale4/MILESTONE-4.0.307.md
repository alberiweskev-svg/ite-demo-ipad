# I.T.E. 4.0.307 — recupero guidato e collegamento intervento-fascicolo TEST

Base verificata: `b246a89625bf15f19e57711d0de72a047633ee54`, ramo `sviluppo-4.0.0-base`. Pipeline della 306 conclusa con successo: [run 46512080612](https://github.com/alberiweskev-svg/ite-demo-ipad/actions/runs/46512080612). Backup preventivo remoto `backup/pre-recupero-307-20261130` sullo stesso SHA e bundle Git locale completo verificato.

## Problema risolto e utilizzo

L'archivio condiviso 299–306 bloccava le modifiche quando il contenuto locale era illeggibile, ma il recupero richiedeva ancora interventi manuali. Inoltre il pulsante di esportazione poteva produrre un archivio TEST vuoto dalla memoria inizializzata, senza includere i dati corrotti presenti nel browser. Ora l'esportazione normale è bloccata in questa situazione e indica il percorso di emergenza.

Il nuovo pannello **Backup e recupero guidato TEST** è disponibile nella pagina `/gestionale4/documenti303.html`, ora intestata 4.0.307, e nella pagina principale.

1. **Esporta copia di emergenza** conserva in un JSON tecnico l'esatta stringa presente nel browser, anche se non interpretabile. Non sostituisce silenziosamente dati illeggibili con un archivio vuoto.
2. Scegliere un backup JSON TEST completo o una copia tecnica contenente un archivio valido. L'anteprima verifica schema, gerarchia e allegati e mostra revisione, conteggi e dimensione degli allegati senza modificare i dati.
3. La casella di conferma abilita **Ripristina backup verificato**. Il ripristino sostituisce l'intero archivio, incluse fotografie e revisioni, e conserva prima una copia locale esatta dello stato precedente.
4. **Scarica copia precedente al ripristino** esporta la copia preventiva. Se contiene un archivio valido può essere selezionata nuovamente per tornare allo stato precedente; una copia illeggibile resta disponibile per analisi, ma non viene accettata come archivio valido.

La copia locale è una sola e viene sostituita al successivo ripristino: non è una cronologia completa. Esportare regolarmente copie esterne. Un archivio inizialmente assente viene rappresentato da `raw: null`, non da dati inventati; questa copia vuota non è ripristinabile come backup di dati.

## Protezioni del ripristino

- Il contenuto corrente viene confrontato con quello osservato all'inizio dell'anteprima. Una modifica successiva, anche da un'altra scheda, invalida il ripristino.
- La copia preventiva deve essere scritta e riletta prima di sostituire l'archivio. Una quota insufficiente annulla l'operazione senza toccare i dati principali.
- Scrittura e rilettura dei dati nuovi vengono verificate. Gli errori ordinari ripristinano esattamente entrambe le stringhe precedenti, inclusa un'eventuale copia preventiva più vecchia.
- Se viene osservato un archivio concorrente non posseduto dall'operazione, non viene sovrascritto per tentare un rollback. L'operazione segnala l'interruzione e conserva la copia di sicurezza disponibile.
- Il ripristino mantiene la revisione e lo storico del backup selezionato; non crea una falsa revisione di lavoro. Lo stato precedente resta nella copia tecnica.
- Le esportazioni complete dalla memoria bloccata indirizzano al recupero; non presentano uno snapshot vuoto come salvataggio dei dati illeggibili.

La copia tecnica usa lo schema `ite-storage-copy-4.0.307` e preserva anche caratteri e sequenze non validi come JSON interno. La validazione richiede comunque un archivio operazioni TEST valido per procedere al ripristino. Il selettore accetta file inferiori a 12.000.000 byte; il contenuto interno resta soggetto al limite dell'archivio operazioni.

## Collegamento operativo

Selezionare un appuntamento nell'agenda imposta automaticamente intervento e fascicolo documentale, comprese le selezioni per caricare un nuovo allegato. Selezionare un rapporto chiuso imposta anche il rapporto del nuovo documento. Non è necessario ricopiare gli identificativi fra i pannelli. Una nuova selezione annulla il caricamento documentale non ancora salvato e il suo contesto precedente.

Dopo il recupero vengono aggiornati agenda, documenti e selezioni delle anagrafiche; i campi operativi precedenti vengono azzerati per evitare riferimenti appartenenti al vecchio archivio. Il workspace 298 mantiene il proprio archivio distinto e non viene migrato automaticamente.

## Verifica riproducibile

- `node --test gestionale4/tests/*.test.cjs`: 65 test in UTC ed Europe/Rome.
- 17 script storici `gestionale4/test-*.js` e 8 regressioni mirate.
- Cinque percorsi browser precedenti e `node gestionale4/tests/recovery307.browser.cjs`.
- Prove del motore: anteprima non mutante, caratteri esatti dell'archivio corrotto, vecchio archivio valido e inizialmente assente, backup non TEST/non valido, anteprima obsoleta, quota, scrittura/rilettura fallita, modifica concorrente durante la copia e altra scheda che ripristina lo stesso candidato prima della scrittura.
- Prove browser: copia di emergenza realmente scaricata, nessun falso backup vuoto, ripristino confermato con allegati e copia precedente, reload, associazione agenda/rapporto-documento senza ID manuali, backup rifiutato, scheda concorrente, quota della copia, rollback di rilettura, layout mobile 390 px e pagina principale senza errori JavaScript.

Playwright con Chrome su Windows per i test locali. La pipeline `ite-workspace298.yml` esegue sei percorsi browser nei due fusi orari. L'esito remoto deve essere distinto da quello locale. I formati di documenti, scheda e pacchetto ZIP delle revisioni precedenti restano compatibili.

## Limiti e preservazione

localStorage non offre una transazione multiutente atomica: i confronti e i rollback non sostituiscono un database. Errori persistenti del browser o modifiche concorrenti durante il recupero possono richiedere riapertura e verifica della copia di emergenza. La quota può impedire il ripristino perché occorre spazio anche per la copia preventiva; in quel caso i dati principali vengono conservati e l'operazione viene rifiutata.

Copie e backup non cifrati; il contenuto illeggibile non viene ricostruito automaticamente. Un backup valido non dimostra l'autenticità del contenuto. Solo dati fittizi nei test; nessun PDF reale o nuovo binario nel repository. Nessuna modifica ai motori POS, CAD, GAS o ai moduli originali 2.7.5 e nessuna scrittura a main/3.0.74. Nessuna demo dichiarata verificata né collaudo hardware iPad/Safari. La validazione copre i percorsi descritti, non tutto lo storico del repository.
