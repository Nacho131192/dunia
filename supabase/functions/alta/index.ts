// Alta con código. Es la única forma de crear una cuenta:
// comprueba el código, crea el usuario y guarda su ficha. Si algo falla, no deja nada a medias.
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

// Para limitar intentos sin guardar la dirección de nadie
async function origen(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`womray:${ip}`));
  return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responde({ error: 'metodo' }, 405);
  const b = await req.json().catch(() => null);
  const codigo = String(b?.codigo ?? '').trim().toUpperCase();
  if (!/^WR-[A-Z0-9]{4,24}$/.test(codigo)) return responde({ error: 'no_existe' });

  const { data: k, error } = await admin.rpc('alta_comprobar', { p_codigo: codigo, p_origen: await origen(req) });
  if (error) { console.error('comprobar', error.message); return responde({ error: 'interno' }, 500); }
  if (k.error || b.accion === 'comprobar') return responde(k);

  const email = String(b.email ?? '').trim().toLowerCase(), clave = String(b.clave ?? ''), ficha = b.ficha ?? {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return responde({ error: 'correo_mal' });
  if (clave.length < 10 || clave.length > 72) return responde({ error: 'clave' });
  if (!String(ficha.nombre ?? '').trim()) return responde({ error: 'nombre' });

  const { data: u, error: eu } = await admin.auth.admin.createUser({ email, password: clave, email_confirm: true });
  if (eu || !u.user) {
    const c = eu?.code ?? '';
    if (c === 'email_exists' || c === 'user_already_exists') return responde({ error: 'correo' });
    if (c === 'weak_password') return responde({ error: 'clave' });
    console.error('crear', c, eu?.message);
    return responde({ error: 'interno' }, 500);
  }
  const { data: a, error: ea } = await admin.rpc('alta_completar', { p_usuario: u.user.id, p_codigo: codigo, p: ficha });
  if (ea) {
    await admin.auth.admin.deleteUser(u.user.id);
    console.error('completar', ea.message);
    return responde({ error: ea.message === 'codigo' ? 'usado' : ea.message === 'permisos' ? 'permisos' : 'interno' }, ea.message === 'codigo' || ea.message === 'permisos' ? 200 : 500);
  }
  return responde(a);
});
