// Gestión de cuentas. Solo para administración: se comprueba en cada petición contra la base de datos.
import { createClient } from 'npm:@supabase/supabase-js@2.120.1';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!)['default'], {
  auth: { persistSession: false, autoRefreshToken: false },
});
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const responde = (d: unknown, estado = 200) =>
  new Response(JSON.stringify(d), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responde({ error: 'metodo' }, 405);
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: s } = await admin.auth.getUser(token);
  if (!s?.user) return responde({ error: 'sesion' }, 401);
  const { data: yo } = await admin.from('perfiles').select('rol,nombre,bloqueado').eq('id', s.user.id).maybeSingle();
  if (yo?.rol !== 'admin' || yo.bloqueado) return responde({ error: 'permiso' }, 403);

  const b = await req.json().catch(() => null);
  const id = String(b?.id ?? '');
  if (!/^[0-9a-f-]{36}$/.test(id)) return responde({ error: 'cuenta' });
  // Sobre la propia cuenta no se actúa desde aquí: así nadie se queda fuera por error
  if (id === s.user.id) return responde({ error: 'propia' });
  const { data: p } = await admin.from('perfiles').select('rol,nombre').eq('id', id).maybeSingle();
  const { data: c } = await admin.from('clientes').select('id,numero').eq('usuario_id', id).maybeSingle();

  const falla = (x: { code?: string; message?: string } | null) => {
    if (!x) return null;
    if (x.code === 'email_exists') return responde({ error: 'correo' });
    if (x.code === 'weak_password') return responde({ error: 'clave' });
    if (x.code === 'user_not_found') return responde({ error: 'cuenta' });
    console.error(b.accion, x.code, x.message);
    return responde({ error: 'interno' }, 500);
  };
  const apunta = (accion: string) =>
    admin.from('registro').insert({ quien: s.user.id, nombre: yo.nombre, rol: 'admin', accion, tabla: 'cuenta', numero: c?.numero ?? null, detalle: c ? '' : (p?.nombre ?? '') });

  if (b.accion === 'clave') {
    const clave = String(b.clave ?? '');
    if (clave.length < 10 || clave.length > 72) return responde({ error: 'clave' });
    const mal = falla((await admin.auth.admin.updateUserById(id, { password: clave })).error) ?? falla((await admin.rpc('cerrar_sesiones', { p_id: id })).error);
    if (mal) return mal;
    await apunta('CLAVE');
  } else if (b.accion === 'correo') {
    const email = String(b.correo ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return responde({ error: 'correo_mal' });
    const mal = falla((await admin.auth.admin.updateUserById(id, { email, email_confirm: true })).error);
    if (mal) return mal;
    await apunta('CORREO');
  } else if (b.accion === 'bloquear' || b.accion === 'desbloquear') {
    const si = b.accion === 'bloquear';
    const mal = falla((await admin.from('perfiles').update({ bloqueado: si }).eq('id', id)).error)
      ?? falla((await admin.auth.admin.updateUserById(id, { ban_duration: si ? '876000h' : 'none' })).error)
      ?? (si ? falla((await admin.rpc('cerrar_sesiones', { p_id: id })).error) : null);
    if (mal) return mal;
    await apunta(si ? 'BLOQUEO' : 'DESBLOQUEO');
  } else if (b.accion === 'borrar') {
    if (b.confirmo !== true) return responde({ error: 'confirmar' });
    if (c) await admin.from('codigos').delete().eq('cliente_id', c.id);
    const { data: f } = await admin.storage.from('informes').list(id, { limit: 100 });
    if (f?.length) await admin.storage.from('informes').remove(f.map((x) => `${id}/${x.name}`));
    const mal = falla((await admin.auth.admin.deleteUser(id)).error);
    if (mal) return mal;
    await apunta('BORRADO');
  } else return responde({ error: 'accion' });
  return responde({ ok: true });
});
