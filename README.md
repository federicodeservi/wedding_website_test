# Sito del matrimonio di Monica e Federico

Sito statico (HTML, CSS, JS puro, senza build) per il matrimonio del 28 maggio 2027. Contenuti solo in italiano.

File principali:

- `index.html` (home) e `conferma.html` (pagina di conferma della presenza), le pagine del sito
- `css/styles.css`, gli stili
- `js/main.js`, gli script (incluso il form RSVP)
- `rsvp/apps-script.gs`, lo script Google Apps Script per il backend dell'RSVP

## Come vederlo in locale

Basta aprire `index.html` direttamente nel browser.

In alternativa, dalla cartella del progetto:

```
python3 -m http.server 8000
```

e poi visitare `http://localhost:8000` nel browser.

## Come pubblicarlo online

### GitHub Pages

1. Creare un repository su GitHub e fare il push dei file del progetto.
2. Nel repository, andare su Settings, poi Pages.
3. In "Branch" selezionare `main` e cartella `/root`, quindi salvare.
4. Dopo qualche minuto il sito sara' disponibile all'URL indicato da GitHub.

### Netlify (alternativa)

1. Aprire Netlify e trascinare la cartella del progetto nell'area di deploy (drag and drop).
2. Netlify pubblica il sito e fornisce un URL, senza bisogno di repository o comandi.

## RSVP

Il modulo e' attivo: in `js/main.js` la costante `RSVP_ENDPOINT` contiene gia' l'URL dell'app web di Google Apps Script. Per metterlo in pausa basta `RSVP_ENABLED = false`: al posto del modulo compare la frase "sara' disponibile a breve".

Il modulo chiede: nome, se si partecipa ("Si', ci saremo" o "No, purtroppo non potremo esserci"), e solo per chi viene adulti, bambini, nomi degli adulti, nomi ed eta' dei bambini (compare se i bambini sono piu' di zero) e intolleranze. Il messaggio e' per tutti.

Le risposte finiscono nella scheda "Conferme" del Google Sheet (creata da sola alla prima risposta), con le colonne: Timestamp, Nome, Presenza, Adulti, Bambini, Accompagnatori, Bambini: nomi ed eta', Intolleranze, Messaggio. Per ogni risposta arriva un'email ("Ci sara'" o "Non ci sara'" nell'oggetto).

Impostazioni:

- `RSVP_DEADLINE` in `js/main.js`: solo testo, sostituisce "febbraio 2027" nella frase "fateci sapere se ci sarete entro ...". Vuota per scelta.
- `RSVP_CLOSES_AT` in `js/main.js`: chiusura automatica del modulo. Si risponde fino a tutto il 1 marzo 2027 (ora italiana), poi la pagina mostra il messaggio di chiusura. La chiusura e' solo nel sito: lo script Apps Script continua ad accettare invii diretti.
- `IBAN` e `IBAN_INTESTATARIO` in `js/main.js`: finche' uno dei due e' vuoto il riquadro IBAN e il pulsante Copia IBAN restano nascosti.
- `NOTIFY_EMAIL` in `rsvp/apps-script.gs`: l'indirizzo che riceve le notifiche. Se vuota, le email arrivano all'account Google con cui e' stato distribuito lo script.

### Aggiornare lo script (mantenendo lo stesso URL)

Ogni modifica a `rsvp/apps-script.gs` va copiata nel progetto Apps Script e ridistribuita, altrimenti l'app web continua a usare la versione precedente:

1. Aprire il Google Sheet, poi Estensioni, poi Apps Script.
2. Sostituire tutto il codice con il contenuto di `rsvp/apps-script.gs` e salvare.
3. Distribuisci, poi Gestisci distribuzioni. Sulla distribuzione esistente cliccare la matita, in "Versione" scegliere "Nuova versione" e confermare.

Cosi' l'URL resta lo stesso e non serve toccare `js/main.js`. Se invece si crea una "Nuova distribuzione", Google genera un URL diverso, che va poi incollato in `RSVP_ENDPOINT`.

### Prima installazione (da zero)

1. Creare un nuovo Google Sheet, vuoto.
2. Nel foglio, aprire Estensioni, poi Apps Script.
3. Cancellare il codice di esempio e incollare il contenuto di `rsvp/apps-script.gs`.
4. Salvare, poi Distribuisci, quindi Nuova distribuzione, di tipo "App web".
5. In "Esegui come" selezionare "Me". In "Chi ha accesso" selezionare "Chiunque".
6. Confermare e copiare l'URL dell'app web in `RSVP_ENDPOINT` in `js/main.js`.

Alla prima esecuzione Google chiede di autorizzare lo script ad accedere al foglio e a inviare email: va accettato con l'account proprietario del foglio.

### Test

Aprendo l'URL dell'app web nel browser deve comparire `{"ok":true,"service":"rsvp"}`.

## Foto

Le foto della galleria sono in `assets/img/` (file rinominati per soggetto: `mare.jpg`, `parigi.jpg`, ecc.) e sono collegate in `index.html` nella sezione `#galleria`. La galleria e' una sola riga a tutta larghezza che scorre in orizzontale da sola (3 foto intere su desktop, 1 su mobile); si ferma al passaggio del mouse o al tocco e si puo' trascinare o scorrere a mano. La logica e' in `js/main.js` (sezione "Galleria"), lo stile in `css/styles.css` (`.carousel`). Per aggiungere o togliere una foto basta aggiungere o rimuovere un `<figure class="carousel__item">`: il ciclo infinito si adatta da solo.

## Animazione iniziale

Aprendo la home compare la busta della partecipazione: nomi in corsivo, arco con le cornici, sigillo di ceralacca verde col monogramma "M F" con un'onda che invita a toccarlo. Al tocco (o con Invio):

1. il sigillo si preme, si spezza e le due meta' cadono, con qualche briciola di ceralacca (sui telefoni Android anche una piccola vibrazione);
2. le due ante si aprono sulla fodera verde, facendosi ombra mentre girano;
3. dalla tasca sale il biglietto con "M F" tra due cuori e la data, e dalla busta escono dei cuori;
4. si entra nel biglietto: lo zoom parte dal suo centro, la carta copre lo schermo e si dissolve sull'hero, che parte in quel momento.

Un secondo tocco durante l'apertura salta subito al sito, Esc salta tutto.

- Compare una volta per sessione (si rivede chiudendo la scheda e riaprendo il sito) e non compare se si arriva su un'ancora, ad esempio `index.html#programma` dalla pagina di conferma.
- Si puo' rivedere quando si vuole dal sigillo di ceralacca nel footer, in tutte e due le pagine: toccandolo si spezza e la busta ricompare (dalla pagina di conferma si torna alla home).
- Con "riduci movimento" attivo nel sistema, al tocco la busta svanisce e basta.
- Markup in cima a `index.html` (`#intro`), stile in `css/styles.css` (sezione "Intro"), logica in `js/main.js` (sezione "Intro"). Lo script inline nell'head decide se mostrarla. Il disegno della ceralacca sta in un `<svg class="svg-defs">` all'inizio del body di tutte e due le pagine, condiviso tra busta e footer.

## Animazioni

Tutte si spengono da sole con "riduci movimento" attivo nel sistema: in quel caso il sito e' fermo e completo.

- **Disegni che prendono vita**: le piantine del prato, il mazzetto e le margherite ondeggiano attorno al gambo, ognuna col suo ritmo; i due cuori sopra la coppia fluttuano; gli altri cuori battono; i rami lilla crescono dalla base quando la loro sezione entra nello schermo, poi ondeggiano. Stili in fondo a `css/styles.css` ("Disegni che prendono vita").
- **Petali**: scorrendo la home cade ogni tanto un petalo, lilla come il ramo o crema come le margherite (uno ogni 420 pixel scorsi, mai piu' di 6 insieme: `EVERY` e `MAX` in `js/main.js`, sezione "Petali").
- **Cuori**: toccando un cuore qualsiasi scoppia in tanti cuoricini e poi ricresce (`js/main.js`, sezione "Cuori").
- **Passaggio tra le pagine**: tra home e pagina di conferma il contenuto sfuma e la barra in alto resta ferma. Funziona nei browser che prevedono le transizioni tra pagine (Chrome, Edge, Safari recenti); negli altri si cambia pagina come prima.

## Conto alla rovescia

Sotto l'hero: giorni, ore e minuti alle 11:00 del 28 maggio (`WEDDING_DATE` in `js/main.js`). Il testo cambia avvicinandosi:

| Quando | Testo |
| --- | --- |
| piu' di 30 giorni | "159 giorni 10 ore 31 minuti al grande giorno" |
| da 30 a 7 giorni | "... al grande giorno, manca poco!" |
| ultima settimana | "... e ci siamo quasi!" |
| ultime 24 ore | "15 ore 0 minuti al nostro si'!" |
| il 28 maggio, dalle 11 | "Adesso l'aperitivo!" (la tappa in corso) |
| dopo la mezzanotte | "Grazie a tutti per aver festeggiato con noi" |

## Programma dal vivo

- La linea del programma si disegna scorrendo e ogni tappa ha un'icona a tratto (chiesa, calici, piatto, torta, note) che si disegna quando la linea la raggiunge; in fondo sboccia il mazzetto. Le icone sono SVG scritti direttamente in `index.html`, dentro `.timeline__icon`.
- Il 28 maggio la tappa in corso viene evidenziata da sola: etichetta "Adesso", cornice corallo attorno all'icona, tappe passate in grigio. La mattina, prima delle 11, la cerimonia ha l'etichetta "Tra poco".
- Gli orari per l'evidenziazione stanno in `index.html`: `data-start` su ogni `<li class="timeline__item">` e `data-end` sulla lista. **La festa non ha un orario di inizio nel programma: e' impostata alle 19:30, un'ora dopo la torta.** Se l'orario vero e' un altro basta cambiare quel `data-start`.

### Anteprima di un altro momento

Per vedere come sara' il sito in un altro giorno o a un'altra ora basta aggiungere `?ora=` all'indirizzo, in ora italiana:

- `index.html?ora=2027-05-28T13:30` il giorno del matrimonio, durante l'aperitivo
- `index.html?ora=2027-05-24` quattro giorni prima
- `index.html?ora=2027-05-29T09:00` il giorno dopo

Vale per conto alla rovescia e programma. La chiusura del modulo di conferma usa sempre l'ora vera.

## Disegni

I disegni sono quelli della partecipazione e stanno in `assets/img/disegni/`, in WebP con lo sfondo trasparente:

- `coppia-sola.webp` in cima all'hero, con sopra `coppia-cuore-sx.webp` e `coppia-cuore-dx.webp`: sono i due cuori ritagliati dal disegno e rimessi al loro posto, cosi' possono fluttuare. Ai piedi il prato e `fiori-mazzo.webp`
- `prato-1.webp` ... `prato-4.webp`: le quattro piantine del prato, una per file, cosi' ognuna ondeggia per conto suo. In pagina stanno dentro `<span class="prato">`, che le rimette nelle posizioni del disegno intero (hero, busta iniziale, footer)
- `libri.webp` accanto al titolo della storia
- `ramo-lilla.webp` sul bordo dello schermo all'inizio di programma e regali. Da 980px in su scende accanto alla colonna stretta, sotto sta a cavallo tra due sezioni, nello spazio vuoto, cosi' non copre mai il testo
- `cuore.webp` anche ai lati del conto alla rovescia, sopra i regali, accanto a "Ci sarete?" e al titolo della pagina di conferma, ai lati dei nomi nel footer
- `fiori-mazzo.webp` in fondo alla linea del programma, due `margherita.webp` sotto la cerimonia in "I luoghi"
- il prato, `cuore.webp` e `libri-occhiali.webp` in fondo al footer, in tutte e due le pagine
- `coppia.webp` e `fiori-prato.webp` sono i disegni interi di partenza: le pagine non li usano piu', restano come originali

Sono ritagliati dai fogli originali di Procreate. Il bianco attorno ai disegni e' trasparente, quello dentro (facce, mani, pagine, petali) e' rimasto bianco.

## Anteprima e icone

- `assets/img/anteprima.jpg` (1200x630) e' l'immagine che compare condividendo il link, ad esempio su WhatsApp. Quando il sito avra' il suo indirizzo definitivo conviene mettere l'URL completo in `og:image` (es. `https://.../assets/img/anteprima.jpg`): alcune app non leggono gli indirizzi relativi.
- `assets/img/favicon.png` e `assets/img/apple-touch-icon.png` sono l'icona della scheda e della schermata Home, ricavate dal cuore.

## Cose ancora da definire (TBD)

Niente: programma con tutti gli orari, IBAN e intestatari sono inseriti (niente lista nozze).

Contatti: per scelta il sito non mostra numeri, email o link. L'unico rimando e' il messaggio che compare a modulo chiuso, che invita a scrivere su WhatsApp o a chiamare.
