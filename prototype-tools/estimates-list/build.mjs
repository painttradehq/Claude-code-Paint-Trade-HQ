// esbuild with react-native → react-native-web and the stand-ins for expo-router, @expo/vector-icons, the api client and the closed panels.
import path from 'node:path';
import { createRequire } from 'node:module';
const SP = '/tmp/claude-0/s/636486737165/scratchpad';
const require = createRequire(SP + '/cvbuild/node_modules/');
const esbuild = require('esbuild');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const NM = SP + '/rnweb/node_modules';
import fs from 'node:fs';
const resolveTs = (p) => { for (const e of ['.tsx', '.ts', '/index.tsx', '/index.ts']) if (fs.existsSync(p + e)) return p + e; return p; };
const stub = (f) => path.join(HERE, 'stubs', f);
const plugin = { name: 'pthq', setup(b) {
  b.onResolve({ filter: /^@pthq\// }, (a) => ({ path: require.resolve ? resolveTs(SP + '/pthq-src/frontend/' + a.path.slice(6)) : '' }));
  b.onResolve({ filter: /^react-native$/ }, () => ({ path: path.join(NM, 'react-native-web/dist/index.js') }));
  b.onResolve({ filter: /^expo-router$/ }, () => ({ path: stub('expo-router.tsx') }));
  b.onResolve({ filter: /^@expo\/vector-icons/ }, () => ({ path: stub('vector-icons.tsx') }));
  b.onResolve({ filter: /utils\/api$/ }, () => ({ path: stub('api.ts') }));
  b.onResolve({ filter: /^\.\/api$/ }, (x) => (x.importer.includes('/frontend/utils/') ? { path: stub('api.ts') } : undefined));
  b.onResolve({ filter: /^expo-linear-gradient$/ }, () => ({ path: stub('linear-gradient.tsx') }));
  b.onResolve({ filter: /estimates\/QuoteSetupPanel$|estimate\/v2\/Dialogs$|(^|\/)AdminShell$|invoices\/InvoiceSetupPanel$|invoice\/v2\/InvDialogs$/ }, () => ({ path: stub('heavy.tsx') }));
  b.onResolve({ filter: /^react-native-safe-area-context$/ }, () => ({ path: stub('safe-area.tsx') }));
  b.onResolve({ filter: /^@react-native\/assets-registry/ }, () => ({ path: stub('assets-registry.ts') }));
  b.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: stub('async-storage.ts') }));
  b.onResolve({ filter: /^@markerjs\/markerjs3$/ }, () => ({ path: stub('markerjs.ts') }));
  b.onResolve({ filter: /^leaflet$/ }, () => ({ path: stub('markerjs.ts') }));  // the map is not drawn in a preview
} };
await esbuild.build({ entryPoints: [path.join(HERE, process.env.ENTRY || 'entry.tsx')], bundle: true, minify: true, format: 'iife', jsx: 'automatic', target: 'es2019', outfile: SP + '/rnweb/bundle.js',
  plugins: [plugin], nodePaths: [NM], resolveExtensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.json'],
  define: { 'process.env.NODE_ENV': '"production"', __DEV__: 'false', 'process.env.EXPO_PUBLIC_BACKEND_URL': '""' }, loader: { '.png': 'dataurl', '.ttf': 'dataurl' }, logLevel: 'warning', legalComments: 'none' });
console.log('bundled');
