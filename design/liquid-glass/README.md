# Original Liquid Glass UI integration

- [Installation (Markdown)](https://liquidglass.onemorethink.dev/docs/installation.md)
- [Building a screen (Markdown)](https://liquidglass.onemorethink.dev/docs/layout.md)
- [Button (Markdown)](https://liquidglass.onemorethink.dev/docs/button.md)

The four files in `vendor/` are verbatim from the project's official
[Button registry](https://liquidglass.onemorethink.dev/r/button.json).
The same files were verified against upstream commit `6dedc5d0e7f54b04740bf250d82dab23f9f0a72e`.
The upstream MIT license is bundled. The original renderer, shader and spring
values are unchanged. The welcome and board links use `GlassButton`.
The original `GlassLayer` decorates the existing native game controls without
replacing their DOM nodes. The game board and instructional panels remain
regular HTML. Navigation and game actions don't require WebGL or React.

Run `npm ci` and `npm run build:glass` to regenerate the checked-in assets.
They are served locally on GitHub Pages, Vercel and the offline/native builds.
