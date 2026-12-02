// Copia BoopFace a public/ para que el navegador lo cargue directamente.
// Su versión con skins usa importaciones dinámicas que Turbopack no compila.
import { cpSync, mkdirSync, rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

const root = new URL("../", import.meta.url)
const source = new URL("node_modules/boopface/", root)
const target = new URL("public/vendor/boopface/", root)

rmSync(fileURLToPath(target), { recursive: true, force: true })
mkdirSync(fileURLToPath(target), { recursive: true })

for (const name of ["boopface.js", "src", "LICENSE"]) {
  cpSync(
    fileURLToPath(new URL(name, source)),
    fileURLToPath(new URL(name, target)),
    { recursive: true }
  )
}
