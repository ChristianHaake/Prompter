/**
 * Shared renderers for the Support (/unterstuetzung) and Contact (/kontakt) pages.
 *
 * Kept free of imports so `scripts/build-seo-pages.mjs` can transpile and run
 * this module directly alongside `src/creator/shell.ts` for static SEO pages.
 */

export type ContentLocale = 'de' | 'en' | 'fr' | 'es' | 'nl';

export const BUY_ME_A_COFFEE_URL = 'https://www.buymeacoffee.com/Haake';
export const ERROR_FORM_URL = 'https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1';
export const FEATURE_FORM_URL = 'https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24';
export const CONTACT_EMAIL = 'apps@haak3.de';

const COFFEE_HERO_ICON = '<svg class="support-page__icon" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"></path><path d="M14 2v2"></path><path d="M6 8h12v5a6 6 0 0 1-6 6 6 6 0 0 1-6-6Z"></path><path d="M18 9h1a3 3 0 0 1 0 6h-1"></path><path d="M4 22h16"></path></svg>';
const COFFEE_ACTION_ICON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"></path><path d="M14 2v2"></path><path d="M6 8h12v5a6 6 0 0 1-6 6 6 6 0 0 1-6-6Z"></path><path d="M18 9h1a3 3 0 0 1 0 6h-1"></path><path d="M4 22h16"></path></svg>';
const EXTERNAL_LINK_ICON = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg>';
const BUG_ICON = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"></path><path d="M14.12 3.88 16 2"></path><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"></path><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"></path><path d="M12 20v-9"></path><path d="M6.53 9C4.6 8.8 3 7.1 3 5"></path><path d="M6 13H2"></path><path d="M3 21c0-2.1 1.7-3.9 3.8-4"></path><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"></path><path d="M22 13h-4"></path><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"></path></svg>';
const LIGHTBULB_ICON = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>';
const LINKEDIN_ICON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"></rect><circle cx="7.6" cy="8.2" r="1.5" fill="currentColor"></circle><path d="M6 11h3.2v7H6z" fill="currentColor"></path><path d="M12 11h3v1a2.6 2.6 0 0 1 4.4 1.9V18h-3v-3.6a1.1 1.1 0 0 0-2.1-.5V18h-2.3z" fill="currentColor"></path></svg>';
const INSTAGRAM_ICON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"></rect><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"></circle><circle cx="17.2" cy="6.9" r="1.2" fill="currentColor"></circle></svg>';
const THREADS_ICON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M15.8 11.6c-.2-2.9-1.9-4.4-4.5-4.4-3.1 0-5 1.9-5 4.7s1.9 4.7 4.8 4.7c2.5 0 4.1-1.3 4.4-3.4.2-1.6-.6-2.7-2-2.7-1.2 0-1.9.7-1.9 1.8 0 .8.5 1.3 1.2 1.3.6 0 1-.3 1.1-.9"></path><path d="M12 21a9 9 0 1 1 0-18c4.3 0 7.4 2.4 7.9 5.9"></path></svg>';

const supportCopy: Record<ContentLocale, {
  title: string;
  heading: string;
  description: string;
  coffee: string;
  external: string;
  otherTitle: string;
  otherDescription: string;
  report: string;
  suggest: string;
  contact: string;
}> = {
  de: {
    title: 'Unterstützen',
    heading: 'Wenn dir die App hilft, spendier mir einen Kaffee',
    description: 'Prompter bleibt kostenlos, auch ohne Beitrag. Ich pflege die App, behebe Fehler und teste sie auf verschiedenen Geräten. Ein Kaffee unterstützt diese Arbeit freiwillig.',
    coffee: 'Kaffee spendieren',
    external: 'Der Link öffnet Buy Me a Coffee in einem neuen Tab. Erst dort wird eine Verbindung zum Anbieter hergestellt; diese Seite lädt kein Spenden-Widget.',
    otherTitle: 'Auch ohne Geld helfen',
    otherDescription: 'Ein Fehlerbericht oder eine Idee hilft mir ebenfalls, Prompter zu verbessern.',
    report: 'Fehler melden',
    suggest: 'Funktion vorschlagen',
    contact: 'Für andere Fragen:',
  },
  en: {
    title: 'Support',
    heading: 'If the app helps you, buy me a coffee',
    description: 'Prompter stays free, with or without a contribution. I maintain the app, fix bugs and test it on different devices. A coffee supports this work voluntarily.',
    coffee: 'Buy me a coffee',
    external: 'This link opens Buy Me a Coffee in a new tab. The provider is contacted only then; this page loads no donation widget.',
    otherTitle: 'Help without paying',
    otherDescription: 'A bug report or an idea also helps me improve Prompter.',
    report: 'Report an error',
    suggest: 'Suggest a feature',
    contact: 'For other questions:',
  },
  fr: {
    title: 'Soutenir',
    heading: 'Si l’application vous aide, offrez-moi un café',
    description: 'Prompter reste gratuit, avec ou sans contribution. J’entretiens l’application, corrige les bugs et la teste sur différents appareils. Un café soutient librement ce travail.',
    coffee: 'Offrir un café',
    external: 'Ce lien ouvre Buy Me a Coffee dans un nouvel onglet. Le fournisseur n’est contacté qu’à ce moment-là ; cette page ne charge aucun widget de don.',
    otherTitle: 'Aider sans payer',
    otherDescription: 'Un signalement de bug ou une idée m’aide aussi à améliorer Prompter.',
    report: 'Signaler un bug',
    suggest: 'Proposer une fonctionnalité',
    contact: 'Pour toute autre question :',
  },
  es: {
    title: 'Apoyar',
    heading: 'Si la aplicación te ayuda, invítame a un café',
    description: 'Prompter sigue siendo gratuita, con o sin aportaciones. Mantengo la aplicación, corrijo errores y la pruebo en distintos dispositivos. Un café apoya este trabajo de forma voluntaria.',
    coffee: 'Invitar a un café',
    external: 'Este enlace abre Buy Me a Coffee en una pestaña nueva. El proveedor solo recibe una conexión entonces; esta página no carga ningún widget de donación.',
    otherTitle: 'Ayudar sin pagar',
    otherDescription: 'Un informe de error o una idea también me ayuda a mejorar Prompter.',
    report: 'Informar de un error',
    suggest: 'Proponer una función',
    contact: 'Para otras preguntas:',
  },
  nl: {
    title: 'Steunen',
    heading: 'Als de app je helpt, trakteer me op een koffie',
    description: 'Prompter blijft gratis, met of zonder bijdrage. Ik onderhoud de app, los fouten op en test hem op verschillende apparaten. Met een koffie steun je dit werk vrijwillig.',
    coffee: 'Trakteer op koffie',
    external: 'Deze link opent Buy Me a Coffee in een nieuw tabblad. De aanbieder wordt pas dan benaderd; deze pagina laadt geen donatiewidget.',
    otherTitle: 'Helpen zonder te betalen',
    otherDescription: 'Een bugmelding of idee helpt me ook om Prompter te verbeteren.',
    report: 'Een fout melden',
    suggest: 'Een functie voorstellen',
    contact: 'Voor andere vragen:',
  },
};

const contactCopy: Record<ContentLocale, {
  title: string;
  intro: string;
  emailHeading: string;
  emailIntro: string;
  privacyNote: string;
  feedbackHeading: string;
  feedbackNote: string;
  report: string;
  suggest: string;
  socialHeading: string;
}> = {
  de: {
    title: 'Kontakt',
    intro: 'Prompter ist ein kostenloses Projekt von haak3. Hier erreichst du uns für Fragen, Fehlermeldungen und Ideen zur Weiterentwicklung.',
    emailHeading: 'Allgemeine Anfragen und Datenschutz',
    emailIntro: 'Allgemeine Fragen zum Projekt und Anfragen zum Datenschutz gehen an',
    privacyNote: 'Bitte sende keine privaten Skriptinhalte mit. Prompter speichert Skripte nur lokal in deinem Browser.',
    feedbackHeading: 'Feedback',
    feedbackNote: 'Für Fehlermeldungen (gern mit Browser und Reproduktionsschritten) oder neue Ideen:',
    report: 'Fehler melden',
    suggest: 'Funktion vorschlagen',
    socialHeading: 'Creator-Profile',
  },
  en: {
    title: 'Contact',
    intro: 'Prompter is a free project by haak3. Reach us here with questions, error reports and ideas for further development.',
    emailHeading: 'General and privacy enquiries',
    emailIntro: 'General questions about the project and privacy enquiries go to',
    privacyNote: 'Please do not attach private script content. Prompter stores scripts only locally in your browser.',
    feedbackHeading: 'Feedback',
    feedbackNote: 'For error reports (please include your browser and reproduction steps) or new ideas:',
    report: 'Report an error',
    suggest: 'Suggest a feature',
    socialHeading: 'Creator profiles',
  },
  fr: {
    title: 'Contact',
    intro: 'Prompter est un projet gratuit de haak3. Vous pouvez nous joindre ici pour vos questions, rapports d’erreur et idées d’évolution.',
    emailHeading: 'Demandes générales et protection des données',
    emailIntro: 'Les questions générales sur le projet et les demandes relatives à la confidentialité vont à',
    privacyNote: 'Veuillez ne pas joindre de contenu de script privé. Prompter stocke les scripts uniquement localement dans votre navigateur.',
    feedbackHeading: 'Retours',
    feedbackNote: 'Pour signaler un bug (avec votre navigateur et les étapes de reproduction) ou proposer une idée :',
    report: 'Signaler un bug',
    suggest: 'Proposer une fonctionnalité',
    socialHeading: 'Profils du créateur',
  },
  es: {
    title: 'Contacto',
    intro: 'Prompter es un proyecto gratuito de haak3. Aquí puedes escribirnos para dudas, avisos de errores e ideas de mejora.',
    emailHeading: 'Consultas generales y privacidad',
    emailIntro: 'Las consultas generales sobre el proyecto y las consultas sobre privacidad se envían a',
    privacyNote: 'Por favor, no adjuntes contenido privado de tus guiones. Prompter guarda los guiones solo localmente en tu navegador.',
    feedbackHeading: 'Comentarios',
    feedbackNote: 'Para informar de errores (indicando el navegador y los pasos para reproducirlo) o proponer ideas:',
    report: 'Informar de un error',
    suggest: 'Proponer una función',
    socialHeading: 'Perfiles del creador',
  },
  nl: {
    title: 'Contact',
    intro: 'Prompter is een gratis project van haak3. Hier kun je ons bereiken met vragen, foutmeldingen en ideeën voor verdere ontwikkeling.',
    emailHeading: 'Algemene vragen en privacy',
    emailIntro: 'Algemene vragen over het project en vragen over privacy gaan naar',
    privacyNote: 'Stuur geen privé-inhoud uit je scripts mee. Prompter bewaart scripts alleen lokaal in je browser.',
    feedbackHeading: 'Feedback',
    feedbackNote: 'Voor foutmeldingen (graag met browser en stappen om te reproduceren) of nieuwe ideeën:',
    report: 'Een fout melden',
    suggest: 'Een functie voorstellen',
    socialHeading: 'Profielen van de maker',
  },
};

function resolveLocale(locale: string): ContentLocale {
  return Object.prototype.hasOwnProperty.call(supportCopy, locale)
    ? (locale as ContentLocale)
    : 'de';
}

export function renderSupportPage(locale: string): string {
  const c = supportCopy[resolveLocale(locale)];
  return `<article class="markdown-body markdown-page support-page__article">`
    + `<div class="support-page__hero">`
    + COFFEE_HERO_ICON
    + `<h1 id="content-title" tabindex="-1">${c.title}</h1>`
    + `<h2>${c.heading}</h2>`
    + `<a class="support-page__action support-cta" href="${BUY_ME_A_COFFEE_URL}" target="_blank" rel="noopener noreferrer">`
    + `${COFFEE_ACTION_ICON}<span>${c.coffee}</span>${EXTERNAL_LINK_ICON}`
    + `</a>`
    + `<p class="support-page__external">${c.external}</p>`
    + `<p>${c.description}</p>`
    + `</div>`
    + `<section class="support-page__other" aria-labelledby="support-other-title">`
    + `<h2 id="support-other-title">${c.otherTitle}</h2>`
    + `<p>${c.otherDescription}</p>`
    + `<div class="support-page__links">`
    + `<a href="${ERROR_FORM_URL}" target="_blank" rel="noopener noreferrer"><span>${c.report}</span>${EXTERNAL_LINK_ICON}</a>`
    + `<a href="${FEATURE_FORM_URL}" target="_blank" rel="noopener noreferrer"><span>${c.suggest}</span>${EXTERNAL_LINK_ICON}</a>`
    + `</div>`
    + `<p class="support-page__contact">${c.contact} <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>`
    + `</section>`
    + `</article>`;
}

export function renderContactPage(locale: string): string {
  const c = contactCopy[resolveLocale(locale)];
  return `<article class="markdown-body markdown-page contact-page">`
    + `<h1 id="content-title" tabindex="-1">${c.title}</h1>`
    + `<p>${c.intro}</p>`
    + `<h2>${c.emailHeading}</h2>`
    + `<p>${c.emailIntro} <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>`
    + `<p class="contact-page__privacy">${c.privacyNote}</p>`
    + `<h2>${c.feedbackHeading}</h2>`
    + `<p>${c.feedbackNote}</p>`
    + `<div class="contact-page__links">`
    + `<a href="${ERROR_FORM_URL}" target="_blank" rel="noopener noreferrer">${BUG_ICON}<span>${c.report}</span>${EXTERNAL_LINK_ICON}</a>`
    + `<a href="${FEATURE_FORM_URL}" target="_blank" rel="noopener noreferrer">${LIGHTBULB_ICON}<span>${c.suggest}</span>${EXTERNAL_LINK_ICON}</a>`
    + `</div>`
    + `<h2>${c.socialHeading}</h2>`
    + `<ul class="contact-page__profiles">`
    + `<li><a href="https://www.linkedin.com/in/christianhaake/" target="_blank" rel="noopener noreferrer">${LINKEDIN_ICON}<span>LinkedIn</span></a></li>`
    + `<li><a href="https://www.instagram.com/_haake/" target="_blank" rel="noopener noreferrer">${INSTAGRAM_ICON}<span>Instagram</span></a></li>`
    + `<li><a href="https://www.threads.com/@_haake" target="_blank" rel="noopener noreferrer">${THREADS_ICON}<span>Threads</span></a></li>`
    + `</ul>`
    + `</article>`;
}
