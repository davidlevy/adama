// The contact address (a +adama alias) is built from character codes: it is never written as text in the source or in the page,
// and it is only put together when someone asks for it (a click).
const CODES = [
  100, 118, 105, 100, 46, 108, 101, 118, 121, 43, 97, 100, 97, 109, 97, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109,
];

export const contactAddress = (): string => String.fromCharCode(...CODES);

/** A mailto: link to the contact address with a subject and a body. */
export const contactMailto = (subject: string, body: string): string =>
  'mailto:' + contactAddress() + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
