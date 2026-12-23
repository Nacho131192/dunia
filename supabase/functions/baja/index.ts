// Baja: borra la cuenta de quien la pide, su ficha, sus informes y sus archivos.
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
  const { data } = await admin.auth.getUser(token);
  if (!data?.user) return responde({ error: 'sesion' }, 401);
  const b = await req.json().catch(() => null);
  if (b?.confirmo !== true) return responde({ error: 'confirmar' });

  const id = data.user.id;
  const { data: p } = await admin.from('perfiles').select('rol').eq('id', id).maybeSingle();
  if (p && p.rol !== 'cliente') return responde({ error: 'entrenadora' });
  const { data: c } = await admin.from('clientes').select('id,numero').eq('usuario_id', id).maybeSingle();
  if (c) await admin.from('codigos').delete().eq('cliente_id', c.id);
  const { data: f } = await admin.storage.from('informes').list(id, { limit: 100 });
  if (f?.length) await admin.storage.from('informes').remove(f.map((x) => `${id}/${x.name}`));
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) { console.error('baja', error.message); return responde({ error: 'interno' }, 500); }
  if (c) await admin.from('registro').insert({ nombre: 'Cliente', rol: 'cliente', accion: 'BAJA', tabla: 'cuenta', numero: c.numero });
  return responde({ ok: true });
});
