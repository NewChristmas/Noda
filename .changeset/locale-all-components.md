---
'noda-ui': minor
---

Locale Provider: every component now takes its built-in texts from it, about 100 components in all, and `noda-ui/locales/ru` has the Russian ones. Phone Field shows and sorts the countries in the app's language, Currency Select names the built-in currencies in it, and charts, file sizes and Number Value follow `locale`. Without the provider the texts stay English.

- Counts in English now agree with the number: “1 review”, “1 source”, “1 person”.
- Line, Area, Bar and Composed Chart, Scatter Chart Card: the value axis is wide enough when its last label has one digit more than the data (data up to 88M, axis up to 100M).
