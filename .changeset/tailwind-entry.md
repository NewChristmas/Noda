---
'noda-ui': minor
---

New stylesheet `noda-ui/tailwind.css` for apps that use Tailwind CSS v4: your own Tailwind makes the classes for the components and for your code, so any class on Noda tokens works, with any value and variant.

`noda-ui/styles.css` stays for apps without Tailwind. It has only the classes the components use, so other classes do nothing there.

**What to do in your projects**
- If your app uses Tailwind, replace the import of `noda-ui/styles.css` with these lines in your main CSS file:

  ```css
  @import "tailwindcss";
  @import "noda-ui/tailwind.css";
  ```

- If your app has pages on the default Tailwind scale (`p-4` is 16 px), keep `noda-ui/styles.css` and use `@import "tailwindcss" prefix(tw);`.
