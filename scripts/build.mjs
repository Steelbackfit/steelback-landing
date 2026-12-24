// Genera dist/ a partir del repo.
//
// Copia una whitelist explícita: las dos páginas, la carpeta publico/ entera
// (fotos, scripts y fuente) y unos pocos ficheros sueltos. uploads/ guarda
// material interno y .gitignore no filtra lo que sube wrangler, así que nada
// de uploads/ se publica salvo lo que se nombra aquí.
//
// La landing vive en la raíz (dist/index.html). _headers y _redirects tienen
// que quedar también en la raíz de dist/: Pages solo los lee ahí.
import { mkdir, copyFile, cp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const OUT = 'dist';

// origen -> destino dentro de dist/
const ASSETS = [
  ['index.html', 'index.html'],
  ['privacidad.html', 'privacidad.html'],
  ['logo-bolt.svg', 'assets/logo-bolt.svg'],
  ['_headers', '_headers'],
  ['_redirects', '_redirects'],
];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const [origen, destino] of ASSETS) {
  const ruta = join(OUT, destino);
  await mkdir(dirname(ruta), { recursive: true });
  await copyFile(origen, ruta);
  console.log('  +', destino);
}

await cp('publico', OUT, { recursive: true });
console.log('  + publico/ (img, js, fuentes)');

// La landing se indexa; los endpoints no.
await writeFile(
  join(OUT, 'robots.txt'),
  ['User-agent: *', 'Allow: /', 'Disallow: /api/', ''].join('\n')
);
console.log('  + robots.txt');
