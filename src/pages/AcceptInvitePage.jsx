import { motion } from 'framer-motion';
import { Check, Circle, Mail, User, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
  acceptInviteRequest,
  getInvitePreviewRequest,
} from '../api/invitationsApi';
import { mensajeDeError } from '../utils/apiError';
import {
  contrasenaValida,
  evaluarReglasContrasena,
} from '../utils/passwordRules';
import ErrorText from '../Components/ErrorText';
import { fieldClasses } from '../Components/atoms/fieldClasses';

const CLAVE_INVITACION_PENDIENTE = 'rh:pending-invite';

/**
 * Pantalla pública del link de invitación (`/invite/:token`). Dos caminos,
 * según si el correo invitado ya tenía cuenta:
 *
 * - Sin cuenta: registro simplificado (nombre + contraseña, correo fijo) que
 *   crea la cuenta directo en esa empresa — mismo patrón que `Register`, que
 *   tampoco abre sesión sola: siempre se entra por `/login` después.
 * - Con cuenta: hay que probar que es suya iniciando sesión primero. El
 *   token queda en `sessionStorage` y `SelectCompanyPage` lo consume apenas
 *   la sesión esté lista (ahí es donde cae cualquier login).
 */
const AcceptInvitePage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [cargando, setCargando] = useState(true);
  const [preview, setPreview] = useState(null); // { email, companyName, accountExists }
  const [errorPreview, setErrorPreview] = useState('');

  const [firstName, setFirstName] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const reglas = evaluarReglasContrasena(password);
  const contrasenaOk = contrasenaValida(password);

  useEffect(() => {
    getInvitePreviewRequest(token)
      .then(({ data }) => setPreview(data))
      .catch((err) =>
        setErrorPreview(
          mensajeDeError(err, 'Esta invitación no existe o ya no está vigente.')
        )
      )
      .finally(() => setCargando(false));
  }, [token]);

  const irAIniciarSesion = () => {
    sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, token);
    navigate('/login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!contrasenaOk) return;
    setError('');
    setEnviando(true);
    try {
      await acceptInviteRequest({ token, firstName, password });
      toast.success('Cuenta creada. Ya puedes iniciar sesión.');
      navigate('/login');
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudo aceptar la invitación.'));
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-2xl border border-stroke-soft bg-surface p-8 text-ink shadow-lg"
      >
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <UserPlus size={40} className="text-brand" />
          </div>
          <h3 className="text-2xl font-semibold">Invitación</h3>
        </div>

        {cargando && (
          <p className="text-center text-sm text-ink-muted">Verificando invitación…</p>
        )}

        {!cargando && errorPreview && (
          <div className="text-center space-y-4">
            <p className="text-sm text-red-600">{errorPreview}</p>
            <NavLink
              to="/login"
              className="inline-block text-sm font-medium text-brand hover:underline"
            >
              Ir a iniciar sesión
            </NavLink>
          </div>
        )}

        {!cargando && preview && (
          <>
            <p className="mb-6 text-center text-sm text-ink-secondary">
              Te invitaron a unirte a{' '}
              <span className="font-semibold text-ink">{preview.companyName}</span>{' '}
              con el correo <span className="font-semibold text-ink">{preview.email}</span>.
            </p>

            {error && <ErrorText>{error}</ErrorText>}

            {preview.accountExists ? (
              <div className="space-y-4">
                <p className="text-center text-sm text-ink-secondary">
                  Ya tienes una cuenta con este correo. Inicia sesión para unirte.
                </p>
                <button
                  type="button"
                  onClick={irAIniciarSesion}
                  className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white py-2 rounded-md font-medium transition"
                >
                  Iniciar sesión y unirme
                </button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="invitacion-correo-fijo" className="mb-1 block text-sm font-medium text-ink-secondary">Correo</label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                      size={18}
                    />
                    <input
                      id="invitacion-correo-fijo"
                      type="text"
                      value={preview.email}
                      disabled
                      className={fieldClasses({ className: 'h-9 pl-10' })}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="invitacion-nombre" className="mb-1 block text-sm font-medium text-ink-secondary">Nombre</label>
                  <div className="relative">
                    <User
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                      size={18}
                    />
                    <input
                      id="invitacion-nombre"
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Tu nombre"
                      required
                      className={fieldClasses({ className: 'h-9 pl-10' })}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="invitacion-contrasena" className="mb-1 block text-sm font-medium text-ink-secondary">Contraseña</label>
                  <input
                    id="invitacion-contrasena"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    aria-describedby="invitacion-requisitos"
                    className={fieldClasses({ className: 'h-9' })}
                  />
                  <ul
                    id="invitacion-requisitos"
                    aria-label="Requisitos de la contraseña"
                    className="mt-2 space-y-1 text-xs"
                  >
                    {reglas.map((regla) => (
                      <li
                        key={regla.id}
                        className={`flex items-center gap-1.5 ${
                          regla.cumple ? 'text-brand' : 'text-ink-muted'
                        }`}
                      >
                        {regla.cumple ? <Check size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
                        <span>{regla.texto}</span>
                        <span className="sr-only">{regla.cumple ? '(cumplido)' : '(pendiente)'}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={enviando || !contrasenaOk}
                  className="w-full mt-2 flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover disabled:opacity-60 text-white py-2 rounded-md font-medium transition"
                >
                  <UserPlus size={18} />
                  {enviando ? 'Creando cuenta…' : 'Unirme a la empresa'}
                </motion.button>
              </form>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default AcceptInvitePage;
