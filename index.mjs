// Minimal reproduction of the @mui/x-internals directory-import bug.
//
// `@mui/x-internals/disposable` is a public package export. Importing it under
// Node's native ESM loader (which is exactly how SSR frameworks load
// "externalized" dependencies) fails, because internally it does bare
// *directory* imports of `core-js-pure` that Node cannot resolve:
//
//   import CoreJsDisposableStack from 'core-js-pure/actual/disposable-stack';
//
// Expected: the import succeeds.
// Actual:   throws ERR_UNSUPPORTED_DIR_IMPORT.

import { DisposableStack } from '@mui/x-internals/disposable';

console.log('OK — imported DisposableStack:', typeof DisposableStack);
