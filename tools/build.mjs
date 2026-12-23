// Joins src/ and three.js into one playable file: dist/Cold_Ridge.html
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = p => readFileSync(root + p, 'utf8');
export function build() {
  const lib = read('node_modules/three/build/three.min.js').replaceAll('</script', '<\\/script');
  const code = readdirSync(root + 'src').filter(f => f.endsWith('.js')).sort().map(f => read('src/' + f)).join('\n');
  const html = read('src/head.html')
    + '<script>/* three.js r160, MIT licence, https://threejs.org */\n' + lib + '\n</script>\n'
    + '<script>\n{\n' + code + '\n}\n</script>\n</body></html>\n';
  mkdirSync(root + 'dist', { recursive: true });
  writeFileSync(root + 'dist/Cold_Ridge.html', html);
  return html;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log('Built dist/Cold_Ridge.html,', Math.round(build().length / 1024), 'KB');
