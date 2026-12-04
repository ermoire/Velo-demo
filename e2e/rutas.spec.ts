import { test, expect } from '@playwright/test'
import fs from 'node:fs'

// Las 40 rutas salen de src/rutas.ts (generado desde canvas.json).
const rutas = [...fs.readFileSync('src/rutas.ts', 'utf8').matchAll(/ruta: '([^']+)'/g)].map(
  (m) => m[1],
)
const viernes = ['/cliente/head', '/bpo/gerencial', '/bpo/conciliacion', '/cliente/cartola']
const anchos = [1440, 768, 390]

test('hay 40 rutas (22 cliente + 18 BPO)', () => {
  expect(rutas.filter((r) => r.startsWith('/cliente/'))).toHaveLength(22)
  expect(rutas.filter((r) => r.startsWith('/bpo/'))).toHaveLength(18)
})

test('la portada lleva a cliente y a equipo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Varenne instancia de demo' })).toBeVisible()
  await page.getByRole('link', { name: 'Equipo' }).click()
  await expect(page).toHaveURL(/\/bpo\/main$/)
  await page.goto('/')
  await page.getByRole('link', { name: 'Cliente' }).click()
  await expect(page).toHaveURL(/\/cliente\/home$/)
  await page.goto('/')
  await expect(page.getByText('Prototipo · datos de ejemplo')).toBeVisible()
})

for (const ruta of rutas) {
  for (const ancho of anchos) {
    test(`${ruta} @${ancho}: sin errores de consola ni scroll lateral`, async ({ page }) => {
      const errores: string[] = []
      page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') errores.push(m.text())
      })
      page.on('pageerror', (e) => errores.push(e.message))
      await page.setViewportSize({ width: ancho, height: 900 })
      await page.goto(ruta, { waitUntil: 'networkidle' })
      await page.waitForTimeout(300)
      await expect(page.getByText('Prototipo · datos de ejemplo')).toBeVisible()
      const [sw, cw] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ])
      expect(sw, 'scroll lateral').toBeLessThanOrEqual(cw)
      expect(errores).toEqual([])
      if (ancho === 1440 || viernes.includes(ruta)) {
        const nombre = ruta.slice(1).replace('/', '-')
        fs.mkdirSync('docs/capturas', { recursive: true })
        await page.screenshot({
          path: `docs/capturas/${nombre}-${ancho}.jpg`,
          type: 'jpeg',
          quality: 60,
          fullPage: true,
        })
      }
    })
  }
}
