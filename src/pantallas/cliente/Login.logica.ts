// @ts-nocheck
// Origen: Login.dc.html · lógica heredada tal cual (clase Component). Fase 2 la reemplaza por lecturas de src/varenne.
import { DCLogic } from '@/comp/dc'

class Component extends DCLogic {
  constructor(props) {
    super(props)
    this.state = { step: 'cred', email: '', pw: '', code: '', show: false, err: '' }
  }
  renderVals() {
    const self = this,
      s = this.state
    const nm = (s.email.split('@')[0] || '').split(/[._-]/)[0]
    const first = nm ? nm.charAt(0).toUpperCase() + nm.slice(1) : 'bienvenida'
    const masked = s.email
      ? s.email.charAt(0) + '•••@' + (s.email.split('@')[1] || '')
      : 'tu correo'
    return {
      isCred: s.step === 'cred',
      isCode: s.step === 'code',
      isDone: s.step === 'done',
      email: s.email,
      pw: s.pw,
      code: s.code,
      hasErr: !!s.err,
      err: s.err,
      firstName: first,
      maskEmail: masked,
      showLabel: s.show ? 'Ocultar contraseña' : 'Mostrar contraseña',
      showStr: String(s.show),
      pwType: s.show ? 'text' : 'password',
      onEmail: function (e) {
        self.setState({ email: e.target.value, err: '' })
      },
      onPw: function (e) {
        self.setState({ pw: e.target.value, err: '' })
      },
      onCode: function (e) {
        self.setState({ code: e.target.value.replace(/\D/g, '').slice(0, 6), err: '' })
      },
      toggleShow: function () {
        // El tipo del campo sale del estado (pwType), así no se pierde al escribir.
        self.setState({ show: !s.show })
      },
      submit: function (e) {
        if (e && e.preventDefault) e.preventDefault()
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.email))
          return self.setState({
            err: 'Escribe un correo válido, como nombre@familia.cl.',
          })
        if (s.pw.length < 8)
          return self.setState({
            err: 'La contraseña no coincide. Revisa mayúsculas y vuelve a intentarlo; tras 5 intentos se bloquea 15 minutos.',
          })
        self.setState({ step: 'code', err: '' })
      },
      sso: function () {
        self.setState({ step: 'code', email: s.email || 'cliente@familia.cl', err: '' })
      },
      verify: function () {
        if (s.code.length !== 6)
          return self.setState({ err: 'El código tiene 6 dígitos. Revisa el que te llegó.' })
        // Sin sesión real: al verificar se entra directo a Insights (decisión: el login lleva a Insights).
        window.location.assign(import.meta.env.BASE_URL + 'cliente/insights')
      },
      back: function () {
        self.setState({ step: 'cred', code: '', err: '' })
      },
    }
  }
}

export default Component
