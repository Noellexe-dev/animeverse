// Se ejecuta al final de `npm run build`. Marca cada publicación con un número
// único para que la web/PWA sepa cuándo hay una versión nueva y pueda avisar.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const dist = resolve(root, 'dist')
const { version, label } = JSON.parse(readFileSync(resolve(root, 'build-id.json'), 'utf8'))

// Novedades que se muestran en la campana y en la barra de actualización.
const notes = [
  'Los temas ahora están solo en Ajustes.',
  'Responde mensajes tocando el mensaje y crea calcomanías cuadradas.',
  'Toca un #hashtag para ir al anime o ver más publicaciones.',
  'Tu perfil puede llevar portada y redes sociales.',
]

mkdirSync(dist, { recursive: true })
writeFileSync(
  resolve(dist, 'version.json'),
  JSON.stringify({ version, label, notes }),
)

const template = readFileSync(resolve(root, 'public/sw.js'), 'utf8')
if (!template.includes('__BUILD_ID__')) {
  throw new Error('public/sw.js debe contener __BUILD_ID__')
}
writeFileSync(resolve(dist, 'sw.js'), template.replaceAll('__BUILD_ID__', version))
