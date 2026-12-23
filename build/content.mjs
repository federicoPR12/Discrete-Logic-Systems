// Page content in English and Spanish, side by side. Facts (prices, billing
// periods, inclusions) live in FACTS so both languages always match.
// L(en, es) returns the text for the page being built.

import { start, step } from '../assets/js/demo-flow.js';

export const FACTS = {
  email: 'federico@discretelogicsystems.com',
  legalName: 'Discrete Logic Systems LLC',
  address: 'Pembroke Pines, Florida',
  packageName: { en: 'Law Firm Intake Automation Package', es: 'Paquete de automatización de admisión para bufetes' },
  architectureFee: 800,
  monthlyRetainer: 175,
  callMinutes: 15,
  includes: [
    ["Custom missed-call response logic built to your firm's workflow", 'Lógica de respuesta a llamadas perdidas hecha a la medida del flujo de trabajo de su bufete'],
    ['Professional SMS from your existing office number', 'SMS profesionales desde el número de teléfono actual de su oficina'],
    ['New inquiry versus existing client triage', 'Clasificación entre consultas nuevas y clientes actuales'],
    ['Routing to your intake form or scheduling calendar', 'Envío a su formulario de admisión o a su calendario de citas'],
    ['Ongoing server management and API maintenance', 'Administración continua del servidor y mantenimiento de las API'],
    ['System optimization as your call volume grows', 'Optimización del sistema a medida que aumenta su volumen de llamadas'],
  ],
};

export const COMPANY_TYPES = [
  ['law_firm', 'Law firm', 'Bufete de abogados'],
  ['professional_services', 'Other professional services firm', 'Otra firma de servicios profesionales'],
  ['business', 'Other business', 'Otro tipo de empresa'],
  ['individual', 'Individual / Not representing a company', 'Particular / No represento a una empresa'],
  ['other', 'Other', 'Otro'],
];

const money = (n, lang) => (lang === 'es' ? `US$${n}` : `$${n}`);

function includesList(L, lang) {
  return `<ul class="includes">${FACTS.includes.map(([en, es]) => `<li>${lang === 'es' ? es : en}</li>`).join('')}</ul>`;
}

// The example shows the real texts: both the site and the demo use the
// service's own conversation file, assets/js/demo-flow.js.
function transcript(L, lang) {
  const firm = { smsName: 'Rivera & Lopez Law', spanish: true, defaultLang: lang, intakeUrl: 'rivlaw.example/start', intakeUrlEs: 'rivlaw.example/inicio' };
  const first = start(firm);
  const second = step(firm, first.state, '1');
  const html = (t) => t.replace(/&/g, '&amp;');
  return `<figure class="transcript" aria-label="${L('Example: a missed call answered by text', 'Ejemplo: una llamada perdida que recibe respuesta por mensaje de texto')}">
  <div class="screen">
  <figcaption>${L('An example. The law firm is made up.', 'Un ejemplo. El bufete es ficticio.')}</figcaption>
  <div class="event"><span>${L('Missed call', 'Llamada perdida')}</span><strong>7:42 PM</strong></div>
  <p class="msg out">${html(first.text)}</p>
  <p class="msg in">1</p>
  <p class="msg out">${html(second.reply)}</p>
  <p class="route">${L('Staff get an email: new client inquiry.', 'El personal recibe un correo: consulta de cliente nuevo.')}</p>
  </div>
</figure>`;
}

// Decorative row of law books at the foot of a colored heading.
export const shelf = (color, lang) => `<img class="shelf" src="${lang === 'es' ? '../' : ''}assets/img/shelf-${color}.svg" alt="" width="260" height="140">`;

function steps(L) {
  return `<ol class="steps">
  <li><h3>${L('A call goes unanswered', 'Una llamada queda sin atender')}</h3><p>${L("The system watches your firm's inbound line. When a call isn't answered or goes to voicemail, it starts right away.", 'El sistema supervisa la línea de entrada de su bufete. Cuando una llamada no se contesta o pasa al buzón de voz, se activa de inmediato.')}</p></li>
  <li><h3>${L('The caller gets a text', 'La persona recibe un mensaje de texto')}</h3><p>${L("A professional text goes out from your office number, written in your firm's language and tone.", 'Se envía un mensaje profesional desde el número de su oficina, con el idioma y el tono de su bufete.')}</p></li>
  <li><h3>${L('The inquiry is sorted and routed', 'La consulta se clasifica y se dirige')}</h3><p>${L('New inquiries go to your intake form or calendar. Existing clients go to your case-update process or staff.', 'Las consultas nuevas van a su formulario de admisión o a su calendario. Los clientes actuales pasan a su proceso de seguimiento de casos o a su personal.')}</p></li>
</ol>`;
}

function firstCall(L) {
  return `<ol class="steps across">
  <li><h3>${L('Pick a time', 'Elija un horario')}</h3><p>${L(`Choose a ${FACTS.callMinutes}-minute slot in your own time zone and leave a phone number. You can book from anywhere.`, `Elija un espacio de ${FACTS.callMinutes} minutos en su propia zona horaria y deje un número de teléfono. Puede agendar desde cualquier lugar.`)}</p></li>
  <li><h3>${L('We call you', 'Le llamamos')}</h3><p>${L("At that time, we call the number you gave. You'll talk through how your calls are handled today and where new inquiries should go.", 'A esa hora, le llamaremos al número que indicó. Hablarán de cómo se atienden hoy sus llamadas y a dónde deberían llegar las consultas nuevas.')}</p></li>
  <li><h3>${L('You decide', 'Usted decide')}</h3><p>${L('If it fits, the price and scope go into a written service agreement before any work starts.', 'Si le conviene, el precio y el alcance se fijan en un contrato de servicio por escrito antes de empezar cualquier trabajo.')}</p></li>
</ol>`;
}

// Published figures about missed calls. Each one is quoted from its source;
// check the source before changing a number.
const SOURCES = {
  clio: 'https://www.clio.com/blog/highlights-from-2024-legal-trends-report/',
  callrail: 'https://www.callrail.com/blog/missed-calls-cost-businesses-more-than-ever',
};

function missedCallStats(L) {
  const clio = `<cite><a href="${SOURCES.clio}" rel="noopener">${L('Clio, Legal Trends Report 2024', 'Clio, Legal Trends Report 2024')}</a>. ${L('Secret-shopper calls to 500 law firms, June–July 2024.', 'Llamadas de cliente incógnito a 500 bufetes, junio y julio de 2024.')}</cite>`;
  return `<ul class="stats">
  <li class="f-oxblood"><strong class="stat">40%</strong><p>${L('of law firms answered the phone when a potential client called. In 2019 it was 56%.', 'de los bufetes contestaron el teléfono cuando llamó un posible cliente. En 2019 fue el 56 %.')}</p>${clio}</li>
  <li class="f-sky"><strong class="stat">48%</strong><p>${L('of law firms could not be reached by phone at all, even counting the ones that called back.', 'de los bufetes no pudieron ser contactados por teléfono, incluso contando los que devolvieron la llamada.')}</p>${clio}</li>
  <li class="f-blush"><strong class="stat">78%</strong><p>${L('of consumers say they have given up on a business after a call went unanswered. 21% immediately call another business.', 'de los consumidores dicen que han dejado de lado un negocio después de una llamada sin respuesta. El 21 % llama de inmediato a otro negocio.')}</p><cite><a href="${SOURCES.callrail}" rel="noopener">CallRail</a>. ${L('Survey of 1,000 US consumers, published 2025.', 'Encuesta a 1000 consumidores de EE. UU., publicada en 2025.')}</cite></li>
</ul>
<p class="muted small">${L('Clio sells law practice software and CallRail sells call tracking software. Figures are quoted as published.', 'Clio vende software para la gestión de bufetes y CallRail vende software de seguimiento de llamadas. Las cifras se citan tal como se publicaron.')}</p>`;
}

// Missed-revenue estimator. The defaults are examples, not data; site.js recalculates
// as the visitor types, and the numbers below are what shows without JavaScript.
const ESTIMATE_DEFAULTS = { calls: 30, missed: 50, hire: 15, fee: 2500 };

function estimator(L, lang) {
  const d = ESTIMATE_DEFAULTS;
  const locale = lang === 'es' ? 'es-US' : 'en-US';
  const missed = d.calls * d.missed / 100;
  const lost = missed * d.hire / 100;
  const fmt = (n, digits = 0) => n.toLocaleString(locale, { maximumFractionDigits: digits });
  const usd = (n) => (lang === 'es' ? 'US$' : '$') + fmt(Math.round(n));
  const field = (id, label, hint, value, max) => `<div class="field">
      <label for="est-${id}">${label}</label><span class="hint" id="est-${id}-hint">${hint}</span>
      <input type="number" id="est-${id}" name="${id}" value="${value}" min="0" max="${max}" step="1" inputmode="numeric" aria-describedby="est-${id}-hint">
    </div>`;
  return `<form class="estimator" id="estimator" data-retainer="${FACTS.monthlyRetainer}" data-locale="${locale}" data-currency="${lang === 'es' ? 'US$' : '$'}" novalidate>
    ${field('calls', L('New-client calls a month', 'Llamadas de clientes nuevos al mes'), L('Calls from people who are not yet clients.', 'Llamadas de personas que aún no son clientes.'), d.calls, 10000)}
    ${field('missed', L('Share of those calls not answered (%)', 'Porcentaje de esas llamadas sin contestar (%)'), L('In Clio’s 2024 study, 60% of law firms did not answer.', 'En el estudio de Clio de 2024, el 60 % de los bufetes no contestó.'), d.missed, 100)}
    ${field('hire', L('Missed callers who would have hired you (%)', 'Personas que habrían contratado su bufete (%)'), L('Your own estimate.', 'Su propia estimación.'), d.hire, 100)}
    ${field('fee', L('Average fee per new client (US$)', 'Honorarios promedio por cliente nuevo (US$)'), L('What a typical new matter brings in.', 'Lo que deja un caso nuevo típico.'), d.fee, 10000000)}
  </form>
  <div class="estimate-result" aria-live="polite">
    <p>${L('Missed new-client calls a month', 'Llamadas de clientes nuevos perdidas al mes')}: <strong data-out="missed">${fmt(missed, 1)}</strong></p>
    <p>${L('Clients lost a month', 'Clientes perdidos al mes')}: <strong data-out="lost">${fmt(lost, 1)}</strong></p>
    <p class="big"><span data-out="month">${usd(lost * d.fee)}</span> <small>${L('in fees a month', 'en honorarios al mes')}</small></p>
    <p><span data-out="year">${usd(lost * d.fee * 12)}</span> ${L('a year', 'al año')}</p>
    <p>${L(`The ${money(FACTS.monthlyRetainer, 'en')} monthly retainer is <strong data-out="share">${fmt(FACTS.monthlyRetainer / (lost * d.fee) * 100, 1)}%</strong> of what these missed calls cost.`, `La cuota mensual de ${money(FACTS.monthlyRetainer, 'es')} equivale al <strong data-out="share">${fmt(FACTS.monthlyRetainer / (lost * d.fee) * 100, 1)} %</strong> de lo que cuestan estas llamadas perdidas.`)}</p>
    <p class="muted">${L(`At this fee, it pays for itself if it wins back one client every <strong data-out="breakeven">${fmt(Math.floor(d.fee / FACTS.monthlyRetainer))}</strong> months.`, `Con estos honorarios, se paga sola si recupera un cliente cada <strong data-out="breakeven">${fmt(Math.floor(d.fee / FACTS.monthlyRetainer))}</strong> meses.`)}</p>
    <p class="muted small">${L('An estimate from your own numbers, not a promise. A text reply wins back some missed callers, not all of them.', 'Es una estimación con sus propios números, no una promesa. Un mensaje de texto recupera a algunas de las personas que llamaron, no a todas.')}</p>
  </div>`;
}

function ledger(L, lang, { headingLevel = 'h2' } = {}) {
  const H = headingLevel;
  return `<div class="ledger">
  <${H} class="ledger-title">${FACTS.packageName[lang]}</${H}>
  <p class="muted">${L("Custom-built to your firm's workflow. Not a template. Not a plugin.", 'Hecho a la medida del flujo de trabajo de su bufete. No es una plantilla ni un complemento.')}</p>
  <div class="prices">
  <div class="ledger-row f-oxblood" id="architecture-fee">
    <div><h3>${L('Architecture Fee', 'Tarifa de arquitectura')}</h3><span class="tag once">${L('One-time charge', 'Pago único')}</span></div>
    <div class="amount">${money(FACTS.architectureFee, lang)}<small>${L('one-time', 'una sola vez')}</small></div>
    <p>${L('Custom routing logic built and deployed for your firm.', 'Lógica de enrutamiento personalizada, creada y puesta en marcha para su bufete.')}</p>
  </div>
  <div class="ledger-row f-sky" id="monthly-retainer">
    <div><h3>${L('Monthly Retainer', 'Cuota mensual de mantenimiento')}</h3><span class="tag recurring">${L('Recurring, every month', 'Recurrente, cada mes')}</span></div>
    <div class="amount">${money(FACTS.monthlyRetainer, lang)}<small>${L('per month', 'al mes')}</small></div>
    <p>${L('Server uptime, API connections, and ongoing optimization.', 'Disponibilidad del servidor, conexiones de API y optimización continua.')}</p>
  </div>
  </div>
  <p class="ledger-note">${L('Prices in US dollars. No long-term commitment, no per-seat licensing, no hidden charges. Every engagement is covered by a written service agreement, which controls if anything differs from this page.', 'Precios en dólares estadounidenses. Sin compromiso a largo plazo, sin licencias por usuario y sin cargos ocultos. Cada contratación se rige por un contrato de servicio por escrito, que prevalece si algo difiere de esta página.')}</p>
</div>`;
}

export const pages = {
  index: {
    title: ['Missed-call intake automation for law firms', 'Automatización de admisión de llamadas perdidas para bufetes'],
    description: ["When a call to your law firm goes unanswered, the caller gets a text from your office number and is routed to your intake form or calendar. $800 one-time, $175 per month.", 'Cuando nadie contesta una llamada a su bufete, la persona recibe un mensaje de texto desde el número de su oficina y se dirige a su formulario de admisión o a su calendario. US$800 una sola vez y US$175 al mes.'],
    body: (L, lang) => `
<section class="hero home f-green">
  <div class="home-grid">
    <div class="home-copy">
      <h1>${L("Missed calls shouldn't cost your firm new clients.", 'Una llamada perdida no debería costarle clientes nuevos a su bufete.')}</h1>
      <p class="lead">${L('When a call to your law firm goes unanswered, the caller gets a text from your office number right away and is sent to your intake form or calendar.', 'Cuando nadie contesta una llamada a su bufete, la persona recibe de inmediato un mensaje de texto desde el número de su oficina y se le dirige a su formulario de admisión o a su calendario.')}</p>
      <div class="actions">
        <a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a>
        <a class="text-link" href="demo.html">${L('Try the demo', 'Pruebe la demostración')}</a>
      </div>
      <p class="price-line muted">${L(`<strong>${money(FACTS.architectureFee, 'en')}</strong> one-time to build, then <strong>${money(FACTS.monthlyRetainer, 'en')}</strong> per month to run.`, `<strong>${money(FACTS.architectureFee, 'es')}</strong> una sola vez por la creación y luego <strong>${money(FACTS.monthlyRetainer, 'es')}</strong> al mes por el funcionamiento.`)}</p>
    </div>
    <img class="office" src="${lang === 'es' ? '../' : ''}assets/img/office.svg" width="640" height="640" alt="${L('Illustration: an empty law office at dusk. A desk phone is ringing beside a lamp and a row of law books.', 'Ilustración: un bufete vacío al atardecer. El teléfono del escritorio suena junto a una lámpara y una fila de libros de derecho.')}">
  </div>
</section>

<section class="f-white">
  <div class="wrap">
    <div class="section-intro">
      <h2>${L('What a missed call costs', 'Lo que cuesta una llamada perdida')}</h2>
      <p class="lead">${L('Most law firms miss more new-client calls than they think, and most of those callers do not wait.', 'La mayoría de los bufetes pierden más llamadas de clientes nuevos de lo que creen, y la mayoría de esas personas no espera.')}</p>
    </div>
    ${missedCallStats(L)}
    <p class="mt-2"><a href="pricing.html#estimate">${L('Estimate what missed calls cost your firm', 'Calcule lo que le cuestan a su bufete las llamadas perdidas')}</a></p>
  </div>
</section>

<section class="f-sky">
  <div class="wrap how">
    ${transcript(L, lang)}
    <div>
      <div class="section-intro">
        <h2>${L('What the service does', 'Qué hace el servicio')}</h2>
        <p class="lead">${L('Many callers who reach voicemail hang up and call the next firm. This system answers them by text while they are still looking.', 'Muchas de las personas que llegan al buzón de voz cuelgan y llaman a otro bufete. Este sistema les responde por mensaje de texto mientras todavía están buscando.')}</p>
      </div>
      ${steps(L)}
      <div class="actions"><a class="btn btn-primary" href="demo.html">${L('Try it with your firm\'s name', 'Pruébelo con el nombre de su bufete')}</a><a class="text-link" href="services.html">${L('Read the full service description', 'Leer la descripción completa del servicio')}</a></div>
    </div>
  </div>
</section>

<section class="f-white">
  <div class="wrap two-col">
    <div>
      <h2>${L('What you get', 'Qué recibe')}</h2>
      <p>${L('Everything below is part of one package, built for your firm and maintained for you.', 'Todo lo siguiente forma parte de un solo paquete, creado para su bufete y mantenido por nosotros.')}</p>
      <p><a href="pricing.html">${L('See the exact prices', 'Ver los precios exactos')}</a></p>
    </div>
    ${includesList(L, lang)}
  </div>
</section>

<section class="f-blush">
  <div class="wrap">
    <div class="section-intro">
      <h2>${L('What happens on the first call', 'Qué pasa en la primera llamada')}</h2>
      <p class="lead">${L(`A ${FACTS.callMinutes}-minute phone call with Federico, the person who builds and maintains the system.`, `Una llamada de ${FACTS.callMinutes} minutos con Federico, la persona que crea y mantiene el sistema.`)}</p>
    </div>
    ${firstCall(L)}
  </div>
</section>

<section id="about" class="f-white">
  <div class="wrap two-col">
    <div>
      <h2>${L("Who you'll be working with", 'Con quién va a trabajar')}</h2>
    </div>
    <div>
      <p>${L(`${FACTS.legalName} is a Florida technology company based in Pembroke Pines. We build and maintain missed-call systems for law firms, in English and Spanish.`, `${FACTS.legalName} es una empresa de tecnología de Florida con sede en Pembroke Pines. Creamos y mantenemos sistemas para llamadas perdidas de bufetes de abogados, en inglés y español.`)}</p>
      <p>${L('Federico Pardinas, the owner, builds each system and answers your questions himself. He studies computer science and artificial intelligence at Purdue University.', 'Federico Pardinas, el dueño, crea cada sistema y responde personalmente a sus preguntas. Estudia informática e inteligencia artificial en Purdue University.')}</p>
      <p>${L('Before any work starts, you get the price and scope in writing. There is no long-term commitment.', 'Antes de empezar cualquier trabajo, recibe el precio y el alcance por escrito. No hay compromiso a largo plazo.')}</p>
      <p class="muted small">${L('You can verify the company on Florida\'s <a href="https://search.sunbiz.org/Inquiry/CorporationSearch/ByDocumentNumber">Sunbiz.org</a>, document number L26000294200.', 'Puede verificar la empresa en <a href="https://search.sunbiz.org/Inquiry/CorporationSearch/ByDocumentNumber">Sunbiz.org</a>, el registro de empresas de Florida, con el número de documento L26000294200.')}</p>
    </div>
  </div>
</section>

<section class="pair">
  <div class="f-green" id="custom">
    <h2>${L('Need something else built?', '¿Necesita otro tipo de software?')}</h2>
    <p>${L('We also build custom software. Tell us how your office works and what you want to change, and we will design around that. You get the scope and price in writing before any work starts.', 'También creamos software a la medida. Cuéntenos cómo trabaja su oficina y qué quiere cambiar, y lo diseñaremos a partir de eso. Recibe el alcance y el precio por escrito antes de empezar cualquier trabajo.')}</p>
    <p><a class="go" href="book.html">${L('Book a call to talk about it', 'Agende una llamada para conversarlo')}</a></p>
  </div>
  <div class="f-sky">
    <h2>${L('Built for law firms. Open to everyone.', 'Pensado para bufetes. Abierto a todos.')}</h2>
    <p>${L('The package is designed for law firms, with a focus on South Florida. If you run another kind of business, or you are asking for yourself, you are welcome to book a call and ask whether it fits.', 'El paquete está diseñado para bufetes de abogados, con enfoque en el sur de Florida. Si tiene otro tipo de negocio o pregunta a título personal, puede agendar una llamada y preguntar si le conviene.')}</p>
    <p class="muted small">${L('Discrete Logic Systems is a technology company, not a law firm, and does not give legal advice.', 'Discrete Logic Systems es una empresa de tecnología, no un bufete de abogados, y no ofrece asesoría legal.')}</p>
  </div>
</section>

<section class="band f-oxblood has-shelf">
  <div class="wrap">
    <h2>${L('Talk it through in 15 minutes', 'Háblelo en 15 minutos')}</h2>
    <p class="muted">${L('Pick a time that suits you. We will call you.', 'Elija el horario que le convenga. Le llamaremos.')}</p>
    <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a></div>
    ${shelf('oxblood', lang)}
  </div>
</section>`,
  },

  services: {
    title: ['Services', 'Servicios'],
    description: ['What the law firm intake automation package includes, who it is for, and what it costs.', 'Qué incluye el paquete de automatización de admisión para bufetes, para quién es y cuánto cuesta.'],
    body: (L, lang) => `
<section class="hero has-shelf f-sky">
  <div class="wrap">
    <h1>${L('Services', 'Servicios')}</h1>
    <p class="lead">${L('One package, in two parts: we build your missed-call system once, then keep it running every month.', 'Un paquete con dos partes: creamos una vez su sistema para llamadas perdidas y luego lo mantenemos en funcionamiento cada mes.')}</p>
    ${shelf('sky', lang)}
  </div>
</section>
<section class="f-white after-hero">
  <div class="wrap">
    <article class="service" id="build">
      <h2>${L('Missed-call intake system: the build', 'Sistema de admisión para llamadas perdidas: la creación')}</h2>
      <dl>
        <div><dt>${L('Who it is for', 'Para quién es')}</dt><dd>${L('Law firms, with a focus on South Florida, that lose new-client calls to voicemail, after hours or when staff are busy.', 'Bufetes de abogados, con enfoque en el sur de Florida, que pierden llamadas de clientes nuevos por el buzón de voz, fuera del horario o cuando el personal está ocupado.')}</dd></div>
        <div><dt>${L('The problem it solves', 'El problema que resuelve')}</dt><dd>${L('Callers who reach voicemail rarely leave a message and usually try another firm. Without automation, every missed call is handled the same way, whether it is a new case or an existing client.', 'Las personas que llegan al buzón de voz rara vez dejan mensaje y suelen probar con otro bufete. Sin automatización, todas las llamadas perdidas se tratan igual, sea un caso nuevo o un cliente actual.')}</dd></div>
        <div><dt>${L('What you receive', 'Qué recibe')}</dt><dd>${L("Custom routing logic, built and deployed for your firm: an instant professional text from your existing office number, sorting of new inquiries from existing clients, and routing to your intake form or scheduling calendar.", 'Lógica de enrutamiento personalizada, creada y puesta en marcha para su bufete: un mensaje de texto profesional inmediato desde el número actual de su oficina, la separación entre consultas nuevas y clientes actuales, y el envío a su formulario de admisión o a su calendario de citas.')}</dd></div>
        <div><dt>${L('Price', 'Precio')}</dt><dd><a href="pricing.html#architecture-fee">${L(`Architecture Fee: ${money(FACTS.architectureFee, 'en')} one-time`, `Tarifa de arquitectura: ${money(FACTS.architectureFee, 'es')} una sola vez`)}</a></dd></div>
      </dl>
      <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a></div>
    </article>
    <article class="service" id="run">
      <h2>${L('Missed-call intake system: running and support', 'Sistema de admisión para llamadas perdidas: funcionamiento y soporte')}</h2>
      <dl>
        <div><dt>${L('Who it is for', 'Para quién es')}</dt><dd>${L('Every firm using the system. It is the ongoing part of the same package.', 'Todo bufete que use el sistema. Es la parte continua del mismo paquete.')}</dd></div>
        <div><dt>${L('The problem it solves', 'El problema que resuelve')}</dt><dd>${L("Automation only helps if it keeps working. Phone carriers, APIs and your call volume change over time, and the system has to keep up without your staff maintaining it.", 'La automatización solo sirve si sigue funcionando. Los operadores telefónicos, las API y su volumen de llamadas cambian con el tiempo, y el sistema debe adaptarse sin que su personal tenga que mantenerlo.')}</dd></div>
        <div><dt>${L('What you receive', 'Qué recibe')}</dt><dd>${L('Server uptime, ongoing server management and API maintenance, and system optimization as your call volume grows.', 'Disponibilidad del servidor, administración continua del servidor y mantenimiento de las API, y optimización del sistema a medida que crece su volumen de llamadas.')}</dd></div>
        <div><dt>${L('Price', 'Precio')}</dt><dd><a href="pricing.html#monthly-retainer">${L(`Monthly Retainer: ${money(FACTS.monthlyRetainer, 'en')} per month`, `Cuota mensual de mantenimiento: ${money(FACTS.monthlyRetainer, 'es')} al mes`)}</a></dd></div>
      </dl>
      <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a></div>
    </article>
    <article class="service" id="first-call">
      <h2>${L('Not sure it fits?', '¿No sabe si le conviene?')}</h2>
      <p>${L(`Book a ${FACTS.callMinutes}-minute call. Law firms, other businesses and individuals are all welcome to ask.`, `Agende una llamada de ${FACTS.callMinutes} minutos. Bufetes, otras empresas y particulares pueden preguntar con toda confianza.`)}</p>
      <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a><a class="text-link" href="faq.html">${L('Read the FAQs', 'Leer las preguntas frecuentes')}</a></div>
    </article>
  </div>
</section>`,
  },

  pricing: {
    title: ['Pricing', 'Precios'],
    description: ['Law Firm Intake Automation Package: $800 one-time Architecture Fee plus $175 per month Monthly Retainer.', 'Paquete de automatización de admisión para bufetes: tarifa de arquitectura de US$800 una sola vez más una cuota mensual de US$175.'],
    body: (L, lang) => `
<section class="hero has-shelf f-green">
  <div class="wrap">
    <h1>${L('Pricing', 'Precios')}</h1>
    <p class="lead">${L('A one-time build fee, then a monthly retainer. That is the whole price.', 'Una tarifa única por la creación y luego una cuota mensual. Ese es el precio completo.')}</p>
    ${shelf('green', lang)}
  </div>
</section>
<section class="f-white after-hero">
  <div class="wrap">
    ${ledger(L, lang)}
    <h2 class="mt-3">${L('Included in the package', 'Incluido en el paquete')}</h2>
    ${includesList(L, lang)}
    <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a><a class="text-link" href="faq.html#included">${L('What the price covers', 'Qué cubre el precio')}</a></div>
  </div>
</section>
<section id="estimate" class="f-blush">
  <div class="wrap">
    <div class="section-intro">
      <h2>${L('What missed calls may be costing you', 'Lo que podrían estar costándole las llamadas perdidas')}</h2>
      <p class="lead">${L('Enter your own numbers. The ones shown are examples only.', 'Escriba sus propios números. Los que aparecen son solo ejemplos.')}</p>
    </div>
    <div class="estimate-layout">
      ${estimator(L, lang)}
    </div>
  </div>
</section>
<section class="f-white">
  <div class="wrap">
    <h2>${L('How often firms miss these calls', 'Con qué frecuencia los bufetes pierden estas llamadas')}</h2>
    ${missedCallStats(L)}
  </div>
</section>`,
  },

  faq: {
    title: ['Frequently asked questions', 'Preguntas frecuentes'],
    description: ['Answers about choosing the service, what the price includes, working remotely and preparing for the first call.', 'Respuestas sobre cómo elegir el servicio, qué incluye el precio, el trabajo a distancia y cómo prepararse para la primera llamada.'],
    body: (L, lang) => {
      const q = (id, qEn, qEs, aEn, aEs) => `<details id="${id}"><summary>${L(qEn, qEs)}</summary><div>${L(aEn, aEs)}</div></details>`;
      return `
<section class="hero has-shelf f-blush">
  <div class="wrap">
    <h1>${L('Frequently asked questions', 'Preguntas frecuentes')}</h1>
    <p class="lead">${L(`Can't find your answer? <a href="book.html">Book a call</a> or email <a href="mailto:${FACTS.email}">${FACTS.email}</a>.`, `¿No encuentra su respuesta? <a href="book.html">Agende una llamada</a> o escriba a <a href="mailto:${FACTS.email}">${FACTS.email}</a>.`)}</p>
    ${shelf('blush', lang)}
  </div>
</section>
<section class="f-white after-hero">
  <div class="wrap faq">
    ${q('choose', 'Which service do I need?', '¿Qué servicio necesito?',
      `<p>There is one package. It has two parts that go together: the one-time build (Architecture Fee, ${money(FACTS.architectureFee, 'en')}) and the monthly retainer that keeps it running (${money(FACTS.monthlyRetainer, 'en')} per month). The first call is where you find out whether it fits your firm.</p>`,
      `<p>Hay un solo paquete, con dos partes que van juntas: la creación única (tarifa de arquitectura, ${money(FACTS.architectureFee, 'es')}) y la cuota mensual que lo mantiene en funcionamiento (${money(FACTS.monthlyRetainer, 'es')} al mes). En la primera llamada sabrá si le conviene a su bufete.</p>`)}
    ${q('included', 'What does the price include?', '¿Qué incluye el precio?',
      `<p>The ${money(FACTS.architectureFee, 'en')} Architecture Fee covers building and deploying custom routing logic for your firm. The ${money(FACTS.monthlyRetainer, 'en')} Monthly Retainer covers server uptime, API connections and ongoing optimization.</p>${includesList(L, 'en')}<p>There is no per-seat licensing and no hidden charges.</p>`,
      `<p>La tarifa de arquitectura de ${money(FACTS.architectureFee, 'es')} cubre la creación y puesta en marcha de la lógica de enrutamiento personalizada para su bufete. La cuota mensual de ${money(FACTS.monthlyRetainer, 'es')} cubre la disponibilidad del servidor, las conexiones de API y la optimización continua.</p>${includesList(L, 'es')}<p>No hay licencias por usuario ni cargos ocultos.</p>`)}
    ${q('contract', 'Is there a long-term contract?', '¿Hay un contrato a largo plazo?',
      '<p>No. There is no long-term commitment. Every engagement is covered by a written service agreement, which sets out the price, the scope and how either side can end it.</p>',
      '<p>No. No hay compromiso a largo plazo. Cada contratación se rige por un contrato de servicio por escrito, que establece el precio, el alcance y cómo cualquiera de las partes puede terminarlo.</p>')}
    ${q('timeline', 'How long does setup take?', '¿Cuánto tarda la instalación?',
      '<p>Plan on two to four weeks. Most of that time is waiting for phone carriers to approve business texting from your office number, and we do not control how long they take. The schedule also depends on your phone system. Your service agreement gives the expected dates.</p>',
      '<p>Calcule entre dos y cuatro semanas. La mayor parte de ese tiempo es la espera hasta que los operadores telefónicos aprueben el envío de mensajes comerciales desde el número de su oficina, y no controlamos cuánto tardan. El calendario también depende de su sistema telefónico. Su contrato de servicio indica las fechas previstas.</p>')}
    ${q('support', 'What support do I get after launch?', '¿Qué soporte recibo después del lanzamiento?',
      '<p>The Monthly Retainer covers server uptime, ongoing server management and API maintenance, and optimization as your call volume grows. Any specific response times are set in your service agreement.</p>',
      '<p>La cuota mensual cubre la disponibilidad del servidor, la administración continua del servidor y el mantenimiento de las API, y la optimización a medida que crece su volumen de llamadas. Los tiempos de respuesta específicos se establecen en su contrato de servicio.</p>')}
    ${q('remote', 'Do you work remotely? I am not in Florida.', '¿Trabajan a distancia? No estoy en Florida.',
      '<p>You can book the first call from anywhere: choose a time in your own time zone, and we call the number you give, including international numbers. The service is focused on South Florida law firms, so tell us where you are on the call and we will tell you plainly whether we can help.</p>',
      '<p>Puede agendar la primera llamada desde cualquier lugar: elija un horario en su propia zona horaria y le llamaremos al número que indique, incluso si es internacional. El servicio está enfocado en bufetes del sur de Florida; díganos en la llamada dónde está y le diremos con franqueza si podemos ayudarle.</p>')}
    ${q('prepare', 'What should I prepare for the first call?', '¿Qué debo preparar para la primera llamada?',
      '<ul><li>How calls reach your firm today, and what happens when nobody answers.</li><li>Which phone provider or system your office number uses, if you know.</li><li>Where new inquiries should end up: an intake form, a calendar or a person.</li><li>Roughly how many calls you miss in a typical week, if you know.</li></ul><p>None of this is required. A rough idea is enough.</p>',
      '<ul><li>Cómo llegan hoy las llamadas a su bufete y qué pasa cuando nadie contesta.</li><li>Qué proveedor o sistema telefónico usa el número de su oficina, si lo sabe.</li><li>A dónde deben llegar las consultas nuevas: un formulario de admisión, un calendario o una persona.</li><li>Cuántas llamadas pierde aproximadamente en una semana normal, si lo sabe.</li></ul><p>Nada de esto es obligatorio. Basta con una idea general.</p>')}
    ${q('reschedule', 'How do I reschedule or cancel my call?', '¿Cómo cambio o cancelo mi llamada?',
      `<p>After you book, the confirmation page gives you a private link to reschedule or cancel. Save it. You can also email <a href="mailto:${FACTS.email}">${FACTS.email}</a>.</p>`,
      `<p>Al agendar, la página de confirmación le da un enlace privado para cambiar o cancelar la cita. Guárdelo. También puede escribir a <a href="mailto:${FACTS.email}">${FACTS.email}</a>.</p>`)}
    ${q('number', 'What happens to the phone number I give?', '¿Qué pasa con el número de teléfono que doy?',
      '<p>We use it only to call you about the appointment you booked. It is not added to any marketing list and is not sold. See the <a href="privacy.html#booking">privacy notice</a>.</p>',
      '<p>Lo usamos solo para llamarle por la cita que agendó. No se agrega a ninguna lista de marketing ni se vende. Consulte el <a href="privacy.html#booking">aviso de privacidad</a>.</p>')}
    ${q('individual', 'I am not a law firm. Can I still ask?', 'No soy un bufete. ¿Puedo preguntar de todos modos?',
      '<p>Yes. Choose "Individual / Not representing a company" or "Other" when you book.</p>',
      '<p>Sí. Al agendar, elija «Particular / No represento a una empresa» u «Otro».</p>')}
    ${q('legal', 'Do you give legal advice?', '¿Ofrecen asesoría legal?',
      '<p>No. Discrete Logic Systems is a technology company, not a law firm. Each client firm is responsible for its own compliance with attorney advertising and communication rules.</p>',
      '<p>No. Discrete Logic Systems es una empresa de tecnología, no un bufete de abogados. Cada bufete cliente es responsable de cumplir sus propias normas sobre publicidad y comunicaciones de abogados.</p>')}
  </div>
</section>`;
    },
  },
};
