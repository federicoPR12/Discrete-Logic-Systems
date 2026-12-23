// Interactive demo of the missed-call service. The conversation comes from
// assets/js/demo-flow.js; this file holds only the page around it.
export const DEMO_STRINGS = {
  en: {
    lang: 'en', sampleFirm: 'Rivera & Lopez Law', fallback: 'Your firm', call: 'Call the firm', ready: 'Tap to call as a client would.',
    calling: 'Calling…', noAnswer: 'No answer', voice: '“Thank you for calling {firm}. We can\'t take your call right now. We are sending you a text message so we can help you.”',
    missedAt: 'You called and nobody could answer', on: 'Texts are on again.', help: '{firm}: for help, call the office. Reply STOP to opt out.',
    one: 'New client', two: 'Existing client', three: 'Español', oneEs: 'Cliente nuevo', twoEs: 'Ya soy cliente', threeEs: 'English',
    empty: 'Your staff\'s inbox is empty. Place the call to see what arrives.', tags: { missed: 'Missed call', new: 'New client', existing: 'Existing client', message: 'Message' },
  },
  es: {
    lang: 'es', sampleFirm: 'Rivera & Lopez Law', fallback: 'Su bufete', call: 'Llamar al bufete', ready: 'Toque para llamar como lo haría un cliente.',
    calling: 'Llamando…', noAnswer: 'Sin respuesta', voice: '«Gracias por llamar a {firm}. No podemos contestar en este momento. Le estamos enviando un mensaje de texto para ayudarle.»',
    missedAt: 'Usted llamó y nadie pudo contestar', on: 'Los mensajes están activos de nuevo.', help: '{firm}: si necesita ayuda, llame a la oficina. Responda STOP para no recibir más mensajes.',
    one: 'New client', two: 'Existing client', three: 'Español', oneEs: 'Cliente nuevo', twoEs: 'Ya soy cliente', threeEs: 'English',
    empty: 'La bandeja de su personal está vacía. Haga la llamada para ver qué llega.', tags: { missed: 'Llamada perdida', new: 'Cliente nuevo', existing: 'Cliente actual', message: 'Mensaje' },
  },
};

export const demoBody = (L) => `
<section class="hero demo-hero f-oxblood">
  <div class="wrap">
    <div>
      <h1>${L('See what a missed caller gets', 'Vea qué recibe quien no logra comunicarse')}</h1>
      <p class="lead">${L("Enter your firm's name, then play the caller. No real calls, texts or emails are sent, and what you type stays in your browser.", 'Escriba el nombre de su bufete y haga el papel de quien llama. No se envían llamadas, mensajes ni correos reales, y lo que escriba se queda en su navegador.')}</p>
    </div>
    <div class="firm-field"><label for="firm">${L("Your firm's name", 'Nombre de su bufete')}</label><input type="text" id="firm" maxlength="48" autocomplete="off" spellcheck="false"></div>
  </div>
</section>
<section class="demo f-sky" id="demo">
  <div class="wrap demo-grid">
    <div>
      <h2 class="demo-h">${L("The caller's phone", 'El teléfono de quien llama')}</h2>
      <div class="handset"><div class="glass">
        <div class="status" aria-hidden="true"><span>7:42</span><span class="cell"><i></i><i></i><i></i><i></i></span></div>
        <div class="dial" id="dial">
          <div class="mono" id="mono" aria-hidden="true"></div>
          <p class="dial-name" id="dial-name"></p>
          <p class="dial-state" id="dial-state" role="status"></p>
          <p class="voice" id="voice"></p>
          <button type="button" class="callbtn" id="call"></button>
        </div>
        <div class="texts" id="texts" hidden>
          <div class="texts-top"><span class="mono small-mono" id="mono2" aria-hidden="true"></span><span id="texts-name"></span></div>
          <div class="log" id="log" role="log" tabindex="0" aria-label="${L('Text messages', 'Mensajes de texto')}"></div>
          <div class="picks" id="picks"></div>
          <form class="compose" id="compose"><label class="sr-only" for="msg">${L('Reply as the caller', 'Responda como quien llama')}</label><input type="text" id="msg" maxlength="300" autocomplete="off" placeholder="${L('Reply as the caller', 'Responda como quien llama')}"><button type="submit">${L('Send', 'Enviar')}</button></form>
        </div>
      </div></div>
    </div>
    <div>
      <div class="inbox-top"><h2 class="demo-h">${L("Your staff's inbox", 'El correo de su personal')}</h2><button type="button" class="again" id="again" hidden>${L('Start over', 'Empezar de nuevo')}</button></div>
      <div class="inbox" id="inbox" aria-live="polite"></div>
    </div>
  </div>
</section>`;

export const demoPage = {
  title: ['Try the missed-call demo', 'Pruebe la demostración de llamadas perdidas'],
  description: ["Enter your law firm's name, play the caller, and see the texts they get and the emails your staff receive.", 'Escriba el nombre de su bufete, haga el papel de quien llama y vea los mensajes que recibe y los correos que llegan a su personal.'],
  body: (L, lang) => `${demoBody(L)}
<section class="f-white">
  <div class="wrap two-col">
    <h2>${L('What changes for your firm', 'Qué cambia para su bufete')}</h2>
    <div>
      <p>${L('The wording, the languages, the intake link and who gets the emails are all set with you. Callers can reply STOP at any time, and a caller whose number is hidden or cannot get texts is flagged so your staff can follow up.', 'El texto, los idiomas, el enlace de admisión y quién recibe los correos se definen con usted. La persona puede responder STOP en cualquier momento, y si su número está oculto o no recibe mensajes, se avisa a su personal para que dé seguimiento.')}</p>
      <div class="actions"><a class="btn btn-primary" href="book.html">${L('Book a call', 'Agendar una llamada')}</a><a class="text-link" href="pricing.html">${L('View pricing', 'Ver precios')}</a></div>
    </div>
  </div>
</section>`,
};
