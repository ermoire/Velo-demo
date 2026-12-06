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

test('la portada abre el login de cliente y de equipo en una ventana nueva', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Varenne instancia de demo' })).toBeVisible()
  for (const [boton, login, portal] of [
    ['Cliente', /\/cliente\/login$/, /\/cliente\/insights$/],
    ['Equipo', /\/bpo\/login$/, /\/bpo\/main$/],
  ] as const) {
    const [ventana] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: boton }).click(),
    ])
    await expect(ventana).toHaveURL(login)
    await ventana.locator('#em').fill('demo@quillay.example')
    await ventana.locator('#pw').fill('demo1234')
    await ventana.locator('#pw').press('Enter')
    await ventana.locator('#code').fill('123456')
    await ventana.getByRole('button', { name: 'Verificar y entrar' }).click()
    if (boton === 'Equipo') {
      // Como el HTML: «Sesión iniciada, …» y «Continuar» lleva a Mi día.
      await expect(ventana.getByRole('heading', { name: /^Sesión iniciada, / })).toBeVisible()
      await ventana.getByRole('link', { name: 'Continuar', exact: true }).click()
    }
    await expect(ventana).toHaveURL(portal)
    await ventana.close()
  }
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
      const [sw, cw] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ])
      expect(sw, 'scroll lateral').toBeLessThanOrEqual(cw)
      expect(errores).toEqual([])
      if (ancho === 1440) {
        // D-08: los millones se escriben «MM» (en Chile «M$» se lee como miles); falla si queda una «M» suelta.
        const texto = await page.locator('body').innerText()
        // Sin rótulos de prototipo, demo o ejemplo en el texto visible.
        expect(texto.match(/prototipo|\bdemo\b|de ejemplo|\(ejemplo\)|ficticia|\bmaqueta/gi) ?? [], 'textos de prototipo').toEqual([])
        // Lo que la fuente no trae va con datos propios: ninguna pantalla muestra «Sin dato».
        expect(texto.match(/sin dato|quillay no trae|la fuente no trae/gi) ?? [], 'huecos de datos').toEqual([])
        expect(texto.match(/\bM (CLP|USD|UF)\b|\d[ \u00a0]?M\b|\bM\$/g), 'millones con «M» suelta').toBeNull()
      }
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
