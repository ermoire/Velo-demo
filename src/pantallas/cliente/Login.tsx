// Origen: Login.dc.html (Acceso · portal de clientes)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Login.logica.ts
import { useDC } from '@/comp/dc'
import { avisarAccion } from '@/comp/Aviso'
import EstilosPantalla from '@/comp/EstilosPantalla'
import { useAtributoHtml } from '@/comp/useAtributoHtml'
import Component from './Login.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVelo from '@/estilos/cliente/velo.css?inline'
import css from './Login.css?inline'

const hojas = [hVkTokens, hVkComponents, hVelo]

export default function Login(props: any) {
  const dc_ = useDC(Component, props)
  useAtributoHtml('data-vk-force-theme', 'grafito')
  const {
    back,
    code,
    email,
    err,
    firstName,
    hasErr,
    isCode,
    isCred,
    isDone,
    maskEmail,
    onCode,
    onEmail,
    onPw,
    pw,
    showLabel,
    showStr,
    submit,
    toggleShow,
    verify,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
        <div className="lg lg-cli">
          <main className="lg-main">
            <a className="lg-logo" href="#" aria-label="varenne">
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
            </a>
            {isCred ? (
              <form className="lg-step" onSubmit={submit} noValidate>
                <div className="lg-h">
                  <h1>Entra a tu portal</h1>
                  <p>Tu patrimonio, tus carteras y tus cartolas, al día.</p>
                  <p className="mini lg-demo">
                    Instancia de demo: cualquier correo, una contraseña de 8 caracteres o más y
                    cualquier código de 6 dígitos.
                  </p>
                </div>
                <div className="lg-f">
                  <label htmlFor="em">Correo</label>
                  <div className="lg-i">
                    <input
                      id="em"
                      type="email"
                      value={email}
                      onChange={onEmail}
                      placeholder="nombre@familia.cl"
                      autoComplete="username"
                      spellCheck="false"
                    />
                  </div>
                </div>
                <div className="lg-f">
                  <label htmlFor="pw">Contraseña</label>
                  <div className="lg-i">
                    <input
                      id="pw"
                      type="password"
                      value={pw}
                      onChange={onPw}
                      placeholder="Tu contraseña"
                      autoComplete="current-password"
                      spellCheck="false"
                    />
                    <button
                      type="button"
                      className="lg-eye"
                      onClick={toggleShow}
                      aria-label={showLabel}
                      aria-pressed={showStr}
                    >
                      <svg
                        viewBox="0 0 20 20"
                        width="18"
                        height="18"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z" />
                        <circle cx="10" cy="10" r="2.3" />
                      </svg>
                    </button>
                  </div>
                </div>
                {hasErr ? (
                  <div className="lg-err" role="alert">
                    <i className="x-dot" style={{ background: 'var(--p-st-err)' }} />
                    <span>{err}</span>
                  </div>
                ) : null}
                <div className="lg-row">
                  <label className="lg-ck">
                    <input type="checkbox" defaultChecked />
                    <span>Recordarme en este equipo</span>
                  </label>
                  <button className="lg-lnk" type="button" onClick={avisarAccion}>
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <button className="btn btn-primary lg-b" type="submit">
                  Entrar
                </button>
                <div className="lg-or">
                  <span>o</span>
                </div>
                <button className="btn btn-secondary lg-b" type="button" onClick={avisarAccion}>
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M18 10.2c0-.6-.1-1.1-.2-1.6H10v3h4.5a3.9 3.9 0 0 1-1.7 2.5v2h2.7c1.6-1.5 2.5-3.600 2.500-5.900z"
                    />
                    <path
                      fill="#34A853"
                      d="M10 18c2.300 0 4.200-.8 5.500-2.100l-2.700-2c-.7.500-1.700.8-2.800.8-2.100 0-3.900-1.400-4.600-3.400H2.600v2.100A8 8 0 0 0 10 18z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.400 11.300a4.800 4.800 0 0 1 0-3V6.200H2.600a8 8 0 0 0 0 7.200z"
                    />
                    <path
                      fill="#EA4335"
                      d="M10 5.300c1.200 0 2.200.4 3.100 1.200l2.300-2.300A8 8 0 0 0 2.600 6.200l2.800 2.100C6.100 6.700 7.900 5.300 10 5.300z"
                    />
                  </svg>
                  Continuar con Google
                </button>
                <button className="btn btn-secondary lg-b" type="button" onClick={avisarAccion}>
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                    <path fill="#F25022" d="M2 2h7.500v7.500H2z" />
                    <path fill="#7FBA00" d="M10.500 2H18v7.500h-7.500z" />
                    <path fill="#00A4EF" d="M2 10.500h7.500V18H2z" />
                    <path fill="#FFB900" d="M10.500 10.500H18V18h-7.500z" />
                  </svg>
                  Continuar con Microsoft
                </button>
                <p className="mini lg-fn">
                  ¿Primera vez? Tu banquero te envía una invitación por correo. Sin invitación no
                  hay acceso.
                </p>
              </form>
            ) : null}
            {isCode ? (
              <div className="lg-step">
                <div className="lg-h">
                  <h1>Revisa tu correo</h1>
                  <p>
                    {'Te enviamos un código de 6 dígitos a '}
                    <b>{maskEmail}</b>. Vence en 10 minutos.
                  </p>
                  <p className="mini lg-demo">
                    Instancia de demo: cualquier correo, una contraseña de 8 caracteres o más y
                    cualquier código de 6 dígitos.
                  </p>
                </div>
                <div className="lg-f">
                  <label htmlFor="code">Código de 6 dígitos</label>
                  <div className="lg-i">
                    <input
                      id="code"
                      type="text"
                      value={code}
                      onChange={onCode}
                      placeholder="000000"
                      autoComplete="one-time-code"
                      spellCheck="false"
                    />
                  </div>
                </div>
                {hasErr ? (
                  <div className="lg-err" role="alert">
                    <i className="x-dot" style={{ background: 'var(--p-st-err)' }} />
                    <span>{err}</span>
                  </div>
                ) : null}
                <button className="btn btn-primary lg-b" type="button" onClick={verify}>
                  Verificar y entrar
                </button>
                <div className="lg-row">
                  <button className="lg-lnk" type="button" onClick={back}>
                    ‹ Volver
                  </button>
                  <span className="mini">
                    {'¿No llegó? Revisa spam o '}
                    <button className="lg-lnk" type="button" onClick={avisarAccion}>
                      reenvía el código
                    </button>
                  </span>
                </div>
              </div>
            ) : null}
            {isDone ? (
              <div className="lg-step">
                <div className="lg-h">
                  <h1>
                    {'Listo, '}
                    {firstName}.
                  </h1>
                  <p>Entrando a tu portal con el último cierre publicado.</p>
                </div>
                <a className="btn btn-primary lg-b" href="/cliente/insights">
                  Continuar
                </a>
                <button className="lg-lnk" type="button" onClick={back}>
                  ‹ Salir
                </button>
              </div>
            ) : null}
            <footer className="lg-ft">
              <span>© 2026 varenne</span>
              <a href="#">Privacidad</a>
              <a href="#">Términos</a>
              <a href="#">Ayuda</a>
            </footer>
          </main>
          <aside
            className="lg-ph"
            style={{
              backgroundImage:
                'linear-gradient(180deg,rgba(11,11,12,.05),rgba(11,11,12,.62)),url(' + import.meta.env.BASE_URL + 'recursos/foto-home.jpg)',
            }}
          >
            <div className="lg-q">
              <span className="lg-tag">Portal de clientes</span>
              <p>
                Cada cartola sale con su precio, su origen y su hora. Si algo no cuadra, lo ves
                antes que nadie.
              </p>
              <div className="lg-st">
                <i className="x-dot" style={{ background: 'var(--p-n-0)' }} />
                Cierre de agosto publicado el 10 sep · septiembre en curso
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
