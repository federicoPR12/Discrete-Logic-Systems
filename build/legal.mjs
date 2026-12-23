import { FACTS } from './content.mjs';

const E = FACTS.email;
const mail = `<a href="mailto:${E}">${E}</a>`;
export const EFFECTIVE = { en: 'December 19, 2026', es: '19 de diciembre de 2026' };

const contact = (L) => `<p>${FACTS.legalName}<br>${FACTS.address}<br>${mail}</p>`;

export const privacy = {
  title: ['Privacy notice', 'Aviso de privacidad'],
  description: ['How Discrete Logic Systems collects, uses and protects information, including the details you give when you book a call.', 'Cómo Discrete Logic Systems recopila, usa y protege la información, incluidos los datos que usted da al agendar una llamada.'],
  body: (L) => `
<section class="f-white after-hero"><div class="wrap legal">
<h1>${L('Privacy notice', 'Aviso de privacidad')}</h1>
<p class="muted">${L('Effective date', 'Fecha de vigencia')}: ${L(EFFECTIVE.en, EFFECTIVE.es)}</p>
<p>${L(`This notice explains how ${FACTS.legalName} ("Discrete Logic Systems," "we," "us") collects, uses and protects information through this website and through the missed-call intake services we provide to law firms. Questions: ${mail}.`, `Este aviso explica cómo ${FACTS.legalName} («Discrete Logic Systems», «nosotros») recopila, usa y protege la información a través de este sitio web y de los servicios de admisión de llamadas perdidas que prestamos a bufetes de abogados. Preguntas: ${mail}.`)}</p>
<p><strong>${L('Text message privacy:', 'Privacidad de los mensajes de texto:')}</strong> ${L('No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent will not be shared with any third parties, except the aggregators and providers that deliver the text message service. We never sell or rent phone numbers.', 'No compartiremos información móvil con terceros ni con afiliados para fines de marketing o promoción. Los datos de consentimiento (opt-in) del originador de los mensajes de texto no se compartirán con terceros, salvo con los agregadores y proveedores que prestan el servicio de mensajería. Nunca vendemos ni alquilamos números de teléfono.')}</p>

<h2 id="booking">${L('1. When you book a call', '1. Cuando agenda una llamada')}</h2>
<h3>${L('What we collect', 'Qué recopilamos')}</h3>
<ul>
<li>${L('Your name, your phone number, and which option best describes you (for example, law firm or individual).', 'Su nombre, su número de teléfono y la opción que mejor le describe (por ejemplo, bufete o particular).')}</li>
<li>${L('The time you chose, the time zone you saw times in, and the language you used.', 'El horario que eligió, la zona horaria en la que vio los horarios y el idioma que usó.')}</li>
<li>${L('To stop abuse, a one-way scrambled (hashed) version of your internet address, kept for up to one hour and only to count booking attempts.', 'Para evitar abusos, una versión codificada de forma irreversible (hash) de su dirección de internet, que se guarda hasta una hora y solo para contar los intentos de reserva.')}</li>
</ul>
<p>${L('We do not ask for your email address, and we do not record calls.', 'No le pedimos su correo electrónico y no grabamos las llamadas.')}</p>
<h3>${L('Why', 'Para qué')}</h3>
<p>${L('Only to schedule the call you asked for, to call you at that time, and to contact you about that appointment (for example, if it needs to move). Your number is not added to any marketing list, is not used to send you marketing texts, and is not sold.', 'Solo para programar la llamada que pidió, llamarle a esa hora y contactarle sobre esa cita (por ejemplo, si hay que cambiarla). Su número no se agrega a ninguna lista de marketing, no se usa para enviarle mensajes publicitarios y no se vende.')}</p>
<h3>${L('Who receives it', 'Quién lo recibe')}</h3>
<table tabindex="0">
<thead><tr><th>${L('Provider', 'Proveedor')}</th><th>${L('What it does', 'Qué hace')}</th><th>${L('What it receives', 'Qué recibe')}</th></tr></thead>
<tbody>
<tr><td>Cloudflare</td><td>${L('Runs the booking service and stores the booking record', 'Opera el servicio de reservas y guarda el registro de la cita')}</td><td>${L('Everything listed above', 'Todo lo indicado arriba')}</td></tr>
<tr><td>Google (Google Calendar)</td><td>${L("Holds the appointment on Federico's calendar", 'Guarda la cita en el calendario de Federico')}</td><td>${L('Name, phone, option, time, time zone, language', 'Nombre, teléfono, opción, horario, zona horaria, idioma')}</td></tr>
<tr><td>Twilio</td><td>${L("Sends a text alert about the booking to Federico's phone", 'Envía un aviso por mensaje de texto sobre la cita al teléfono de Federico')}</td><td>${L('Name, phone, option, time, time zone, language', 'Nombre, teléfono, opción, horario, zona horaria, idioma')}</td></tr>
<tr><td>Resend</td><td>${L("Sends an email alert about the booking to Federico's inbox", 'Envía un aviso por correo electrónico sobre la cita a la bandeja de Federico')}</td><td>${L('Name, phone, option, time, time zone, language', 'Nombre, teléfono, opción, horario, zona horaria, idioma')}</td></tr>
</tbody></table>
<p>${L('These providers process the information for us and may use it only to provide their service. The information is processed in the United States.', 'Estos proveedores tratan la información por encargo nuestro y solo pueden usarla para prestar su servicio. La información se trata en los Estados Unidos.')}</p>
<h3>${L('How long we keep it', 'Cuánto tiempo la guardamos')}</h3>
<ul>
<li>${L('The booking record in the booking service is deleted automatically 90 days after the call.', 'El registro de la cita en el servicio de reservas se borra automáticamente 90 días después de la llamada.')}</li>
<li>${L("The calendar entry and the text and email alerts stay in Federico's calendar, phone and inbox for as long as they are needed for the business relationship and for tax and legal record-keeping.", 'La entrada del calendario y los avisos por mensaje de texto y correo electrónico permanecen en el calendario, el teléfono y la bandeja de Federico mientras sean necesarios para la relación comercial y para los registros fiscales y legales.')}</li>
<li>${L("While you fill in the form, your entries are kept in your own browser's session storage so they are not lost if you switch language. They are removed when you finish booking or close the tab.", 'Mientras llena el formulario, sus datos se guardan en el almacenamiento de sesión de su propio navegador para que no se pierdan si cambia de idioma. Se borran cuando termina la reserva o cierra la pestaña.')}</li>
</ul>
<h3>${L('Your reschedule link', 'Su enlace para cambiar la cita')}</h3>
<p>${L('After booking you get a private link to reschedule or cancel. Anyone who has the link can change the appointment, so keep it to yourself. It shows the time of the call, not your name or number.', 'Al agendar recibe un enlace privado para cambiar o cancelar la cita. Cualquier persona que tenga el enlace puede modificar la cita, así que no lo comparta. Muestra la hora de la llamada, pero no su nombre ni su número.')}</p>

<h2>${L('2. Other information we collect', '2. Otra información que recopilamos')}</h2>
<h3>${L('Website visitors', 'Visitantes del sitio web')}</h3>
<ul>
<li>${L('Information you send us, such as your name, email address, firm name and message when you email us.', 'La información que nos envía, como su nombre, correo electrónico, nombre del bufete y mensaje cuando nos escribe.')}</li>
<li>${L('Usage data, collected only if you accept analytics cookies: pages viewed, approximate location (city level), device and browser type, and how you arrived at the site. See section 6.', 'Datos de uso, solo si acepta las cookies de analítica: páginas vistas, ubicación aproximada (a nivel de ciudad), tipo de dispositivo y navegador, y cómo llegó al sitio. Vea la sección 6.')}</li>
<li>${L('Our website host (GitHub Pages) receives the technical information every browser sends, such as your internet address, to deliver the pages.', 'Nuestro proveedor de alojamiento (GitHub Pages) recibe la información técnica que envía todo navegador, como su dirección de internet, para mostrar las páginas.')}</li>
</ul>
<h3>${L('Callers to our client firms', 'Personas que llaman a nuestros bufetes clientes')}</h3>
<p>${L("When a caller reaches a client firm's voicemail, the system we operate for that firm may process the caller's phone number, the time of the call, the text messages exchanged, and any replies (for example, whether they are a new or existing client). We process this information on behalf of the law firm and only to provide the service the firm engaged us for. The law firm controls that information, and its own privacy policy also applies.", 'Cuando una persona llega al buzón de voz de un bufete cliente, el sistema que operamos para ese bufete puede tratar su número de teléfono, la hora de la llamada, los mensajes de texto intercambiados y sus respuestas (por ejemplo, si es cliente nuevo o actual). Tratamos esta información por encargo del bufete y solo para prestar el servicio que nos contrató. El bufete controla esa información y también se aplica su propia política de privacidad.')}</p>
<p>${L("We do not ask callers to send sensitive details about their legal matter by text, and we design message flows to direct callers to the firm's own intake form or staff.", 'No pedimos a las personas que envíen por mensaje de texto detalles sensibles de su asunto legal, y diseñamos los mensajes para dirigirlas al formulario de admisión o al personal del propio bufete.')}</p>

<h2>${L('3. How we use information', '3. Cómo usamos la información')}</h2>
<ul>
<li>${L('To respond to inquiries, schedule and hold calls, and provide, maintain and support our services.', 'Para responder consultas, programar y realizar llamadas, y prestar, mantener y dar soporte a nuestros servicios.')}</li>
<li>${L('To send the automated text messages a client firm has configured, and to honor opt-out (STOP) and help (HELP) requests.', 'Para enviar los mensajes de texto automáticos que un bufete cliente haya configurado y atender las solicitudes de baja (STOP) y de ayuda (HELP).')}</li>
<li>${L('To understand how the website is used and improve it, only with your consent to analytics cookies.', 'Para entender cómo se usa el sitio web y mejorarlo, solo si acepta las cookies de analítica.')}</li>
<li>${L('To keep our systems secure, prevent misuse, and comply with legal obligations.', 'Para mantener seguros nuestros sistemas, prevenir usos indebidos y cumplir obligaciones legales.')}</li>
</ul>
<p>${L('We do not use booking or caller information for marketing, and we do not sell personal information.', 'No usamos la información de reservas ni de personas que llaman para marketing, y no vendemos información personal.')}</p>

<h2>${L('4. How information is shared', '4. Cómo se comparte la información')}</h2>
<ul>
<li>${L('With the service providers named in section 1 and, for client services, telecommunications and text-message carriers and aggregators, cloud hosting and email providers. They may use the information only to provide services to us.', 'Con los proveedores indicados en la sección 1 y, para los servicios a clientes, con operadores y agregadores de telecomunicaciones y mensajes de texto, alojamiento en la nube y correo electrónico. Solo pueden usar la información para prestarnos servicios.')}</li>
<li>${L('With the client law firm on whose behalf a call or text was handled.', 'Con el bufete cliente por cuenta del cual se atendió una llamada o un mensaje.')}</li>
<li>${L('With Google, for website analytics, only if you accept analytics cookies.', 'Con Google, para la analítica del sitio, solo si acepta las cookies de analítica.')}</li>
<li>${L('When required by law, such as in response to a valid subpoena or court order, or to protect our rights or the safety of others.', 'Cuando la ley lo exija, por ejemplo ante una citación o una orden judicial válida, o para proteger nuestros derechos o la seguridad de otras personas.')}</li>
<li>${L('In a business transfer, such as a merger or sale of the company, subject to this notice.', 'En una transferencia de negocio, como una fusión o la venta de la empresa, sujeta a este aviso.')}</li>
</ul>
<p>${L('All of the categories above exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties for their own marketing.', 'Ninguna de las categorías anteriores incluye los datos de consentimiento (opt-in) del originador de los mensajes de texto; esa información no se compartirá con terceros para su propio marketing.')}</p>

<h2>${L('5. Text messaging for client firms', '5. Mensajes de texto para bufetes clientes')}</h2>
<ul>
<li>${L("Text messages are sent on behalf of a client law firm, from that firm's business number, after a caller contacts the firm.", 'Los mensajes de texto se envían por cuenta de un bufete cliente, desde el número comercial de ese bufete, después de que una persona lo llama.')}</li>
<li>${L('Message frequency varies. Message and data rates may apply.', 'La frecuencia de los mensajes varía. Pueden aplicarse cargos por mensajes y datos.')}</li>
<li>${L('Reply STOP at any time to stop receiving messages. Reply HELP for help. Opt-out requests are processed promptly.', 'Responda STOP en cualquier momento para dejar de recibir mensajes. Responda HELP para obtener ayuda. Las solicitudes de baja se atienden con prontitud.')}</li>
<li>${L('Mobile numbers and consent records are used only to deliver and manage these messages. Full messaging terms are in our <a href="terms.html#sms">SMS Terms</a>.', 'Los números móviles y los registros de consentimiento se usan solo para enviar y gestionar estos mensajes. Las condiciones completas están en nuestras <a href="terms.html#sms">Condiciones de SMS</a>.')}</li>
</ul>
<p>${L('Booking a call on this website does not sign you up for any text messages.', 'Agendar una llamada en este sitio web no le inscribe para recibir mensajes de texto.')}</p>

<h2 id="cookies">${L('6. Cookies, analytics and browser storage', '6. Cookies, analítica y almacenamiento del navegador')}</h2>
<p>${L('This website uses one optional category of cookies: analytics cookies set by Google Analytics. They are off by default and are only enabled if you click "Accept" in the cookie banner. If your browser sends a Global Privacy Control (GPC) signal, we treat it as a decline. Analytics never receives what you type into the booking form, and only the page address without anything after it is reported.', 'Este sitio usa una sola categoría opcional de cookies: las cookies de analítica de Google Analytics. Están desactivadas por defecto y solo se activan si hace clic en «Aceptar» en el aviso de cookies. Si su navegador envía la señal Global Privacy Control (GPC), la tratamos como un rechazo. La analítica nunca recibe lo que escribe en el formulario de reserva, y solo se informa la dirección de la página, sin nada adicional.')}</p>
<table tabindex="0">
<thead><tr><th>${L('Name', 'Nombre')}</th><th>${L('Provider', 'Proveedor')}</th><th>${L('Purpose', 'Finalidad')}</th><th>${L('Duration', 'Duración')}</th></tr></thead>
<tbody>
<tr><td>_ga</td><td>Google Analytics</td><td>${L('Distinguishes visitors to measure site usage', 'Distingue a los visitantes para medir el uso del sitio')}</td><td>${L('Up to 2 years', 'Hasta 2 años')}</td></tr>
<tr><td>_ga_&lt;ID&gt;</td><td>Google Analytics</td><td>${L('Keeps track of the current visit', 'Registra la visita actual')}</td><td>${L('Up to 2 years', 'Hasta 2 años')}</td></tr>
<tr><td>dls_cookie_consent</td><td>${L('This site (local storage)', 'Este sitio (almacenamiento local)')}</td><td>${L('Remembers your cookie choice', 'Recuerda su elección sobre cookies')}</td><td>${L('Until you clear it', 'Hasta que lo borre')}</td></tr>
<tr><td>dls_booking_draft</td><td>${L('This site (session storage)', 'Este sitio (almacenamiento de sesión)')}</td><td>${L('Keeps your booking form entries when you switch language', 'Conserva lo que escribió en el formulario si cambia de idioma')}</td><td>${L('Until you finish booking or close the tab', 'Hasta que termine la reserva o cierre la pestaña')}</td></tr>
</tbody></table>
<p>${L('You can change your choice at any time with "Cookie settings" at the bottom of every page. We do not use advertising or tracking cookies, and we do not show ads.', 'Puede cambiar su elección en cualquier momento con «Configuración de cookies», al pie de cada página. No usamos cookies de publicidad ni de seguimiento, y no mostramos anuncios.')}</p>

<h2>${L('7. How long we keep information', '7. Cuánto tiempo guardamos la información')}</h2>
<ul>
<li>${L('Booking information: as described in section 1.', 'Información de reservas: según se describe en la sección 1.')}</li>
<li>${L('Emails and business records: as long as needed for the relationship and for tax and legal record-keeping.', 'Correos y registros comerciales: mientras sean necesarios para la relación y para los registros fiscales y legales.')}</li>
<li>${L('Caller and message records handled for a client firm: for the duration of our service agreement with that firm, then deleted or returned as the agreement provides, unless the law requires longer retention.', 'Registros de llamadas y mensajes tratados para un bufete cliente: mientras dure nuestro contrato de servicio con ese bufete; después se borran o se devuelven según el contrato, salvo que la ley exija conservarlos más tiempo.')}</li>
<li>${L('Opt-out records: as long as needed to keep honoring the opt-out.', 'Registros de baja: mientras sea necesario para seguir respetando la baja.')}</li>
<li>${L('Analytics data: according to the retention setting in Google Analytics (we use the shortest standard period available).', 'Datos de analítica: según la configuración de conservación de Google Analytics (usamos el período estándar más corto disponible).')}</li>
</ul>

<h2>${L('8. How we protect information', '8. Cómo protegemos la información')}</h2>
<p>${L('We use reasonable administrative, technical and physical safeguards, including encrypted connections (HTTPS), checks on every booking on our server, limits on how often bookings can be submitted, access limited to people who need it, and multi-factor authentication on our accounts. No method of transmission or storage is completely secure. We will notify affected people of a security breach as required by Florida law (section 501.171, Florida Statutes) and other applicable law.', 'Aplicamos medidas administrativas, técnicas y físicas razonables, como conexiones cifradas (HTTPS), verificación de cada reserva en nuestro servidor, límites a la frecuencia de envío de reservas, acceso restringido a quienes lo necesitan y autenticación de múltiples factores en nuestras cuentas. Ningún método de transmisión o almacenamiento es completamente seguro. Notificaremos a las personas afectadas por una violación de seguridad según lo exija la ley de Florida (artículo 501.171 de los Estatutos de Florida) y demás leyes aplicables.')}</p>

<h2 id="rights">${L('9. Your choices and rights', '9. Sus opciones y derechos')}</h2>
<ul>
<li>${L('Your booking: use your private link to reschedule or cancel, or email us.', 'Su cita: use su enlace privado para cambiarla o cancelarla, o escríbanos.')}</li>
<li>${L('Text messages from client firms: reply STOP to opt out.', 'Mensajes de texto de bufetes clientes: responda STOP para darse de baja.')}</li>
<li>${L('Analytics cookies: decline or change your choice through Cookie settings.', 'Cookies de analítica: rechácelas o cambie su elección en Configuración de cookies.')}</li>
<li>${L(`Access, correction or deletion: email ${mail} to ask what information we hold about you, or to correct or delete it. If we hold the information on behalf of a law firm, we will forward your request to that firm and assist it. We will respond within 45 days.`, `Acceso, corrección o eliminación: escriba a ${mail} para saber qué información tenemos sobre usted o para corregirla o eliminarla. Si la tenemos por encargo de un bufete, le trasladaremos su solicitud y le ayudaremos a atenderla. Responderemos en un plazo de 45 días.`)}</li>
</ul>
<p>${L("Depending on where you live, you may have additional rights under your state's or country's privacy law. We will honor requests as required by applicable law.", 'Según dónde viva, puede tener derechos adicionales conforme a la ley de privacidad de su estado o país. Atenderemos las solicitudes según lo exija la ley aplicable.')}</p>

<h2>${L('10. Children', '10. Menores')}</h2>
<p>${L('This website and our services are intended for businesses and adults. We do not knowingly collect personal information from children under 13. If you believe a child has provided us information, contact us and we will delete it.', 'Este sitio y nuestros servicios están dirigidos a empresas y personas adultas. No recopilamos a sabiendas información personal de menores de 13 años. Si cree que un menor nos dio información, contáctenos y la eliminaremos.')}</p>

<h2>${L('11. Visitors outside the United States', '11. Visitantes fuera de los Estados Unidos')}</h2>
<p>${L('We are located in, and operate our services from, the United States. Information you provide, including when you book from another country, is processed in the United States.', 'Estamos ubicados en los Estados Unidos y prestamos nuestros servicios desde allí. La información que nos da, incluso si agenda desde otro país, se trata en los Estados Unidos.')}</p>

<h2>${L('12. Changes to this notice', '12. Cambios en este aviso')}</h2>
<p>${L('We may update this notice. The effective date at the top shows when it last changed. Material changes will be noted on this page.', 'Podemos actualizar este aviso. La fecha de vigencia, arriba, indica cuándo cambió por última vez. Los cambios importantes se indicarán en esta página.')}</p>

<h2>${L('13. Contact', '13. Contacto')}</h2>
${contact(L)}
</div></section>`,
};

export const terms = {
  title: ['Terms of use', 'Condiciones de uso'],
  description: ['Terms of use for discretelogicsystems.com, including SMS terms.', 'Condiciones de uso de discretelogicsystems.com, incluidas las condiciones de SMS.'],
  body: (L) => `
<section class="f-white after-hero"><div class="wrap legal">
<h1>${L('Terms of use', 'Condiciones de uso')}</h1>
<p class="muted">${L('Effective date', 'Fecha de vigencia')}: ${L(EFFECTIVE.en, EFFECTIVE.es)}</p>
<p>${L(`These Terms of Use govern your use of discretelogicsystems.com (the "Site"), operated by ${FACTS.legalName} ("Discrete Logic Systems," "we," "us"). By using the Site, you agree to these terms. If you do not agree, do not use the Site.`, `Estas Condiciones de uso rigen el uso de discretelogicsystems.com (el «Sitio»), operado por ${FACTS.legalName} («Discrete Logic Systems», «nosotros»). Al usar el Sitio, usted acepta estas condiciones. Si no las acepta, no use el Sitio.`)}</p>
<h2>${L('1. Not a law firm; no legal advice', '1. No somos un bufete; no damos asesoría legal')}</h2>
<p>${L('Discrete Logic Systems is a technology company. We are not a law firm, we do not practice law, and nothing on this Site or in our services is legal advice. Using the Site or contacting us does not create an attorney-client relationship with us or with any law firm. Our client law firms remain solely responsible for their communications with prospective and existing clients and for complying with the rules that govern lawyers, including attorney advertising and solicitation rules.', 'Discrete Logic Systems es una empresa de tecnología. No somos un bufete de abogados, no ejercemos la abogacía y nada en este Sitio ni en nuestros servicios constituye asesoría legal. Usar el Sitio o contactarnos no crea una relación abogado-cliente con nosotros ni con ningún bufete. Nuestros bufetes clientes son los únicos responsables de sus comunicaciones con clientes potenciales y actuales y de cumplir las normas que rigen a los abogados, incluidas las de publicidad y captación de clientes.')}</p>
<h2>${L('2. Information on the Site', '2. Información del Sitio')}</h2>
<p>${L('The Site describes our services in general terms. Examples, sample messages and descriptions are for illustration only. Prices shown are current list prices and may change; the price and scope of any engagement are set in a written service agreement, which controls over anything on the Site.', 'El Sitio describe nuestros servicios en términos generales. Los ejemplos, los mensajes de muestra y las descripciones son solo ilustrativos. Los precios indicados son precios de lista vigentes y pueden cambiar; el precio y el alcance de cada contratación se fijan en un contrato de servicio por escrito, que prevalece sobre cualquier contenido del Sitio.')}</p>
<h2>${L('3. Booking a call; services under a separate agreement', '3. Agendar una llamada; servicios bajo un contrato aparte')}</h2>
<p>${L('Booking a call on the Site schedules a conversation only. It does not create a contract for services. Our intake automation services are provided only under a signed service agreement with each client firm. These Terms of Use cover the Site only.', 'Agendar una llamada en el Sitio solo programa una conversación. No crea un contrato de servicios. Nuestros servicios de automatización de admisión se prestan únicamente mediante un contrato de servicio firmado con cada bufete cliente. Estas Condiciones de uso se aplican solo al Sitio.')}</p>
<h2>${L('4. Acceptable use', '4. Uso aceptable')}</h2>
<p>${L('You agree not to misuse the Site, including by attempting to gain unauthorized access, interfering with its operation, submitting false bookings, scraping it in a way that burdens it, or using it for any unlawful purpose.', 'Usted se compromete a no hacer un mal uso del Sitio, por ejemplo intentando acceder sin autorización, interfiriendo con su funcionamiento, enviando reservas falsas, extrayendo datos de forma que lo sobrecargue o usándolo con fines ilícitos.')}</p>
<h2>${L('5. Intellectual property', '5. Propiedad intelectual')}</h2>
<p>${L("The Site's content, design and code are owned by Discrete Logic Systems or used with permission and are protected by law. You may view and share the Site for personal or internal business purposes, but may not copy, modify or republish it for commercial purposes without our written permission.", 'El contenido, el diseño y el código del Sitio pertenecen a Discrete Logic Systems o se usan con permiso, y están protegidos por la ley. Puede ver y compartir el Sitio con fines personales o internos de su empresa, pero no puede copiarlo, modificarlo ni volver a publicarlo con fines comerciales sin nuestro permiso por escrito.')}</p>
<h2>${L('6. Third-party links and services', '6. Enlaces y servicios de terceros')}</h2>
<p>${L('The Site may link to or rely on third-party services (for example, Google Analytics, Google Calendar, Cloudflare, Twilio, Resend and our hosting provider). We are not responsible for their content or practices.', 'El Sitio puede enlazar o depender de servicios de terceros (por ejemplo, Google Analytics, Google Calendar, Cloudflare, Twilio, Resend y nuestro proveedor de alojamiento). No somos responsables de su contenido ni de sus prácticas.')}</p>
<h2>${L('7. Disclaimer of warranties', '7. Exclusión de garantías')}</h2>
<p>${L('THE SITE IS PROVIDED "AS IS" AND "AS AVAILABLE," WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT, TO THE FULLEST EXTENT PERMITTED BY LAW.', 'EL SITIO SE OFRECE «TAL CUAL» Y «SEGÚN DISPONIBILIDAD», SIN GARANTÍAS DE NINGÚN TIPO, EXPRESAS O IMPLÍCITAS, INCLUIDAS LAS GARANTÍAS IMPLÍCITAS DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN DETERMINADO Y NO INFRACCIÓN, EN LA MEDIDA MÁXIMA PERMITIDA POR LA LEY.')}</p>
<h2>${L('8. Limitation of liability', '8. Limitación de responsabilidad')}</h2>
<p>${L('TO THE FULLEST EXTENT PERMITTED BY LAW, DISCRETE LOGIC SYSTEMS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, DATA OR GOODWILL, ARISING FROM YOUR USE OF THE SITE. OUR TOTAL LIABILITY FOR ANY CLAIM RELATING TO THE SITE WILL NOT EXCEED ONE HUNDRED U.S. DOLLARS ($100).', 'EN LA MEDIDA MÁXIMA PERMITIDA POR LA LEY, DISCRETE LOGIC SYSTEMS NO SERÁ RESPONSABLE DE DAÑOS INDIRECTOS, INCIDENTALES, ESPECIALES, CONSECUENTES O PUNITIVOS, NI DE PÉRDIDAS DE GANANCIAS, DATOS O PRESTIGIO, DERIVADOS DEL USO DEL SITIO. NUESTRA RESPONSABILIDAD TOTAL POR CUALQUIER RECLAMACIÓN RELACIONADA CON EL SITIO NO SUPERARÁ CIEN DÓLARES ESTADOUNIDENSES (US$100).')}</p>
<h2>${L('9. Indemnification', '9. Indemnización')}</h2>
<p>${L('You agree to indemnify and hold harmless Discrete Logic Systems from claims arising from your misuse of the Site or violation of these terms.', 'Usted se compromete a indemnizar y mantener indemne a Discrete Logic Systems frente a reclamaciones derivadas de su mal uso del Sitio o del incumplimiento de estas condiciones.')}</p>
<h2>${L('10. Governing law and venue', '10. Ley aplicable y jurisdicción')}</h2>
<p>${L('These terms are governed by the laws of the State of Florida, without regard to conflict-of-law rules. Any dispute relating to the Site will be brought in the state or federal courts located in Broward County, Florida, and you consent to their jurisdiction.', 'Estas condiciones se rigen por las leyes del Estado de Florida, sin tener en cuenta sus normas sobre conflicto de leyes. Cualquier controversia relacionada con el Sitio se presentará ante los tribunales estatales o federales del condado de Broward, Florida, y usted acepta su jurisdicción.')}</p>
<h2>${L('11. Changes', '11. Cambios')}</h2>
<p>${L('We may update these terms. The effective date at the top shows when they last changed. Continued use of the Site after a change means you accept the updated terms.', 'Podemos actualizar estas condiciones. La fecha de vigencia, arriba, indica cuándo cambiaron por última vez. Seguir usando el Sitio después de un cambio significa que acepta las condiciones actualizadas.')}</p>
<h2>${L('12. Language', '12. Idioma')}</h2>
<p>${L('These terms are offered in English and Spanish. Both versions are intended to say the same thing.', 'Estas condiciones se ofrecen en inglés y en español. Ambas versiones tienen el mismo propósito y contenido.')}</p>
<h2 id="sms">${L('13. SMS Terms (text messaging program)', '13. Condiciones de SMS (programa de mensajes de texto)')}</h2>
<p>${L('These SMS Terms apply to text messages sent through intake systems that Discrete Logic Systems builds and operates for its client law firms. Booking a call on this Site does not enroll you in this program.', 'Estas Condiciones de SMS se aplican a los mensajes de texto enviados mediante los sistemas de admisión que Discrete Logic Systems crea y opera para sus bufetes clientes. Agendar una llamada en este Sitio no le inscribe en este programa.')}</p>
<ul>
<li><strong>${L('Program description:', 'Descripción del programa:')}</strong> ${L("After you call a participating law firm and the call is missed, you may receive a text message from that firm's business number responding to your call, asking whether you are a new or existing client, and providing a link to the firm's intake form or scheduling page. Messages relate only to your call and inquiry; they are not marketing.", 'Después de llamar a un bufete participante y no ser atendido, puede recibir un mensaje de texto desde el número comercial de ese bufete que responde a su llamada, le pregunta si es cliente nuevo o actual y le da un enlace al formulario de admisión o a la página de citas del bufete. Los mensajes se refieren solo a su llamada y su consulta; no son publicidad.')}</li>
<li><strong>${L('Sender:', 'Remitente:')}</strong> ${L('Messages are sent on behalf of, and identify, the law firm you called.', 'Los mensajes se envían por cuenta del bufete al que llamó y lo identifican.')}</li>
<li><strong>${L('Message frequency:', 'Frecuencia de mensajes:')}</strong> ${L('Varies, typically 1 to 3 messages per missed call.', 'Varía; normalmente de 1 a 3 mensajes por llamada perdida.')}</li>
<li><strong>${L('Cost:', 'Costo:')}</strong> ${L('Message and data rates may apply, according to your mobile plan.', 'Pueden aplicarse cargos por mensajes y datos, según su plan móvil.')}</li>
<li><strong>${L('Opt-out:', 'Baja:')}</strong> ${L('Reply STOP to the number that texted you at any time. You will receive one confirmation message and no further messages from that number unless you opt in again. Replies such as CANCEL, END, QUIT and UNSUBSCRIBE are also honored.', 'Responda STOP al número que le escribió en cualquier momento. Recibirá un mensaje de confirmación y ningún otro mensaje de ese número, a menos que vuelva a inscribirse. También se respetan respuestas como CANCEL, END, QUIT y UNSUBSCRIBE.')}</li>
<li><strong>${L('Help:', 'Ayuda:')}</strong> ${L(`Reply HELP for assistance, or email ${mail}.`, `Responda HELP para obtener ayuda o escriba a ${mail}.`)}</li>
<li><strong>${L('Carriers:', 'Operadores:')}</strong> ${L('Mobile carriers are not liable for delayed or undelivered messages.', 'Los operadores móviles no son responsables de mensajes retrasados o no entregados.')}</li>
<li><strong>${L('Privacy:', 'Privacidad:')}</strong> ${L('No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. See our <a href="privacy.html">privacy notice</a>.', 'No compartiremos información móvil con terceros ni con afiliados para fines de marketing o promoción. Consulte nuestro <a href="privacy.html">aviso de privacidad</a>.')}</li>
</ul>
<h2>${L('14. Contact', '14. Contacto')}</h2>
${contact(L)}
</div></section>`,
};

export const accessibility = {
  title: ['Accessibility statement', 'Declaración de accesibilidad'],
  description: ['How Discrete Logic Systems makes this website usable for everyone, and how to report a problem.', 'Cómo Discrete Logic Systems hace que este sitio sea utilizable para todos y cómo informar un problema.'],
  body: (L) => `
<section class="f-white after-hero"><div class="wrap legal">
<h1>${L('Accessibility statement', 'Declaración de accesibilidad')}</h1>
<p class="muted">${L('Effective date', 'Fecha de vigencia')}: ${L(EFFECTIVE.en, EFFECTIVE.es)}</p>
<p>${L(`${FACTS.legalName} wants everyone, including people with disabilities, to be able to use this website.`, `${FACTS.legalName} quiere que todas las personas, incluidas las personas con discapacidad, puedan usar este sitio web.`)}</p>
<h2>${L('Our standard', 'Nuestro estándar')}</h2>
<p>${L('We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2, Level AA. Steps we have taken include:', 'Buscamos cumplir las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA. Entre las medidas que hemos tomado:')}</p>
<ul>
<li>${L('Text and background colors chosen for readable contrast.', 'Colores de texto y fondo elegidos para un contraste legible.')}</li>
<li>${L('The language switch, menu, day and time picker and booking form can all be used with a keyboard, with a visible focus outline.', 'El selector de idioma, el menú, el selector de día y hora y el formulario de reserva se pueden usar con el teclado y muestran un contorno de foco visible.')}</li>
<li>${L('Form fields keep their labels visible, and errors explain how to fix the entry in the language you chose.', 'Los campos del formulario mantienen visibles sus etiquetas, y los errores explican cómo corregir el dato en el idioma que eligió.')}</li>
<li>${L('Buttons and controls are large enough to tap easily.', 'Los botones y controles son lo bastante grandes para tocarlos con facilidad.')}</li>
<li>${L('Animations are turned off for visitors whose device is set to reduce motion.', 'Las animaciones se desactivan para quienes tienen configurado su dispositivo para reducir el movimiento.')}</li>
<li>${L('Pages use headings, labels and language settings that work with screen readers.', 'Las páginas usan encabezados, etiquetas e indicaciones de idioma que funcionan con lectores de pantalla.')}</li>
<li>${L('The site works on phones, tablets and desktop screens, and supports browser zoom.', 'El sitio funciona en teléfonos, tabletas y computadoras, y admite el zoom del navegador.')}</li>
</ul>
<h2>${L('Ongoing work', 'Trabajo continuo')}</h2>
<p>${L('Accessibility is ongoing. We review the site when we make changes and fix problems we find.', 'La accesibilidad es un trabajo continuo. Revisamos el sitio cuando hacemos cambios y corregimos los problemas que encontramos.')}</p>
<h2>${L('Report a problem or request help', 'Informar un problema o pedir ayuda')}</h2>
<p>${L(`If you have trouble using any part of this site, or need information in a different format, contact us at ${mail}. Tell us the page and the problem, and we will respond within 5 business days and work to provide the information you need. If you cannot use the booking form, email us a time that suits you and we will book it for you.`, `Si tiene dificultades para usar alguna parte de este sitio o necesita la información en otro formato, escríbanos a ${mail}. Indíquenos la página y el problema; le responderemos en un plazo de 5 días hábiles y trabajaremos para darle la información que necesita. Si no puede usar el formulario de reserva, envíenos por correo un horario que le convenga y la agendaremos por usted.`)}</p>
</div></section>`,
};
