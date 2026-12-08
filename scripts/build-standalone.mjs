import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const rootDir = process.cwd();
const templatePath = path.join(rootDir, 'app.html');
const distDir = path.join(rootDir, 'dist');
const distIndexPath = path.join(distDir, 'index.html');
const rootIndexPath = path.join(rootDir, 'index.html');

async function buildStandalone() {
  const result = await build({
    entryPoints: [path.join(rootDir, 'src', 'main.ts')],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    write: false,
    outdir: 'out',
  });

  let jsCode = '';
  let cssCode = '';

  for (const file of result.outputFiles) {
    if (file.path.endsWith('.js')) {
      jsCode = file.text;
    } else if (file.path.endsWith('.css')) {
      cssCode = file.text;
    }
  }

  // Prevent premature </script> termination inside inline <script>
  const safeJs = jsCode.replace(/<\/script/gi, '<\\/script');
  const safeCss = cssCode.replace(/<\/style/gi, '<\\/style');

  const template = fs.readFileSync(templatePath, 'utf8');
  const withCss = template.replace(
    '</head>',
    `    <style>\n${safeCss}\n    </style>\n  </head>`
  );
  const standaloneHtml = withCss.replace(
    '<script type="module" src="/src/main.ts"></script>',
    `<script>\n${safeJs}\n    </script>`
  );

  fs.mkdirSync(distDir, { recursive: true });
  fs.writeFileSync(distIndexPath, standaloneHtml, 'utf8');
  fs.writeFileSync(rootIndexPath, standaloneHtml, 'utf8');

  const sizeKb = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Standalone file:// + http:// bundle written (${sizeKb} kB):`);
  console.log(`  - ${rootIndexPath}`);
  console.log(`  - ${distIndexPath}`);
}

buildStandalone().catch((err) => {
  console.error(err);
  process.exit(1);
});
