// Se ejecuta al final de `npm run build`. Marca cada publicación con el mismo
// número que lleva la web dentro del APK, para que la app sepa cuándo hay una
// versión nueva y pueda avisar.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const dist = resolve(root, 'dist')
const { version, label } = JSON.parse(readFileSync(resolve(root, 'build-id.json'), 'utf8'))

const apkUrl = 'https://github.com/Noellexe-dev/animeverse/releases/latest/download/animeverse.apk'

mkdirSync(dist, { recursive: true })
writeFileSync(
  resolve(dist, 'version.json'),
  JSON.stringify({ version, label, apkUrl }),
)

const template = readFileSync(resolve(root, 'public/sw.js'), 'utf8')
if (!template.includes('__BUILD_ID__')) {
  throw new Error('public/sw.js debe contener __BUILD_ID__')
}
writeFileSync(resolve(dist, 'sw.js'), template.replaceAll('__BUILD_ID__', version))
