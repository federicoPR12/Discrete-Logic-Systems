import { FACTS, COMPANY_TYPES } from './content.mjs';

// Strings used by assets/js/book.js, in both languages.
export const BOOK_STRINGS = {
  en: {
    loading: 'Loading available times…',
    noTimes: 'No times are open on this day. Pick another day.',
    noSlots: `No times are open right now. Email ${FACTS.email} and Federico will find a time with you.`,
    pickDayFirst: 'Pick a day to see times.',
    tzShown: 'Times are shown in',
    submitBook: 'Book a call',
    submitRequest: 'Request a call',
    submitPreview: 'Book a call (preview)',
    sending: 'Sending…',
    previewNotice: '<p><strong>Preview mode.</strong> Booking is not connected yet, so nothing you enter here is sent. The times shown are examples.</p>',
    requestNotice: '<p><strong>Your time will be a request.</strong> The live calendar is unavailable right now. Federico will receive your request and confirm the time with you.</p>',
    unavailableNotice: `<p><strong>Online booking is unavailable right now.</strong> Please email <a href="mailto:${FACTS.email}">${FACTS.email}</a> with a time that suits you, or try again later.</p>`,
    errorSummary: 'Fix the following to continue:',
    errors: {
      slot: 'Choose a day and time for the call.',
      name_required: 'Enter your name.',
      name_too_long: 'Your name must be 100 characters or fewer.',
      name_invalid: 'Enter your name using letters. Accents, hyphens and apostrophes are fine.',
      phone_required: 'Enter the phone number Federico should call.',
      phone_country_code: 'Choose your country code, then enter the rest of the number.',
      phone_invalid: 'This phone number is not valid for the country code you chose. Check the country code and the digits.',
      companyType_required: 'Choose the option that best describes you.',
      slot_unavailable: 'That time was just taken. Choose another time.',
      rate_limited: 'Too many attempts from this connection. Wait an hour, or email ' + FACTS.email + '.',
      delivery_failed: `Your request could not be delivered. Nothing was booked. Email ${FACTS.email} instead.`,
      calendar_unavailable: `The calendar is unavailable right now. Nothing was changed. Try again later or email ${FACTS.email}.`,
      not_configured: 'Booking is in preview mode. Nothing was sent.',
      network: `The booking service could not be reached. Nothing was booked. Check your connection and try again, or email ${FACTS.email}.`,
      generic: `Something went wrong and nothing was booked. Try again, or email ${FACTS.email}.`,
      not_found: 'This link is no longer valid. The call may already have been cancelled.',
      past: 'This call has already happened, so it can no longer be changed.',
    },
    confirmedTitle: 'Your call is booked',
    pendingTitle: 'Your request was sent',
    previewTitle: 'Preview: nothing was sent',
    confirmedLead: 'Federico will call the number you gave at this time.',
    pendingLead: 'This time is not confirmed yet. Federico will contact you on the number you gave to confirm it, or to suggest another time.',
    previewLead: 'This is what a visitor will see after booking, once booking is connected.',
    dtDate: 'Date', dtTime: 'Time', dtZone: 'Time zone', dtLength: 'Length',
    minutes: 'minutes',
    manageHelp: 'To reschedule or cancel, use this private link. Save or bookmark it now, because it is the only copy:',
    manageEmail: `You can also email ${FACTS.email}.`,
    copyLink: 'Copy link', copied: 'Link copied',
    manageTitle: 'Your booked call',
    manageReschedule: 'Choose a new time',
    manageCancel: 'Cancel this call',
    manageConfirmCancel: 'Yes, cancel the call',
    manageKeep: 'Keep the call',
    cancelQuestion: 'Cancel this call? This cannot be undone.',
    cancelled: 'Your call is cancelled. Federico has been told.',
    rescheduled: 'Your call has been moved. Federico has been told.',
    saveNewTime: 'Move my call to this time',
    pendingStatus: 'Pending confirmation',
    bookAnother: 'Book a new call',
  },
  es: {
    loading: 'Cargando horarios disponibles…',
    noTimes: 'No hay horarios disponibles este día. Elija otro día.',
    noSlots: `No hay horarios disponibles en este momento. Escriba a ${FACTS.email} y Federico buscará un horario con usted.`,
    pickDayFirst: 'Elija un día para ver los horarios.',
    tzShown: 'Los horarios se muestran en',
    submitBook: 'Agendar una llamada',
    submitRequest: 'Solicitar una llamada',
    submitPreview: 'Agendar una llamada (vista previa)',
    sending: 'Enviando…',
    previewNotice: '<p><strong>Vista previa.</strong> La reserva aún no está conectada, así que nada de lo que escriba aquí se envía. Los horarios que ve son de ejemplo.</p>',
    requestNotice: '<p><strong>Su horario quedará como solicitud.</strong> El calendario en línea no está disponible en este momento. Federico recibirá su solicitud y le confirmará el horario.</p>',
    unavailableNotice: `<p><strong>La reserva en línea no está disponible en este momento.</strong> Escriba a <a href="mailto:${FACTS.email}">${FACTS.email}</a> con un horario que le convenga o vuelva a intentarlo más tarde.</p>`,
    errorSummary: 'Corrija lo siguiente para continuar:',
    errors: {
      slot: 'Elija un día y una hora para la llamada.',
      name_required: 'Escriba su nombre.',
      name_too_long: 'Su nombre debe tener 100 caracteres o menos.',
      name_invalid: 'Escriba su nombre con letras. Puede usar acentos, guiones y apóstrofos.',
      phone_required: 'Escriba el número de teléfono al que Federico debe llamar.',
      phone_country_code: 'Elija su código de país y luego escriba el resto del número.',
      phone_invalid: 'Este número de teléfono no es válido para el código de país elegido. Revise el código de país y los dígitos.',
      companyType_required: 'Elija la opción que mejor le describa.',
      slot_unavailable: 'Alguien acaba de reservar ese horario. Elija otro.',
      rate_limited: 'Demasiados intentos desde esta conexión. Espere una hora o escriba a ' + FACTS.email + '.',
      delivery_failed: `No se pudo entregar su solicitud. No se reservó nada. Escriba a ${FACTS.email}.`,
      calendar_unavailable: `El calendario no está disponible en este momento. No se cambió nada. Inténtelo más tarde o escriba a ${FACTS.email}.`,
      not_configured: 'La reserva está en vista previa. No se envió nada.',
      network: `No se pudo conectar con el servicio de reservas. No se reservó nada. Revise su conexión e inténtelo de nuevo, o escriba a ${FACTS.email}.`,
      generic: `Algo salió mal y no se reservó nada. Inténtelo de nuevo o escriba a ${FACTS.email}.`,
      not_found: 'Este enlace ya no es válido. Es posible que la llamada ya se haya cancelado.',
      past: 'Esta llamada ya ocurrió, así que no se puede cambiar.',
    },
    confirmedTitle: 'Su llamada quedó agendada',
    pendingTitle: 'Su solicitud fue enviada',
    previewTitle: 'Vista previa: no se envió nada',
    confirmedLead: 'Federico llamará a esa hora al número que indicó.',
    pendingLead: 'Este horario aún no está confirmado. Federico le contactará al número que indicó para confirmarlo o proponerle otro horario.',
    previewLead: 'Esto es lo que verá cada visitante después de agendar, cuando la reserva esté conectada.',
    dtDate: 'Fecha', dtTime: 'Hora', dtZone: 'Zona horaria', dtLength: 'Duración',
    minutes: 'minutos',
    manageHelp: 'Para cambiar o cancelar la cita, use este enlace privado. Guárdelo o márquelo ahora, porque es la única copia:',
    manageEmail: `También puede escribir a ${FACTS.email}.`,
    copyLink: 'Copiar enlace', copied: 'Enlace copiado',
    manageTitle: 'Su llamada agendada',
    manageReschedule: 'Elegir otro horario',
    manageCancel: 'Cancelar esta llamada',
    manageConfirmCancel: 'Sí, cancelar la llamada',
    manageKeep: 'Mantener la llamada',
    cancelQuestion: '¿Cancelar esta llamada? No se puede deshacer.',
    cancelled: 'Su llamada quedó cancelada. Ya se le avisó a Federico.',
    rescheduled: 'Su llamada se cambió de horario. Ya se le avisó a Federico.',
    saveNewTime: 'Cambiar mi llamada a este horario',
    pendingStatus: 'Pendiente de confirmación',
    bookAnother: 'Agendar una llamada nueva',
  },
};

export const bookPage = {
  title: ['Book a call', 'Agendar una llamada'],
  description: [`Book a ${FACTS.callMinutes}-minute call with Federico at Discrete Logic Systems. Pick a time in your own time zone.`, `Agende una llamada de ${FACTS.callMinutes} minutos con Federico de Discrete Logic Systems. Elija un horario en su propia zona horaria.`],
  body: (L, lang) => `
<section class="hero hero-tight">
  <div class="wrap">
    <h1 id="book-heading">${L('Book a call', 'Agendar una llamada')}</h1>
    <p class="lead">${L(`A ${FACTS.callMinutes}-minute phone call with Federico. Choose a time, leave three details, and he will call you.`, `Una llamada de ${FACTS.callMinutes} minutos con Federico. Elija un horario, deje tres datos y él le llamará.`)}</p>
  </div>
</section>
<section class="follow">
  <div class="wrap book-layout">
    <div>
      <noscript><div class="notice warn"><p>${L(`Booking needs JavaScript. Email <a href="mailto:${FACTS.email}">${FACTS.email}</a> with a time that suits you instead.`, `La reserva necesita JavaScript. Escriba a <a href="mailto:${FACTS.email}">${FACTS.email}</a> con un horario que le convenga.`)}</p></div></noscript>
      <div id="mode-notice" class="notice" role="status" hidden></div>

      <div class="panel" id="booking-panel">
        <form id="booking-form" novalidate>
          <div id="error-summary" class="error-summary" role="alert" tabindex="-1" hidden>
            <h2>${L('Fix the following to continue:', 'Corrija lo siguiente para continuar:')}</h2>
            <ul></ul>
          </div>

          <fieldset id="time-fieldset">
            <legend>${L('Choose a time', 'Elija un horario')}</legend>
            <div class="tz-line">
              <span id="tz-shown"></span>
              <label for="tz" class="small" class="tz-label">${L('Change time zone', 'Cambiar zona horaria')}</label>
              <select id="tz" name="tz" autocomplete="off"></select>
            </div>
            <fieldset>
              <legend>${L('Day', 'Día')}</legend>
              <div class="chips days" id="days" aria-describedby="slot-error"></div>
            </fieldset>
            <fieldset>
              <legend>${L('Time', 'Hora')}</legend>
              <div class="chips times" id="times" aria-live="polite"></div>
            </fieldset>
            <p class="error" id="slot-error"></p>
          </fieldset>

          <fieldset id="details-fieldset">
            <legend>${L('Your details', 'Sus datos')}</legend>
            <div class="field">
              <label for="name">${L('Full name', 'Nombre completo')}</label>
              <input type="text" id="name" name="name" autocomplete="name" maxlength="100" aria-describedby="name-error" required>
              <p class="error" id="name-error"></p>
            </div>
            <fieldset class="field" aria-describedby="phone-hint phone-error">
              <legend>${L('Phone number Federico should call', 'Número de teléfono al que Federico debe llamar')}</legend>
              <span class="hint" id="phone-hint">${L('Choose your country code, then the rest of the number. International numbers are welcome.', 'Elija su código de país y luego el resto del número. Se aceptan números internacionales.')}</span>
              <div class="phone-row">
                <div><label for="cc">${L('Country code', 'Código de país')}</label><select id="cc" name="cc" autocomplete="tel-country-code"></select></div>
                <div><label for="phone">${L('Number', 'Número')}</label><input type="tel" id="phone" name="phone" autocomplete="tel-national" inputmode="tel" maxlength="24" required></div>
              </div>
              <p class="error" id="phone-error"></p>
            </fieldset>
            <div class="field">
              <label for="companyType">${L('Which best describes you?', '¿Qué opción le describe mejor?')}</label>
              <select id="companyType" name="companyType" aria-describedby="companyType-error" required>
                <option value="">${L('Choose one', 'Elija una opción')}</option>
                ${COMPANY_TYPES.map(([v, en, es]) => `<option value="${v}">${lang === 'es' ? es : en}</option>`).join('')}
              </select>
              <p class="error" id="companyType-error"></p>
            </div>
            <div class="hp" aria-hidden="true"><label for="website">Website</label><input type="text" id="website" name="website" tabindex="-1" autocomplete="off"></div>
          </fieldset>

          <p class="privacy-note">${L('Federico will call this number about this appointment only. It will not be added to any marketing list. <a href="privacy.html#booking">Privacy notice</a>', 'Federico llamará a este número solo por esta cita. No se agregará a ninguna lista de marketing. <a href="privacy.html#booking">Aviso de privacidad</a>')}</p>
          <p class="error" id="form-error" role="alert"></p>
          <button type="submit" class="btn btn-primary" id="submit-btn">${L('Book a call', 'Agendar una llamada')}</button>
        </form>
      </div>

      <div class="panel confirm" id="confirm-panel" tabindex="-1" hidden>
        <h2 id="confirm-title"></h2>
        <p id="confirm-lead"></p>
        <dl id="confirm-details"></dl>
        <div id="confirm-manage"></div>
      </div>

      <div class="panel confirm" id="manage-panel" tabindex="-1" hidden>
        <h2>${L('Your booked call', 'Su llamada agendada')}</h2>
        <p class="error" id="manage-error" role="alert"></p>
        <dl id="manage-details"></dl>
        <div id="manage-actions" class="actions mt-0"></div>
        <p id="manage-status" role="status"></p>
      </div>
    </div>

    <aside class="side">
      <h2>${L('What to expect', 'Qué esperar')}</h2>
      <ol>
        <li>${L('You pick a time in your own time zone.', 'Usted elige un horario en su propia zona horaria.')}</li>
        <li>${L('Federico calls the number you give at that time.', 'Federico llama a esa hora al número que usted indique.')}</li>
        <li>${L(`In ${FACTS.callMinutes} minutes you'll know whether the service fits and what it costs.`, `En ${FACTS.callMinutes} minutos sabrá si el servicio le conviene y cuánto cuesta.`)}</li>
      </ol>
      <p class="small muted">${L(`Prefer email? Write to <a href="mailto:${FACTS.email}">${FACTS.email}</a>.`, `¿Prefiere el correo? Escriba a <a href="mailto:${FACTS.email}">${FACTS.email}</a>.`)}</p>
      <p class="small muted"><a href="pricing.html">${L('View pricing', 'Ver precios')}</a></p>
    </aside>
  </div>
</section>`,
};
