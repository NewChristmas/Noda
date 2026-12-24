/**
 * Dates and times with ordinary spaces. Node.js writes "3:30 PM" and "January – February" with narrow and thin spaces
 * (U+202F, U+2009) and browsers with ordinary ones, so a page rendered on the server would not match in the browser.
 */
export const plainSpaces = (text: string) => text.replace(/[\u2009\u202f]/g, ' ');
