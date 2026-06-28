# Repro: `@mui/x-internals@9.7.0` `/disposable` breaks Node-native ESM (`ERR_UNSUPPORTED_DIR_IMPORT`)

Minimal reproduction — **one dependency, one file, one command**. No React, no
Vite, no bundler.

`@mui/x-internals/disposable` is a public package export. When loaded by Node's
native ESM loader (which is exactly how SSR frameworks load *externalized*
dependencies), it crashes because internally it does **bare directory imports**
of `core-js-pure`:

```js
// node_modules/@mui/x-internals/disposable/index.mjs
import CoreJsDisposableStack from 'core-js-pure/actual/disposable-stack';
import CoreJsAsyncDisposableStack from 'core-js-pure/actual/async-disposable-stack';
```

`core-js-pure` has no `exports` map and relies on directory → `index.js`
resolution, which Node's native ESM loader does not support.

## Run

```bash
npm install   # or: pnpm install
node index.mjs
```

## Expected

```
OK — imported DisposableStack: function
```

## Actual

```
Error: Directory import '.../node_modules/core-js-pure/actual/disposable-stack'
is not supported resolving ES modules imported from
.../node_modules/@mui/x-internals/disposable/index.mjs
Did you mean to import "core-js-pure/actual/disposable-stack/index.js"?
  code: 'ERR_UNSUPPORTED_DIR_IMPORT'
```

## Why this matters (real-world impact)

In a real app the import is reached transitively: `@mui/x-data-grid`,
`@mui/x-date-pickers`, and `@mui/x-tree-view` (9.7.0) all use the MUI X store,
which pulls in `@mui/x-internals/useDisposable` → `@mui/x-internals/disposable`.
Under SSR these packages are externalized and loaded by Node, so **rendering any
MUI X component server-side 500s**.

## Suggested fix

Use explicit file paths in the published `.mjs` (as Node's own error suggests),
matching the fix MUI applied for the analogous `@mui/material` regression in
[mui/material-ui#48636](https://github.com/mui/material-ui/issues/48636) /
[PR #48645](https://github.com/mui/material-ui/pull/48645):

```js
import CoreJsDisposableStack from 'core-js-pure/actual/disposable-stack/index.js';
import CoreJsAsyncDisposableStack from 'core-js-pure/actual/async-disposable-stack/index.js';
```

## Environment

- `@mui/x-internals`: 9.7.0
- `core-js-pure`: ^3.49.0 (transitive, no `exports` field)
- Node: tested on v24.x (any Node with native ESM)
