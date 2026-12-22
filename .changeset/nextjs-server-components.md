---
'noda-ui': minor
---

Works in Next.js and other React Server Components apps, including `noda-ui/charts`, `noda-ui/map` and `noda-ui/editor`. Import components straight into a Server Component, dotted parts such as `Tabs.List` included; before, any import from the package failed the build. Plain helpers such as `formatPhone` and `toCsv` can be called on the server.

Each component is now its own file in the package, so an app ships only the components it renders.

Map renders on the server with markers inside, and Map and Phone Field no longer cause hydration errors.
