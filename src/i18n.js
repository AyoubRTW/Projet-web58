import fr from './locales/fr.json';
import ar from './locales/ar.json';
export const LANGUAGE_KEY='hotel-language';
const dictionaries={fr,ar};
let language='en';
export function getLanguage(){return language;}
export function setLanguage(value){language=['en','fr','ar'].includes(value)?value:'en';}
export function tr(text){return dictionaries[language]?.[text]??text;}
export function locale(){return {en:'en-MA',fr:'fr-MA',ar:'ar-MA'}[language];}
export function dateLabel(value){return new Intl.DateTimeFormat(locale(),{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));}
