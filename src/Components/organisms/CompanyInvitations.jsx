import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, RefreshCw, Send, X } from 'lucide-react';

import RolesApi from '../../api/roles';
import {
  createInvitationRequest,
  listInvitationsRequest,
  resendInvitationRequest,
  revokeInvitationRequest,
} from '../../api/invitationsApi';
import { useConfirm } from '../../hooks/useConfirm';
import { mensajeDeError } from '../../utils/apiError';
import { copiarAlPortapapeles } from '../../utils/portapapeles';
import SecondaryButton from '../SecondaryButton';
import PrimaryButton from '../PrimaryButton';
import Badge from '../Badge';
import { fieldClasses } from '../atoms/fieldClasses';

/** Variante del distintivo de cada estado (los colores viven en `Badge`). */
const VARIANTE_ESTADO = {
  Pendiente: 'warning',
  Aceptada: 'success',
  Revocada: 'default',
  Vencida: 'default',
};

/** Se puede reenviar una invitación viva o vencida: el reenvío genera un link nuevo. */
const puedeReenviar = (estado) => estado === 'Pendiente' || estado === 'Vencida';

const formatFecha = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-CR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/**
 * Invitar un correo a la empresa activa — estilo Bitrix24: se manda un link
 * de un solo uso que vence en 7 días (`InvitationsController`).
 *
 * Si el correo no sale, el link se copia y se muestra en un campo de solo
 * lectura para compartirlo a mano. Solo se dice "copiado" cuando el navegador
 * confirmó la copia.
 */
const CompanyInvitations = () => {
  const { confirm, dialog } = useConfirm();

  const [roles, setRoles] = useState([]);
  const [invitaciones, setInvitaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [accionando, setAccionando] = useState(null); // id en curso (reenviar/revocar)

  /** Link que hay que compartir a mano: { url, destinatario, copiado } | null. */
  const [enlace, setEnlace] = useState(null);
  const inputEnlaceRef = useRef(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [rolesRes, invitacionesRes] = await Promise.all([
        RolesApi.getAll(),
        listInvitationsRequest(),
      ]);
      setRoles(rolesRes?.data ?? []);
      setInvitaciones(invitacionesRes?.data ?? []);
    } catch (error) {
      console.error(error);
      toast.error(mensajeDeError(error, 'No se pudieron cargar las invitaciones.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  /**
   * Tras crear o reenviar: si el correo salió, basta el aviso. Si no, se copia
   * el link y se muestra para compartirlo a mano.
   */
  const avisarResultado = async (inviteLink, emailEnviado, mensajeExito, destinatario) => {
    if (emailEnviado) {
      setEnlace(null);
      toast.success(mensajeExito);
      return;
    }

    const copiado = await copiarAlPortapapeles(inviteLink);
    setEnlace({ url: inviteLink, destinatario, copiado });
    toast.error(
      copiado
        ? 'No se pudo enviar el correo (revisa Configuración → Correo de salida). El link quedó copiado al portapapeles para compartirlo a mano.'
        : 'No se pudo enviar el correo ni copiar el link. Cópialo a mano desde el campo de abajo.',
      { duration: 6000 }
    );
  };

  /** Copia el link del panel; el "copiado" solo se muestra si el navegador lo confirmó. */
  const copiarEnlace = async () => {
    if (!enlace) return;
    const copiado = await copiarAlPortapapeles(enlace.url);
    if (copiado) {
      setEnlace((actual) => actual && { ...actual, copiado: true });
      toast.success('Link copiado al portapapeles');
      return;
    }
    toast.error('No se pudo copiar. Selecciona el link y cópialo a mano.');
    inputEnlaceRef.current?.focus();
    inputEnlaceRef.current?.select();
  };

  const handleInvitar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    const destinatario = email;
    try {
      const { data } = await createInvitationRequest({ email, role });
      await avisarResultado(data.inviteLink, data.emailEnviado, `Invitación enviada a ${destinatario}`, destinatario);
      setEmail('');
      setRole('');
      cargar();
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo enviar la invitación.'));
    } finally {
      setEnviando(false);
    }
  };

  const handleReenviar = async (invitacion) => {
    setAccionando(invitacion.companyInvitationId);
    try {
      const { data } = await resendInvitationRequest(invitacion.companyInvitationId);
      await avisarResultado(data.inviteLink, data.emailEnviado, 'Invitación reenviada', invitacion.email);
      cargar();
    } catch (error) {
      toast.error(mensajeDeError(error, 'No se pudo reenviar la invitación.'));
    } finally {
      setAccionando(null);
    }
  };

  const handleRevocar = async (invitacion) => {
    await confirm({
      title: 'Revocar invitación',
      message: `¿Cancelar la invitación a ${invitacion.email}? El link dejará de funcionar.`,
      confirmLabel: 'Revocar',
      tone: 'danger',
      onConfirm: async () => {
        try {
          await revokeInvitationRequest(invitacion.companyInvitationId);
          toast.success('Invitación revocada');
          cargar();
        } catch (error) {
          toast.error(mensajeDeError(error, 'No se pudo revocar la invitación.'));
        }
      },
    });
  };

  return (
    <div className="space-y-5">
      {dialog}

      <div>
        <h3 className="text-sm font-semibold text-ink">Invitaciones</h3>
        <p className="mt-0.5 text-sm text-ink-muted">
          Invita un correo a unirse a esta empresa. Si ya tiene cuenta, se une con
          solo iniciar sesión; si no, crea una cuenta nueva directo aquí.
        </p>
      </div>

      <form
        onSubmit={handleInvitar}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-stroke-soft bg-surface p-4"
      >
        <div className="min-w-48 flex-1">
          <label htmlFor="invitacion-correo" className="mb-1 block text-xs font-medium text-ink-secondary">Correo</label>
          <div className="relative">
            <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              id="invitacion-correo"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="persona@correo.com"
              className={fieldClasses({ className: 'h-9 pl-9' })}
            />
          </div>
        </div>

        <div className="w-40">
          <label htmlFor="invitacion-rol" className="mb-1 block text-xs font-medium text-ink-secondary">Rol</label>
          <select
            id="invitacion-rol"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={fieldClasses({ className: 'h-9' })}
          >
            <option value="">Employee</option>
            {roles
              .filter((r) => r.name !== 'Employee')
              .map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
          </select>
        </div>

        <PrimaryButton type="submit" disabled={enviando}>
          <Send size={15} />
          {enviando ? 'Enviando…' : 'Invitar'}
        </PrimaryButton>
      </form>

      {enlace && (
        <section
          aria-label="Link de invitación"
          className="space-y-3 rounded-xl border border-stroke-soft bg-surface p-4"
        >
          <p className="text-sm text-ink-secondary">
            {enlace.copiado
              ? 'El link quedó en el portapapeles. Si el correo no llegó, compártelo con '
              : 'Comparte este link a mano con '}
            <span className="font-semibold text-ink">{enlace.destinatario}</span>.
          </p>
          <div className="flex flex-wrap gap-2">
            <label htmlFor="invitacion-enlace" className="sr-only">Link de invitación</label>
            <input
              id="invitacion-enlace"
              ref={inputEnlaceRef}
              type="text"
              readOnly
              value={enlace.url}
              onFocus={(e) => e.target.select()}
              className={fieldClasses({ className: 'h-9 min-w-64 flex-1 font-mono text-xs' })}
            />
            <PrimaryButton onClick={copiarEnlace}>
              {enlace.copiado ? 'Copiado' : 'Copiar link'}
            </PrimaryButton>
            <SecondaryButton onClick={() => setEnlace(null)}>Cerrar</SecondaryButton>
          </div>
        </section>
      )}

      {cargando ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-surface-alt" />
          ))}
        </div>
      ) : invitaciones.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stroke bg-surface-alt py-10 text-center text-sm text-ink-muted">
          Todavía no invitaste a nadie.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-stroke-soft">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface-alt text-ink-secondary">
                <th className="px-4 py-2 font-semibold">Correo</th>
                <th className="px-4 py-2 font-semibold">Rol</th>
                <th className="px-4 py-2 font-semibold">Invitado por</th>
                <th className="px-4 py-2 font-semibold">Vence</th>
                <th className="px-4 py-2 font-semibold">Estado</th>
                <th className="px-4 py-2 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stroke-soft">
              {invitaciones.map((inv) => (
                <tr key={inv.companyInvitationId} className="hover:bg-canvas">
                  <td className="px-4 py-2 text-ink">{inv.email}</td>
                  <td className="px-4 py-2 text-ink-secondary">{inv.role || 'Employee'}</td>
                  <td className="px-4 py-2 text-ink-secondary">{inv.invitedBy ?? '—'}</td>
                  <td className="px-4 py-2 text-ink-secondary">{formatFecha(inv.expiresAt)}</td>
                  <td className="px-4 py-2">
                    <Badge variant={VARIANTE_ESTADO[inv.status] ?? 'default'}>{inv.status}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      {puedeReenviar(inv.status) && (
                        <SecondaryButton
                          onClick={() => handleReenviar(inv)}
                          disabled={accionando !== null}
                          title="Reenviar"
                          aria-label={`Reenviar invitación a ${inv.email}`}
                        >
                          <RefreshCw
                            size={14}
                            className={accionando === inv.companyInvitationId ? 'animate-spin' : undefined}
                          />
                        </SecondaryButton>
                      )}
                      {inv.status === 'Pendiente' && (
                        <SecondaryButton
                          onClick={() => handleRevocar(inv)}
                          disabled={accionando !== null}
                          title="Revocar"
                          aria-label={`Revocar invitación a ${inv.email}`}
                        >
                          <X size={14} />
                        </SecondaryButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompanyInvitations;
