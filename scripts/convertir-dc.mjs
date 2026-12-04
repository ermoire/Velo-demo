// Convierte un .dc.html (plantilla <x-dc> + clase Component) en
//   src/pantallas/<lado>/<Nombre>.tsx          (plantilla → JSX)
//   src/pantallas/<lado>/<Nombre>.logica.ts    (clase Component, tal cual)
//   src/pantallas/<lado>/<Nombre>.css          (estilos de <helmet>)
// Uso: node scripts/convertir-dc.mjs <carpeta-insumos/pantallas> <lado>
import fs from 'node:fs'
import path from 'node:path'
import { parseDocument } from 'htmlparser2'

const [, , dirEntrada, lado] = process.argv
const raiz = path.resolve(import.meta.dirname, '..')
const salida = path.join(raiz, 'src/pantallas', lado)
fs.mkdirSync(salida, { recursive: true })
const canvas = JSON.parse(fs.readFileSync(path.join(dirEntrada, lado, 'canvas.json'), 'utf8'))
const archivos = fs.readdirSync(path.join(dirEntrada, lado)).filter((f) => f.endsWith('.dc.html')).sort()
const existentes = new Set(archivos.map((f) => f.replace('.dc.html', '')))
const anotaciones = []
const blobMap = JSON.parse(fs.readFileSync(path.join(raiz, 'scripts/blob-map.json'), 'utf8'))
const blob = (txt, nombre) =>
  txt.replace(/\/_blob\/[a-f0-9]+/g, (m) => {
    if (blobMap[m]) return '/' + blobMap[m]
    anotaciones.push(`${lado}/${nombre}: ${m} sin entrada en blob-map`)
    return m
  })

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const BOOL = new Set(['disabled', 'hidden', 'checked', 'selected', 'readonly', 'required', 'autofocus', 'open', 'multiple', 'novalidate', 'autoplay', 'controls', 'loop', 'muted', 'playsinline', 'async', 'defer', 'inert'])
const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', readonly: 'readOnly',
  maxlength: 'maxLength', minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus',
  contenteditable: 'contentEditable', spellcheck: 'spellCheck', srcset: 'srcSet', datetime: 'dateTime',
  enctype: 'encType', novalidate: 'noValidate', crossorigin: 'crossOrigin', inputmode: 'inputMode',
  enterkeyhint: 'enterKeyHint', cellpadding: 'cellPadding', cellspacing: 'cellSpacing', usemap: 'useMap',
  accesskey: 'accessKey', formaction: 'formAction', playsinline: 'playsInline', 'accept-charset': 'acceptCharset',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xmlns:xlink': 'xmlnsXlink', fetchpriority: 'fetchPriority',
}
const NUM = new Set(['tabIndex', 'colSpan', 'rowSpan', 'maxLength', 'minLength', 'rows', 'cols', 'size', 'span', 'start'])
const EXPR = /\{\{\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\}\}/g
const SOLO_EXPR = /^\s*\{\{\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\}\}\s*$/

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
const q = (s) => JSON.stringify(s)

function reescribirEnlace(valor, nombreActual) {
  return valor.replace(/([A-Za-z0-9_]+)\.dc\.html(#[^"'\s]*)?/g, (m, n, hash) => {
    if (existentes.has(n)) return `/${lado}/${n.toLowerCase()}${hash ?? ''}`
    anotaciones.push(`${lado}/${nombreActual}: enlace a ${n}.dc.html (no existe en ${lado}) → «#»`)
    return '#'
  })
}

function parsearEstilo(texto) {
  const decls = []
  let actual = '', paren = 0, comilla = null
  for (const c of texto) {
    if (comilla) { actual += c; if (c === comilla) comilla = null; continue }
    if (c === '"' || c === "'") { comilla = c; actual += c; continue }
    if (c === '(') paren++
    if (c === ')') paren--
    if (c === ';' && paren === 0) { decls.push(actual); actual = ''; continue }
    actual += c
  }
  if (actual.trim()) decls.push(actual)
  return decls
    .map((d) => { const i = d.indexOf(':'); return i < 0 ? null : [d.slice(0, i).trim(), d.slice(i + 1).trim()] })
    .filter((x) => x && x[0] && x[1] !== '')
}

function valorJSX(valor, ctx, { esString = true } = {}) {
  const solo = valor.match(SOLO_EXPR)
  if (solo) return { expr: ruta(solo[1], ctx), dinamico: true }
  if (valor.includes('{{')) {
    let partes = ''
    let ultimo = 0
    valor.replace(EXPR, (m, p, idx) => {
      partes += escapaPlantilla(valor.slice(ultimo, idx)) + '${' + ruta(p, ctx) + " ?? ''}"
      ultimo = idx + m.length
      return m
    })
    partes += escapaPlantilla(valor.slice(ultimo))
    return { expr: '`' + partes + '`', dinamico: true }
  }
  return { expr: q(valor), dinamico: false, texto: valor }
}
const escapaPlantilla = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')

function ruta(p, ctx) {
  const [raiz1, ...resto] = p.split('.')
  if (!ctx.locales.has(raiz1)) ctx.raices.add(raiz1)
  return [raiz1, ...resto].join('?.')
}

function estiloJSX(valor, ctx) {
  const pares = parsearEstilo(valor).map(([k, v]) => {
    let clave
    if (k.startsWith('--')) clave = q(k)
    else if (k.startsWith('-ms-')) clave = 'ms' + camel(k.slice(4)).replace(/^./, (c) => c.toUpperCase())
    else if (k.startsWith('-')) clave = camel(k.slice(1)).replace(/^./, (c) => c.toUpperCase())
    else clave = camel(k)
    const vj = valorJSX(v, ctx)
    if (/^[A-Za-z_$][\w$]*$/.test(clave) || clave.startsWith('"')) return `${clave}: ${vj.expr}`
    return `${q(clave)}: ${vj.expr}`
  })
  return `{{ ${pares.join(', ')} }}`
}

function textoJSX(texto, ctx, enPre) {
  // devuelve lista de fragmentos JSX para un nodo de texto (con {{expr}})
  const out = []
  const emite = (t) => {
    if (t === '') return
    const colapsado = enPre ? t : t.replace(/\s+/g, ' ')
    if (colapsado === ' ' || /^ | $/.test(colapsado) || /[{}<>&]/.test(colapsado)) out.push(`{${q(colapsado)}}`)
    else out.push(colapsado)
  }
  let ultimo = 0
  texto.replace(EXPR, (m, p, idx) => {
    emite(texto.slice(ultimo, idx))
    out.push(`{${ruta(p, ctx)}}`)
    ultimo = idx + m.length
    return m
  })
  emite(texto.slice(ultimo))
  return out
}

const SIN_BLANCOS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup', 'select', 'optgroup', 'svg', 'g', 'defs', 'linearGradient', 'radialGradient', 'ul', 'ol', 'dl'])
let contador = 0

function atributos(el, ctx, nombreActual) {
  const tag = el.name
  const attrs = el.attribs
  const salida = []
  const tieneOnInput = 'onInput' in attrs
  const tieneOnChange = 'onChange' in attrs || tieneOnInput
  for (const [nombre, valor] of Object.entries(attrs)) {
    if (nombre.startsWith('hint-')) continue
    let n = ATTR[nombre] ?? ATTR[nombre.toLowerCase()] ?? nombre
    // hifenados de SVG → camelCase (excepto aria-/data-)
    if (n.includes('-') && !n.startsWith('aria-') && !n.startsWith('data-')) n = camel(n)
    if (nombre === 'style') { salida.push(`style=${estiloJSX(valor, ctx)}`); continue }
    if (nombre === 'onInput' && (tag === 'input' || tag === 'textarea')) n = 'onChange'
    if (nombre === 'onInput' && tag === 'select') n = 'onChange'
    if (nombre === 'onInput' && 'onChange' in attrs) continue
    let v = valor
    if (/^on[A-Z]/.test(nombre) || n === 'onChange') {
      const vj = valorJSX(v, ctx)
      salida.push(`${n}={${vj.expr}}`)
      continue
    }
    if ((nombre === 'href' || nombre === 'src' || nombre === 'action') && v.includes('.dc.html')) v = reescribirEnlace(v, nombreActual)
    const vj = valorJSX(v, ctx)
    const esForm = tag === 'input' || tag === 'textarea'
    if (tag === 'option' && nombre === 'selected') { salida.push(`data-sel={${vj.dinamico ? vj.expr + ' || undefined' : 'true'}}`); continue }
    if (esForm && (nombre === 'value' || nombre === 'checked')) {
      if (!vj.dinamico) {
        if (nombre === 'checked') { salida.push('defaultChecked'); continue }
        salida.push(`defaultValue=${vj.expr.startsWith('"') ? vj.expr : '{' + vj.expr + '}'}`); continue
      }
      if (!tieneOnChange) { salida.push(`${nombre === 'value' ? 'defaultValue' : 'defaultChecked'}={${vj.expr}}`); continue }
      salida.push(`${n}={${vj.expr}}`)
      continue
    }
    if (BOOL.has(nombre.toLowerCase()) && !vj.dinamico) { salida.push(n); continue }
    if (NUM.has(n) && !vj.dinamico && /^-?\d+$/.test(v)) { salida.push(`${n}={${v}}`); continue }
    if (vj.dinamico) { salida.push(`${n}={${vj.expr}}`); continue }
    if (/["\\\n{}<>&]/.test(v)) salida.push(`${n}={${q(v)}}`)
    else salida.push(`${n}="${v}"`)
  }
  return salida
}

function nodos(hijos, ctx, nombreActual, padre) {
  const out = []
  const lista = hijos.filter((h) => h.type !== 'comment' && h.type !== 'directive')
  lista.forEach((h, i) => {
    if (h.type === 'text') {
      const enPre = padre === 'pre'
      if (!enPre && /^\s*$/.test(h.data)) {
        if (SIN_BLANCOS.has(padre)) return
        if (i === 0 || i === lista.length - 1) return
        if (h.data.length) out.push('{" "}')
        return
      }
      out.push(...textoJSX(h.data, ctx, enPre))
      return
    }
    if (h.type === 'tag' || h.type === 'script' || h.type === 'style') out.push(elemento(h, ctx, nombreActual))
  })
  return out
}

function envolver(partes) {
  if (partes.length === 1 && partes[0].startsWith('<') && !partes[0].startsWith('<>')) return partes[0]
  return `<>${partes.join('')}</>`
}

function elemento(el, ctx, nombreActual) {
  const tag = el.name
  if (tag === 'sc-if') {
    const v = valorJSX(el.attribs.value ?? '', ctx)
    const cuerpo = nodos(el.children, ctx, nombreActual, 'sc-if')
    if (!cuerpo.length) return ''
    return `{${v.expr} ? (${envolver(cuerpo)}) : null}`
  }
  if (tag === 'sc-for') {
    const lista = valorJSX(el.attribs.list ?? '', ctx)
    const como = el.attribs.as ?? 'item'
    const idx = `i${contador++}`
    const hijoCtx = { ...ctx, locales: new Set([...ctx.locales, como, idx]) }
    const cuerpo = nodos(el.children, hijoCtx, nombreActual, 'sc-for')
    if (!cuerpo.length) return ''
    const un = cuerpo.length === 1 && cuerpo[0].startsWith('<') && !cuerpo[0].startsWith('<>') ? cuerpo[0] : null
    let interior
    if (un) {
      // clave en el propio elemento
      interior = un.replace(/^<([A-Za-z0-9.]+)/, `<$1 key={${idx}}`)
    } else interior = `<Fragment key={${idx}}>${cuerpo.join('')}</Fragment>`
    return `{(${lista.expr} ?? []).map((${como}: any, ${idx}: number) => (${interior}))}`
  }
  if (tag === 'dc-import') {
    const props = []
    for (const [n, v] of Object.entries(el.attribs)) {
      if (n === 'name' || n.startsWith('hint-')) continue
      const vj = valorJSX(v, ctx)
      props.push(`${camel(n)}={${vj.expr}}`)
    }
    ctx.imports.add(el.attribs.name)
    return `<Import${el.attribs.name} ${props.join(' ')} />`
  }
  const nombreJSX = tag === 'sc-raw-select' ? 'RawSelect' : tag
  if (tag === 'sc-raw-select') ctx.usaRawSelect = true
  const attrs = atributos(el, ctx, nombreActual)
  if (VOID.has(tag)) return `<${nombreJSX}${attrs.length ? ' ' + attrs.join(' ') : ''} />`
  if (tag === 'textarea') {
    const txt = el.children.map((c) => c.data ?? '').join('')
    if (txt.trim()) attrs.push(`defaultValue={${valorJSX(txt, ctx).expr}}`)
    return `<${nombreJSX}${attrs.length ? ' ' + attrs.join(' ') : ''} />`
  }
  const hijos = nodos(el.children, ctx, nombreActual, tag === 'pre' ? 'pre' : tag)
  const a = attrs.length ? ' ' + attrs.join(' ') : ''
  if (!hijos.length) return `<${nombreJSX}${a} />`
  return `<${nombreJSX}${a}>${hijos.join('')}</${nombreJSX}>`
}

function tomar(re, s) { const m = s.match(re); return m ? m[1] : '' }

const rutas = []
for (const archivo of archivos) {
  const nombre = archivo.replace('.dc.html', '')
  const src = fs.readFileSync(path.join(dirEntrada, lado, archivo), 'utf8')
  const helmet = tomar(/<helmet>([\s\S]*?)<\/helmet>/, src)
  let plantilla = tomar(/<x-dc>([\s\S]*?)<\/x-dc>/, src).replace(/<helmet>[\s\S]*?<\/helmet>/, '')
  const guion = tomar(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/, src)
  const css = [...helmet.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1].trim()).join('\n')
  // <style> dentro de la plantilla
  const cssExtra = [...plantilla.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1].trim()).join('\n')
  plantilla = plantilla.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
  const hojas = [...src.slice(0, src.indexOf('<x-dc>')).matchAll(/href="\.\/(vk-[a-z]+|velo)\.css"/g)].map((m) => m[1])
  const doc = parseDocument(plantilla, { lowerCaseTags: false, lowerCaseAttributeNames: false, recognizeSelfClosing: true, decodeEntities: true })
  const ctx = { locales: new Set(), raices: new Set(), imports: new Set(), usaRawSelect: false }
  const cuerpo = nodos(doc.children, ctx, nombre, 'raiz')
  const jsx = envolver(cuerpo)
  const usaFragment = jsx.includes('<Fragment')
  const forzado = tomar(/<html[^>]*data-vk-force-theme="([^"]+)"/, src)
  const titulo = canvas.boards[archivo]?.title ?? nombre
  const hojasOrden = ['vk-tokens', 'vk-components', 'vk-ops', 'vk-bpo', 'velo'].filter((h) => hojas.includes(h))

  // lógica
  let logica = guion.trim()
  logica = reescribirEnlace(logica, nombre)
  if (!/class Component extends DCLogic/.test(logica)) throw new Error('sin clase Component: ' + archivo)
  const raices = [...ctx.raices].sort()
  const imports = [
    `import { useDC } from '@/comp/dc'`,
    `import EstilosPantalla from '@/comp/EstilosPantalla'`,
    ...(forzado ? [`import { useAtributoHtml } from '@/comp/useAtributoHtml'`] : []),
    ...(ctx.usaRawSelect ? [`import RawSelect from '@/comp/RawSelect'`] : []),
    ...(usaFragment ? [`import { Fragment } from 'react'`] : []),
    `import Component from './${nombre}.logica'`,
    ...hojasOrden.map((h) => `import ${camel('h-' + h)} from '@/estilos/${h === 'velo' ? lado + '/velo' : h}.css?inline'`),
    ...(css || cssExtra ? [`import css from './${nombre}.css?inline'`] : []),
    ...[...ctx.imports].map((n) => `import Import${n} from './${n}'`),
  ]
  const hojasConst = `const hojas = [${hojasOrden.map((h) => camel('h-' + h)).join(', ')}]`
  const tsx = `// Origen: ${archivo} (${titulo})
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./${nombre}.logica.ts
${imports.join('\n')}

${hojasConst}

export default function ${nombre}(props: any) {
  const dc_ = useDC(Component, props)
${forzado ? `  useAtributoHtml('data-vk-force-theme', '${forzado}')\n` : ''}${raices.length ? `  const { ${raices.join(', ')} } = dc_\n` : ''}  return (
    <>
      <EstilosPantalla hojas={hojas}${css || cssExtra ? ' css={css}' : ''} />
      ${jsx}
    </>
  )
}
`
  fs.writeFileSync(path.join(salida, nombre + '.tsx'), blob(tsx, nombre))
  fs.writeFileSync(path.join(salida, nombre + '.logica.ts'), blob(`// @ts-nocheck
// Origen: ${archivo} · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

${logica.replace(/class Component extends DCLogic/, 'class Component extends DCLogic')}

export default Component
`, nombre))
  if (css || cssExtra) fs.writeFileSync(path.join(salida, nombre + '.css'), blob((css + '\n' + cssExtra).trim() + '\n', nombre))
  rutas.push({ lado, nombre, slug: nombre.toLowerCase(), titulo, orden: canvas.order.indexOf(archivo) })
}
fs.writeFileSync(path.join(raiz, `scripts/.rutas-${lado}.json`), JSON.stringify({ rutas, anotaciones }, null, 2))
console.log(lado, rutas.length, 'pantallas;', anotaciones.length, 'anotaciones')
