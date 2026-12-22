/** One country: ISO 3166-1 alpha-2 code, English name, dial code without "+", mask ("0" is a digit) for the main countries. */
export interface Country {
  iso: string;
  name: string;
  dial: string;
  /** National number pattern, "0" = digit: "000 000-00-00". Countries without one take up to 15 digits as typed. */
  mask?: string;
  /** Flag file in ./flags, without ".svg". */
  flag: string;
}

// ISO|Name|Dial|Flag file (when it is not the name in kebab case)|Mask
const TABLE = `
AF|Afghanistan|93
AX|Åland Islands|358
AL|Albania|355
DZ|Algeria|213
AS|American Samoa|1684
AD|Andorra|376
AO|Angola|244
AI|Anguilla|1264
AG|Antigua and Barbuda|1268
AR|Argentina|54
AM|Armenia|374||00 000000
AW|Aruba|297
AU|Australia|61||000 000 000
AT|Austria|43
AZ|Azerbaijan|994||00 000 00 00
BS|Bahamas|1242
BH|Bahrain|973
BD|Bangladesh|880
BB|Barbados|1246
BY|Belarus|375||00 000-00-00
BE|Belgium|32
BZ|Belize|501
BJ|Benin|229
BM|Bermuda|1441
BT|Bhutan|975
BO|Bolivia|591
BQ|Caribbean Netherlands|599|bonaire-sint-eustatius-and-saba
BA|Bosnia and Herzegovina|387
BW|Botswana|267
BR|Brazil|55||(00) 00000-0000
IO|British Indian Ocean Territory|246
VG|British Virgin Islands|1284
BN|Brunei|673|brunei-darussalam
BG|Bulgaria|359
BF|Burkina Faso|226
BI|Burundi|257
KH|Cambodia|855
CM|Cameroon|237
CA|Canada|1||(000) 000-0000
CV|Cape Verde|238
KY|Cayman Islands|1345
CF|Central African Republic|236
TD|Chad|235
CL|Chile|56
CN|China|86||000 0000 0000
CX|Christmas Island|61
CC|Cocos (Keeling) Islands|61|cocos-keeling-islands-the
CO|Colombia|57
KM|Comoros|269
CD|Congo (DRC)|243|congo-democratic-republic
CG|Congo|242
CK|Cook Islands|682
CR|Costa Rica|506
CI|Côte d’Ivoire|225
HR|Croatia|385
CU|Cuba|53
CW|Curaçao|599
CY|Cyprus|357
CZ|Czechia|420
DK|Denmark|45
DJ|Djibouti|253
DM|Dominica|1767
DO|Dominican Republic|1809
TL|Timor-Leste|670|east-timor
EC|Ecuador|593
EG|Egypt|20
SV|El Salvador|503
GQ|Equatorial Guinea|240
ER|Eritrea|291
EE|Estonia|372
SZ|Eswatini|268
ET|Ethiopia|251
FK|Falkland Islands|500
FO|Faroe Islands|298
FJ|Fiji|679
FI|Finland|358
FR|France|33||0 00 00 00 00
GF|French Guiana|594
PF|French Polynesia|689
GA|Gabon|241
GM|Gambia|220
GE|Georgia|995||000 00 00 00
DE|Germany|49
GH|Ghana|233
GI|Gibraltar|350
GR|Greece|30
GL|Greenland|299
GD|Grenada|1473
GP|Guadeloupe|590
GU|Guam|1671
GT|Guatemala|502
GG|Guernsey|44
GW|Guinea-Bissau|245
GN|Guinea|224
GY|Guyana|592
HT|Haiti|509
HN|Honduras|504
HK|Hong Kong|852
HU|Hungary|36
IS|Iceland|354
IN|India|91||00000 00000
ID|Indonesia|62
IR|Iran|98|iran-islamic-republic-of
IQ|Iraq|964
IE|Ireland|353
IM|Isle of Man|44
IL|Israel|972||00-000-0000
IT|Italy|39||000 000 0000
JM|Jamaica|1876
JP|Japan|81||00-0000-0000
JE|Jersey|44
JO|Jordan|962
KZ|Kazakhstan|7||000 000-00-00
KE|Kenya|254
KI|Kiribati|686
KP|North Korea|850|korea-the-democratic-people-republic-of
XK|Kosovo|383
KW|Kuwait|965
KG|Kyrgyzstan|996|kyrgyz|000 000 000
LA|Laos|856|lao-people-s-democratic-republic
LV|Latvia|371
LB|Lebanon|961
LS|Lesotho|266
LR|Liberia|231
LY|Libya|218|libyan-arab-jamahiriya
LI|Liechtenstein|423
LT|Lithuania|370
LU|Luxembourg|352
MO|Macao|853|macau
MG|Madagascar|261
MW|Malawi|265
MY|Malaysia|60
MV|Maldives|960
ML|Mali|223
MT|Malta|356
MH|Marshall Islands|692
MQ|Martinique|596
MR|Mauritania|222
MU|Mauritius|230
YT|Mayotte|262
MX|Mexico|52
FM|Micronesia|691
MD|Moldova|373
MC|Monaco|377
MN|Mongolia|976
ME|Montenegro|382
MS|Montserrat|1664
MA|Morocco|212
MZ|Mozambique|258
MM|Myanmar|95
NA|Namibia|264
NR|Nauru|674
NP|Nepal|977
NL|Netherlands|31||0 00000000
NC|New Caledonia|687
NZ|New Zealand|64
NI|Nicaragua|505
NE|Niger|227
NG|Nigeria|234
NU|Niue|683
NF|Norfolk Island|672
MK|North Macedonia|389
MP|Northern Mariana Islands|1670
NO|Norway|47
OM|Oman|968
PK|Pakistan|92
PW|Palau|680
PS|Palestine|970|palestine-state-of
PA|Panama|507
PG|Papua New Guinea|675
PY|Paraguay|595
PE|Peru|51
PH|Philippines|63
PN|Pitcairn Islands|64|pitcairn
PL|Poland|48||000 000 000
PT|Portugal|351
PR|Puerto Rico|1787
QA|Qatar|974
RE|Réunion|262
RO|Romania|40
RU|Russia|7||000 000-00-00
RW|Rwanda|250
BL|Saint Barthélemy|590
SH|Saint Helena|290|saint-helena-ascension-and-tristan-da-cunha
KN|Saint Kitts and Nevis|1869
LC|Saint Lucia|1758
MF|Saint Martin|590
PM|Saint Pierre and Miquelon|508
VC|Saint Vincent and the Grenadines|1784
WS|Samoa|685
SM|San Marino|378
ST|São Tomé and Príncipe|239
SA|Saudi Arabia|966
SN|Senegal|221
RS|Serbia|381
SC|Seychelles|248
SL|Sierra Leone|232
SG|Singapore|65
SX|Sint Maarten|1721|sint-maarten-dutch-part
SK|Slovakia|421
SI|Slovenia|386
SB|Solomon Islands|677
SO|Somalia|252
ZA|South Africa|27
KR|South Korea|82||00-0000-0000
SS|South Sudan|211
ES|Spain|34||000 00 00 00
LK|Sri Lanka|94
SD|Sudan|249
SR|Suriname|597
SJ|Svalbard and Jan Mayen|47
SE|Sweden|46
CH|Switzerland|41
SY|Syria|963|syrian-arab-republic
TW|Taiwan|886|taiwan-province-of-china
TJ|Tajikistan|992||00 000 0000
TZ|Tanzania|255|united-republic-of-tanzania
TH|Thailand|66
VA|Vatican City|39|the-holy-see
TG|Togo|228
TK|Tokelau|690
TO|Tonga|676
TT|Trinidad and Tobago|1868
TN|Tunisia|216
TR|Türkiye|90|turkey|000 000 00 00
TM|Turkmenistan|993
TC|Turks and Caicos Islands|1649|turks-and-caicos-islands-the
TV|Tuvalu|688
UG|Uganda|256
UA|Ukraine|380||00 000 00 00
AE|United Arab Emirates|971||00 000 0000
GB|United Kingdom|44||0000 000000
US|United States|1|usa|(000) 000-0000
UY|Uruguay|598
UZ|Uzbekistan|998||00 000-00-00
VU|Vanuatu|678
VE|Venezuela|58
VN|Vietnam|84
VI|U.S. Virgin Islands|1340|virgin-islands-usa
WF|Wallis and Futuna|681
EH|Western Sahara|212
YE|Yemen|967
ZM|Zambia|260
ZW|Zimbabwe|263
`;

const slug = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[^\x20-\x7e]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** 244 countries and territories with a flag in the set, sorted by name. Regional flags (Scotland, EU…) are not countries and are left out. */
export const countries: Country[] = TABLE.trim()
  .split('\n')
  .map((line) => {
    const [iso, name, dial, flag, mask] = line.split('|');
    return { iso, name, dial, flag: flag || slug(name), mask: mask || undefined };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const countryByIso = (iso: string) => countries.find((c) => c.iso === iso.toUpperCase());

/** Digits that fit the country: the mask length, or 15 minus the dial code (E.164). */
export const maxDigits = (c: Country) => (c.mask ? c.mask.replace(/[^0]/g, '').length : 15 - c.dial.length);

/** "9121234567" + "000 000-00-00" → "912 123-45-67". Stops at the last typed digit, so no trailing separators. */
export function formatPhone(digits: string, c: Country) {
  if (!c.mask) return digits;
  let out = '',
    i = 0;
  for (const ch of c.mask) {
    if (i >= digits.length) break;
    out += ch === '0' ? digits[i++] : ch;
  }
  return out;
}

const MAIN: Record<string, string> = {
  1: 'US',
  7: 'RU',
  39: 'IT',
  44: 'GB',
  47: 'NO',
  61: 'AU',
  64: 'NZ',
  212: 'MA',
  262: 'RE',
  358: 'FI',
  590: 'GP',
  599: 'CW',
};
/** "+7 912 123 45 67" → Russia and "9121234567". The longest matching dial code wins; on a shared code the current country stays, else the main one (+1 → USA, +7 → Russia). */
export function parseInternational(text: string, current?: Country): { country: Country; digits: string } | null {
  const all = text.replace(/\D/g, '');
  if (!text.trim().startsWith('+') || !all) return null;
  for (let n = 4; n >= 1; n--) {
    const hit = countries.filter((c) => c.dial === all.slice(0, n));
    const country = hit.find((c) => c === current) ?? hit.find((c) => c.iso === MAIN[c.dial]) ?? hit[0];
    if (country) return { country, digits: all.slice(n) };
  }
  return null;
}
