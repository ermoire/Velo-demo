// Origen: Login.dc.html (Acceso · consola del equipo)
// Generado por scripts/convertir-dc.mjs a partir del .dc.html publicado; la lógica está en ./Login.logica.ts
import { useDC } from '@/comp/dc'
import EstilosPantalla from '@/comp/EstilosPantalla'
import Component from './Login.logica'
import hVkTokens from '@/estilos/vk-tokens.css?inline'
import hVkComponents from '@/estilos/vk-components.css?inline'
import hVkOps from '@/estilos/vk-ops.css?inline'
import hVkBpo from '@/estilos/vk-bpo.css?inline'
import hVelo from '@/estilos/bpo/velo.css?inline'
import css from './Login.css?inline'

const hojas = [hVkTokens, hVkComponents, hVkOps, hVkBpo, hVelo]

export default function Login(props: any) {
  const dc_ = useDC(Component, props)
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
    onCode,
    onEmail,
    onPw,
    pw,
    showLabel,
    showStr,
    sso,
    submit,
    toggleShow,
    verify,
  } = dc_
  return (
    <>
      <EstilosPantalla hojas={hojas} css={css} />
      <div className="shell">
        <div className="lg lg-bpo">
          <header className="lg-top">
            <a className="lg-logo" href="#" aria-label="varenne">
              <img src={import.meta.env.BASE_URL + 'recursos/wordmark-negro.svg'} alt="varenne" />
            </a>
            <span className="mini">Operación y BPO</span>
          </header>
          <main className="lg-card">
            {isCred ? (
              <div className="lg-step">
                <div className="lg-h">
                  <span className="x-pill env">
                    <i className="x-dot" style={{ background: 'var(--p-ac-menta)' }} />
                    Instancia de demo · datos de ejemplo
                  </span>
                  <h1>Consola del equipo</h1>
                  <p>Solo equipo varenne y BPO autorizado. Cada ingreso queda registrado.</p>
                  <p className="mini lg-demo">
                    Instancia de demo: cualquier correo, una contraseña de 8 caracteres o más y
                    cualquier código de 6 dígitos.
                  </p>
                </div>
                <button className="btn btn-primary lg-b" type="button" onClick={sso}>
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                    <path fill="#F25022" d="M2 2h7.500v7.500H2z" />
                    <path fill="#7FBA00" d="M10.500 2H18v7.500h-7.500z" />
                    <path fill="#00A4EF" d="M2 10.500h7.500V18H2z" />
                    <path fill="#FFB900" d="M10.500 10.500H18V18h-7.500z" />
                  </svg>
                  Continuar con Microsoft Entra
                </button>
                <button className="btn btn-secondary lg-b" type="button" onClick={sso}>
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
                  Continuar con Google Workspace
                </button>
                <div className="lg-or">
                  <span>o con correo de la firma</span>
                </div>
                <form className="lg-sub" onSubmit={submit} noValidate>
                  <div className="lg-f">
                    <label htmlFor="em">Correo de la firma</label>
                    <div className="lg-i">
                      <input
                        id="em"
                        type="email"
                        value={email}
                        onChange={onEmail}
                        placeholder="nombre@varenne.cl"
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
                  <button className="btn btn-secondary lg-b" type="submit">
                    Entrar con correo
                  </button>
                </form>
                <p className="mini lg-fn">
                  ¿Sin acceso? Pídelo a tu líder de operación. Si cambió tu equipo o tu rol, el
                  acceso se revisa antes de activarlo.
                </p>
              </div>
            ) : null}
            {isCode ? (
              <div className="lg-step">
                <div className="lg-h">
                  <h1>Segundo factor</h1>
                  <p>
                    Ingresa el código de tu app autenticadora o usa tu llave de seguridad. Tu sesión
                    queda ligada a este equipo.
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
                <button className="btn btn-secondary lg-b" type="button" onClick={verify}>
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
                    <circle cx="7" cy="12" r="3.500" />
                    <path d="M9.500 9.500L16 3m-2.500 2.500L16 8m-4-1.500l1.500 1.500" />
                  </svg>
                  Usar llave de seguridad
                </button>
                <div className="lg-row">
                  <button className="lg-lnk" type="button" onClick={back}>
                    ‹ Volver
                  </button>
                  <span className="mini">Código de recuperación: pídelo a tu administrador</span>
                </div>
              </div>
            ) : null}
            {isDone ? (
              <div className="lg-step">
                <div className="lg-h">
                  <h1>
                    {'Sesión iniciada, '}
                    {firstName}.
                  </h1>
                  <p>Entrando a Mi día. Tu sesión vence en 8 horas o al cerrar el navegador.</p>
                </div>
                <a className="btn btn-primary lg-b" href="/bpo/main">
                  Continuar
                </a>
                <button className="lg-lnk" type="button" onClick={back}>
                  ‹ Salir
                </button>
              </div>
            ) : null}
          </main>
          <footer className="lg-stat">
            <div>
              <i className="x-dot" style={{ background: 'var(--p-d-2)' }} />
              <b>Cierre de hoy</b>
              <span>en curso · paso 6 de 7</span>
            </div>
            <div>
              <i className="x-dot" style={{ background: 'var(--p-d-2)' }} />
              <b>Custodios</b>
              <span>51 de 54 cartolas recibidas</span>
            </div>
            <div>
              <i className="x-dot" style={{ background: 'var(--p-d-2)' }} />
              <b>Servicios</b>
              <span>4 de 4 operando</span>
            </div>
          </footer>
        </div>
      </div>
    </>
  )
}
