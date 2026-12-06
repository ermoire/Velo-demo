// @ts-nocheck
// Lógica de Mensajes. Los datos salen de ./Preguntas.datos.ts (JSON propio, coherente con Quillay) y lo hecho en
// la sesión llega por props (ver ./Preguntas.sesion.ts y docs/ACCIONES.md):
// - enviados: mensajes que escribiste en cada canal (familia, interno o nuevo), con «Deshacer».
// - respuestas: preguntas de varenne respondidas desde la tarjeta del canal (clave compartida RESPUESTAS_PREGUNTAS,
//   la misma de /cliente/clivalidar: lo respondido en un lado se ve respondido en el otro).
// - nuevos: canales internos creados con «Nuevo canal»; autos: interruptores de las automatizaciones.
import { DCLogic } from '@/comp/dc'
import { RESPUESTAS_PREGUNTAS, haceCuanto } from '@/comp/sesion'
import { USUARIO_ID, usuarioBarra } from '@/datos/vistas-barra'
import { preguntasFirma } from '@/datos/vistas-cliente-extra'
import { CORTE, patrimonioFamilia } from '@/datos/vistas'
import { fecha, millones } from '@/varenne/formato'
import { nombrePersona } from '@/varenne/lectura'
import {
  CANALES,
  INTERNOS,
  AUTOMATIZACIONES,
  COLOR_TINTE,
  ICONOS,
  USUARIO_INICIALES,
  PERIODO_ENVIOS,
  nombreCanal,
} from './Preguntas.datos'
import {
  AUTOMATIZACIONES_SESION,
  CANALES_NUEVOS,
  MENSAJES_ENVIADOS,
  automatizacionActiva,
  nombreCanalInterno,
  pendientesCanal,
  ultimoDelCanal,
} from './Preguntas.sesion'

const ID_INTERNO = 'int:'
const ID_NUEVO = 'nuevo:'

/** Abre el selector de archivos del navegador y entrega el nombre del archivo elegido. */
function elegirArchivo(alElegir) {
  const input = document.createElement('input')
  input.type = 'file'
  input.style.display = 'none'
  input.addEventListener('change', function () {
    const f = input.files && input.files[0]
    if (f) alElegir(f.name)
    input.remove()
  })
  document.body.appendChild(input)
  input.click()
}

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = {
      tab: 'canales',
      ch: CANALES[0].id,
      draft: '',
      adj: '',
      errDraft: false,
      // Tarjeta de pregunta que se está respondiendo con texto (tipo «Aclarar»).
      cardAns: '',
      cardTxt: '',
      cardErr: false,
      // Formulario «Nuevo canal».
      nuevo: false,
      nuevoTxt: '',
      nuevoErr: '',
    }
  }
  /** Canal elegido, resuelto entre familias, internos de los datos y canales creados en la sesión. */
  canal() {
    const s = this.state,
      nuevos = this.props.nuevos || {}
    const fam = CANALES.find((c) => c.id === s.ch)
    if (fam) return { tipo: 'familia', id: fam.id, fam }
    if (s.ch.startsWith(ID_INTERNO)) {
      const n = INTERNOS.find((x) => ID_INTERNO + x.nombre === s.ch)
      if (n) return { tipo: 'interno', id: s.ch, nombre: n.nombre, meta: n.meta, mensajes: n.mensajes }
    }
    const nv = nuevos[s.ch]
    if (nv)
      return {
        tipo: 'interno',
        id: s.ch,
        nombre: nv.nombre,
        meta: 'Canal interno · lo creaste ' + haceCuanto(nv.en, this.props.ahora),
        mensajes: [
          { dia: 'Hoy' },
          {
            quien: 'varenne',
            iniciales: 'v',
            tinte: 'neutro',
            hora: haceCuanto(nv.en, this.props.ahora),
            texto: 'Creaste el canal #' + nv.nombre + '. Lo ven tu equipo y el equipo de varenne; escribe el primer mensaje.',
          },
        ],
        nuevoEn: nv.en,
      }
    // El canal elegido ya no existe (p. ej. se deshizo su creación): vuelve al primero.
    return { tipo: 'familia', id: CANALES[0].id, fam: CANALES[0] }
  }
  responder(codigo, texto) {
    RESPUESTAS_PREGUNTAS.hacer(
      codigo,
      { texto: texto, personaId: USUARIO_ID, en: Date.now() },
      'Respuesta enviada a varenne · ' + codigo,
      {
        detalle: 'Un analista la revisa antes de cerrar.',
        textoDeshecho: 'Respuesta retirada · ' + codigo + ' vuelve a esperar tu respuesta',
      },
    )
    this.setState({ cardAns: '', cardTxt: '', cardErr: false })
  }
  renderVals() {
    const s = this.state
    const self = this
    const p = this.props
    const respuestas = p.respuestas || {},
      enviados = p.enviados || {},
      nuevos = p.nuevos || {},
      autosSesion = p.autos || {},
      ahora = p.ahora || Date.now()
    const yo = usuarioBarra()
    const tipos = {}
    preguntasFirma().forEach(function (q) {
      tipos[q.codigo] = q.tipo
    })
    const C = this.canal()
    const nombreDe = (c) => (c.tipo === 'familia' ? nombreCanal(c.fam) : '#' + c.nombre)
    const col = (t) => COLOR_TINTE[t] || COLOR_TINTE.neutro
    const msg = (m, extra) => {
      const c = col(m.tinte)
      return Object.assign(
        {
          isDay: false,
          isMsg: true,
          cls: m.auto ? 'auto' : '',
          who: m.quien,
          ini: m.iniciales,
          tint: c.fondo,
          ink: c.tinta,
          auto: !!m.auto,
          rule: m.regla,
          at: m.hora,
          text: m.texto,
          hasCard: false,
          card: null,
          hasDone: false,
          done: null,
          hasAtt: !!m.adjunto,
          att: m.adjunto,
        },
        extra || {},
      )
    }
    const base = C.tipo === 'familia' ? C.fam.mensajes : C.mensajes
    const feed = base.map((m) => {
      if (m.dia) return { isDay: true, isMsg: false, day: m.dia }
      if (!m.tarjeta) return msg(m)
      const k = m.tarjeta.codigo,
        r = respuestas[k],
        tipo = tipos[k]
      if (r) {
        const quien = r.personaId === USUARIO_ID ? 'Tú respondiste' : nombrePersona(r.personaId) + ' respondió'
        return msg(m, {
          hasDone: true,
          done: {
            t: m.tarjeta.titulo,
            s: 'Respondida · varenne la revisa',
            who: quien + ' · ' + haceCuanto(r.en, ahora),
            body: r.texto,
          },
        })
      }
      const abierta = s.cardAns === k
      return msg(m, {
        hasCard: true,
        card: {
          t: m.tarjeta.titulo,
          s: m.tarjeta.detalle,
          cta: m.tarjeta.boton,
          attCta: tipo === 'Revisar' ? 'Adjuntar otro archivo' : 'Adjuntar instrucción',
          ok: function () {
            if (tipo === 'Confirmar') self.responder(k, 'Sí, confirmo')
            else if (tipo === 'Revisar')
              elegirArchivo(function (n) {
                self.responder(k, 'Adjunto: ' + n)
              })
            else self.setState({ cardAns: abierta ? '' : k, cardTxt: '', cardErr: false })
          },
          att: function () {
            elegirArchivo(function (n) {
              self.responder(k, 'Adjunto: ' + n)
            })
          },
          open: abierta,
          txt: abierta ? s.cardTxt : '',
          err: abierta && s.cardErr,
          errStr: String(abierta && s.cardErr),
          onTxt: function (e) {
            self.setState({ cardTxt: e.target.value, cardErr: false })
          },
          send: function () {
            const t = (self.state.cardTxt || '').trim()
            if (!t) {
              self.setState({ cardErr: true })
              return
            }
            self.responder(k, t)
          },
          cancel: function () {
            self.setState({ cardAns: '', cardTxt: '', cardErr: false })
          },
        },
      })
    })
    const mios = enviados[C.id] || []
    if (mios.length) feed.push({ isDay: true, isMsg: false, day: 'Hoy' })
    mios.forEach(function (m) {
      feed.push(
        msg({
          quien: yo.nombre,
          iniciales: USUARIO_INICIALES,
          tinte: 'acento',
          hora: haceCuanto(m.en, ahora),
          texto: m.texto,
          adjunto: m.adjunto,
        }),
      )
    })
    // Participantes: tú, quienes escribieron en el canal (tu equipo y el de varenne), la familia y varenne.
    const equipo = [
      ...new Set(
        base
          .filter((m) => !m.dia && m.iniciales !== 'v' && m.iniciales !== USUARIO_INICIALES)
          .filter((m) => C.tipo !== 'familia' || m.tinte === 'acento')
          .map((m) => m.iniciales),
      ),
    ]
    const corto = (t) => (t.length > 60 ? t.slice(0, 59).trimEnd() + '…' : t)
    const famTint = C.tipo === 'familia' ? col(C.fam.tinte) : col('neutro')
    const nombreCh = nombreDe(C)
    const internos = INTERNOS.map((n) => ({ id: ID_INTERNO + n.nombre, nombre: n.nombre, ultimo: n.ultimo })).concat(
      Object.keys(nuevos)
        .sort((a, b) => nuevos[a].en - nuevos[b].en)
        .map((id) => ({ id, nombre: nuevos[id].nombre, ultimo: 'Canal nuevo · ' + haceCuanto(nuevos[id].en, ahora) })),
    )
    const quienCorto = yo.nombre.split(' ')[0]
    const cifra = function () {
      if (C.tipo !== 'familia') return ''
      const xs = patrimonioFamilia(C.fam.familiaId)
      if (!xs.length) return ''
      return (
        'Patrimonio de la ' +
        nombreCh +
        ' al ' +
        fecha(CORTE) +
        ': ' +
        xs.map((x) => millones(x.valor, x.moneda)).join(' y ') +
        '.'
      )
    }
    return {
      tCanales: String(s.tab === 'canales'),
      tAuto: String(s.tab === 'auto'),
      goCanales: () => self.setState({ tab: 'canales' }),
      goAuto: () => self.setState({ tab: 'auto' }),
      showCanales: s.tab === 'canales',
      showAuto: s.tab === 'auto',
      chans: CANALES.map((c) => {
        const t = col(c.tinte),
          n = pendientesCanal(c, respuestas)
        return {
          name: nombreCanal(c),
          ini: c.iniciales,
          tint: t.fondo,
          ink: t.tinta,
          last: ultimoDelCanal(c.ultimo, enviados[c.id], quienCorto),
          cnt: n ? String(n) : '·',
          cntCls: n ? '' : 'off',
          onStr: String(c.id === C.id),
          pick: () => self.setState({ ch: c.id, tab: 'canales', cardAns: '' }),
        }
      }),
      internos: internos.map((n) => ({
        name: n.nombre,
        last: ultimoDelCanal(n.ultimo, enviados[n.id], quienCorto),
        onStr: String(n.id === C.id),
        pick: () => self.setState({ ch: n.id, tab: 'canales', cardAns: '' }),
      })),
      // «Nuevo canal»: canal interno de tu equipo con varenne, con su propio hilo.
      nuevo: s.nuevo,
      nuevoTxt: s.nuevoTxt,
      nuevoErr: s.nuevoErr,
      hasNuevoErr: !!s.nuevoErr,
      abrirNuevo: () => self.setState({ nuevo: !s.nuevo, nuevoTxt: '', nuevoErr: '' }),
      onNuevo: (e) => self.setState({ nuevoTxt: e.target.value, nuevoErr: '' }),
      crearNuevo: (e) => {
        if (e) e.preventDefault()
        const nombre = nombreCanalInterno(self.state.nuevoTxt)
        if (!nombre) {
          self.setState({ nuevoErr: 'Escribe un nombre para el canal.' })
          return
        }
        if (INTERNOS.some((n) => n.nombre === nombre) || nuevos[ID_NUEVO + nombre]) {
          self.setState({ nuevoErr: 'Ya hay un canal #' + nombre + '.' })
          return
        }
        CANALES_NUEVOS.hacer(ID_NUEVO + nombre, { nombre: nombre, en: Date.now() }, 'Canal #' + nombre + ' creado', {
          detalle: 'Canal interno de tu equipo con varenne.',
          textoDeshecho: 'Canal #' + nombre + ' eliminado',
        })
        self.setState({ ch: ID_NUEVO + nombre, tab: 'canales', nuevo: false, nuevoTxt: '', nuevoErr: '' })
      },
      ch: {
        name: nombreCh,
        esFamilia: C.tipo === 'familia',
        ini: C.tipo === 'familia' ? C.fam.iniciales : '#',
        tint: famTint.fondo,
        ink: famTint.tinta,
        meta: C.tipo === 'familia' ? C.fam.meta : C.meta,
        msgs: feed,
        equipo,
        placeholder:
          C.tipo === 'familia'
            ? 'Escribe a ' + nombreCh + ' · la familia lo ve en su portal y por correo'
            : 'Escribe en ' + nombreCh + ' · lo ven tu equipo y varenne',
      },
      periodo: PERIODO_ENVIOS,
      draft: s.draft,
      onDraft: (e) => self.setState({ draft: e.target.value, errDraft: false }),
      errDraft: s.errDraft,
      errDraftStr: String(s.errDraft),
      adj: s.adj,
      hasAdj: !!s.adj,
      adjuntar: () =>
        elegirArchivo(function (n) {
          self.setState({ adj: n, errDraft: false })
        }),
      quitarAdj: () => self.setState({ adj: '' }),
      puedeCifra: C.tipo === 'familia' && !!cifra(),
      insertarCifra: () => {
        const t = cifra()
        if (!t) return
        const d = self.state.draft
        self.setState({ draft: d ? d.replace(/\s*$/, ' ') + t : t, errDraft: false })
      },
      send: (e) => {
        e.preventDefault()
        const t = (self.state.draft || '').trim(),
          a = self.state.adj
        if (!t && !a) {
          self.setState({ errDraft: true })
          return
        }
        const antes = MENSAJES_ENVIADOS.get(C.id) || []
        const nuevo = a ? { texto: t, adjunto: a, en: Date.now() } : { texto: t, en: Date.now() }
        MENSAJES_ENVIADOS.hacer(C.id, antes.concat([nuevo]), 'Mensaje enviado a ' + nombreCh, {
          detalle: t ? corto(t) : 'Adjunto: ' + a,
          textoDeshecho: 'Mensaje retirado de ' + nombreCh,
        })
        self.setState({ draft: '', adj: '', errDraft: false })
      },
      autos: AUTOMATIZACIONES.map((a) => {
        const c = col(a.tinte),
          on = automatizacionActiva(a, autosSesion)
        const fams = a.familias === 'apagado' ? 'todas las familias' : a.familias
        return {
          title: a.titulo,
          desc: a.descripcion,
          when: a.cuando,
          what: a.que,
          how: a.como,
          n: a.envios,
          fams: on ? fams : 'apagado',
          tint: c.fondo,
          ink: c.tinta,
          dot: a.tinte,
          path: ICONOS[a.icono],
          onStr: String(on),
          toggle: () =>
            AUTOMATIZACIONES_SESION.hacer(
              a.id,
              !on,
              (on ? 'Automatización apagada · ' : 'Automatización encendida · ') + a.titulo,
              {
                detalle: on
                  ? 'No sale nada más hacia las familias hasta que la enciendas.'
                  : 'Sale hacia ' + fams + ' por ' + a.como + '.',
                textoDeshecho: (on ? 'Automatización encendida otra vez · ' : 'Automatización apagada otra vez · ') + a.titulo,
              },
            ),
        }
      }),
    }
  }
}

export default Component
