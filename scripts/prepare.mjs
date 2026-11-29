// Se ejecuta antes de compilar. Crea un identificador único para esta publicación
// y lo deja disponible tanto para la web como para el APK.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
// En GitHub Actions las dos compilaciones (web y APK) parten del mismo commit,
// así usa su SHA como versión. Fuera de Actions usa la fecha y hora.
const version = process.env.GITHUB_SHA
  ? process.env.GITHUB_SHA.slice(0, 12)
  : new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)

writeFileSync(resolve(root, 'build-id.json'), JSON.stringify({ version, label: 'V7' }))
writeFileSync(
  resolve(root, 'src/lib/buildInfo.ts'),
  `// Generado por scripts/prepare.mjs. No editar a mano.\nexport const BUILD_ID = '${version}'\n`,
)
