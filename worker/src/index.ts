import { createRemoteJWKSet, jwtVerify } from 'jose';

interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  OWNER_EMAIL: string;
  ALLOWED_ORIGIN: string;
}

type AppRow = {
  id: string; slug: string; name: string; tag: string; description: string;
  intro: string; mark: string; tone: string; active: number;
};
type BatchRow = {
  id: string; app_id: string; name: string; thumbnail_url: string; description: string;
  category: string; original_price: number | null; discounted_price: number | null;
  active: number; content_json: string; created_at: string; updated_at: string;
};

const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const error = (message: string, status = 400) => json({ error: message }, status);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const idPattern = /^[A-Za-z0-9_-]{1,80}$/;

function corsHeaders(origin: string, env: Env): HeadersInit {
  if (origin !== env.ALLOWED_ORIGIN) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Cf-Access-Jwt-Assertion',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

async function ownerAuthorized(request: Request, env: Env): Promise<boolean> {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD || !env.OWNER_EMAIL) return false;
  try {
    const issuer = env.ACCESS_TEAM_DOMAIN.replace(/\/$/, '');
    const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    return typeof payload.email === 'string' && payload.email.toLowerCase() === env.OWNER_EMAIL.toLowerCase();
  } catch {
    return false;
  }
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}
const textField = (value: unknown, max = 5000) => typeof value === 'string' && value.trim().length <= max ? value.trim() : null;
const boolField = (value: unknown) => value === true || value === 1;
const priceField = (value: unknown): number | null | undefined => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0 || value > 10000000) return undefined;
  return value;
};
function safeContent(value: unknown): string | null {
  if (value === undefined) return JSON.stringify({ teachers: [] });
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const content = value as Record<string, unknown>;
  if (!Array.isArray(content.teachers)) return null;
  try {
    const serialized = JSON.stringify(content);
    return serialized.length <= 500000 ? serialized : null;
  } catch { return null; }
}
function mapBatch(row: BatchRow) {
  let content: unknown = { teachers: [] };
  try { content = JSON.parse(row.content_json); } catch { /* keep safe empty content */ }
  return {
    id: row.id, appId: row.app_id, name: row.name, thumbnail: row.thumbnail_url,
    description: row.description, category: row.category, originalPrice: row.original_price,
    discountedPrice: row.discounted_price, active: Boolean(row.active), content,
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const cors = corsHeaders(origin, env);
    if (request.method === 'OPTIONS') {
      if (origin !== env.ALLOWED_ORIGIN) return error('Origin not allowed', 403);
      return new Response(null, { status: 204, headers: cors });
    }
    if (origin && origin !== env.ALLOWED_ORIGIN) return error('Origin not allowed', 403);

    try {
      if (request.method === 'GET' && url.pathname === '/api/health') return json({ status: 'ok' }, 200, cors);

      if (request.method === 'GET' && url.pathname === '/api/public/apps') {
        const { results } = await env.DB.prepare('SELECT id, slug, name, tag, description, intro, mark, tone FROM apps WHERE active = 1 ORDER BY name').all<AppRow>();
        return json({ apps: results }, 200, cors);
      }

      const publicBatchMatch = url.pathname.match(/^\/api\/public\/apps\/([a-z0-9-]+)\/batches$/);
      if (request.method === 'GET' && publicBatchMatch) {
        const app = await env.DB.prepare('SELECT id FROM apps WHERE slug = ? AND active = 1').bind(publicBatchMatch[1]).first<{id:string}>();
        if (!app) return error('App not found', 404);
        const { results } = await env.DB.prepare('SELECT * FROM batches WHERE app_id = ? AND active = 1 ORDER BY created_at DESC').bind(app.id).all<BatchRow>();
        return json({ batches: results.map(mapBatch) }, 200, cors);
      }

      const ownerRoute = url.pathname.startsWith('/api/owner/');
      if (ownerRoute && !(await ownerAuthorized(request, env))) return error('Owner authentication required', 401);

      if (request.method === 'GET' && url.pathname === '/api/owner/apps') {
        const { results } = await env.DB.prepare('SELECT * FROM apps ORDER BY created_at DESC').all<AppRow>();
        return json({ apps: results }, 200, cors);
      }

      if (request.method === 'POST' && url.pathname === '/api/owner/apps') {
        const body = await readBody(request); if (!body) return error('Invalid JSON body');
        const slug = textField(body.slug, 80); const name = textField(body.name, 120);
        if (!slug || !slugPattern.test(slug) || !name) return error('Valid slug and app name are required');
        const id = crypto.randomUUID();
        try {
          await env.DB.prepare('INSERT INTO apps (id,slug,name,tag,description,intro,mark,tone,active) VALUES (?,?,?,?,?,?,?,?,?)')
            .bind(id, slug, name, textField(body.tag,120) || '', textField(body.description,1000) || '', textField(body.intro,2000) || '', textField(body.mark,20) || '', textField(body.tone,40) || 'gold', boolField(body.active) ? 1 : 0).run();
          await env.DB.prepare('INSERT INTO app_settings (app_id) VALUES (?)').bind(id).run();
        } catch (e) { return error('Could not create app; check whether the slug already exists.', 409); }
        return json({ id, slug, name }, 201, cors);
      }

      const ownerAppBatches = url.pathname.match(/^\/api\/owner\/apps\/([A-Za-z0-9_-]+)\/batches$/);
      if (ownerAppBatches && request.method === 'GET') {
        const app = await env.DB.prepare('SELECT id FROM apps WHERE id=?').bind(ownerAppBatches[1]).first<{id:string}>();
        if (!app) return error('App not found',404);
        const { results } = await env.DB.prepare('SELECT * FROM batches WHERE app_id=? ORDER BY created_at DESC').bind(app.id).all<BatchRow>();
        return json({ batches: results.map(mapBatch) },200,cors);
      }

      const appIdMatch = url.pathname.match(/^\/api\/owner\/apps\/([A-Za-z0-9_-]+)$/);
      if (appIdMatch && request.method === 'PATCH') {
        const body = await readBody(request); if (!body) return error('Invalid JSON body');
        const current = await env.DB.prepare('SELECT * FROM apps WHERE id = ?').bind(appIdMatch[1]).first<AppRow>();
        if (!current) return error('App not found', 404);
        const slug = body.slug === undefined ? current.slug : textField(body.slug,80);
        const name = body.name === undefined ? current.name : textField(body.name,120);
        if (!slug || !slugPattern.test(slug) || !name) return error('Invalid slug or name');
        await env.DB.prepare('UPDATE apps SET slug=?,name=?,tag=?,description=?,intro=?,mark=?,tone=?,active=?,updated_at=strftime(\'%Y-%m-%dT%H:%M:%fZ\',\'now\') WHERE id=?')
          .bind(slug,name,body.tag===undefined?current.tag:textField(body.tag,120)||'',body.description===undefined?current.description:textField(body.description,1000)||'',body.intro===undefined?current.intro:textField(body.intro,2000)||'',body.mark===undefined?current.mark:textField(body.mark,20)||'',body.tone===undefined?current.tone:textField(body.tone,40)||'gold',body.active===undefined?current.active:(boolField(body.active)?1:0),current.id).run();
        return json({ ok: true }, 200, cors);
      }
      if (appIdMatch && request.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM apps WHERE id=?').bind(appIdMatch[1]).run();
        return json({ ok: true }, 200, cors);
      }

      const createBatchMatch = url.pathname.match(/^\/api\/owner\/apps\/([A-Za-z0-9_-]+)\/batches$/);
      if (createBatchMatch && request.method === 'POST') {
        const body = await readBody(request); if (!body) return error('Invalid JSON body');
        const app = await env.DB.prepare('SELECT id FROM apps WHERE id=?').bind(createBatchMatch[1]).first<{id:string}>();
        if (!app) return error('App not found',404);
        const name=textField(body.name,180); const category=textField(body.category,120)||'General';
        const original=priceField(body.originalPrice); const discounted=priceField(body.discountedPrice);
        const content=safeContent(body.content);
        if (!name || original===undefined || discounted===undefined || content===null) return error('Invalid batch fields');
        if (original!==null && discounted!==null && discounted>original) return error('Discounted price cannot exceed original price');
        const id=crypto.randomUUID();
        await env.DB.prepare('INSERT INTO batches (id,app_id,name,thumbnail_url,description,category,original_price,discounted_price,active,content_json) VALUES (?,?,?,?,?,?,?,?,?,?)')
          .bind(id,app.id,name,textField(body.thumbnail,2000)||'',textField(body.description,5000)||'',category,original,discounted,boolField(body.active)?1:0,content).run();
        return json({ id },201,cors);
      }

      const batchMatch=url.pathname.match(/^\/api\/owner\/batches\/([A-Za-z0-9_-]+)$/);
      if (batchMatch && request.method === 'GET') {
        const row = await env.DB.prepare('SELECT * FROM batches WHERE id=?').bind(batchMatch[1]).first<BatchRow>();
        if (!row) return error('Batch not found',404);
        return json({ batch: mapBatch(row) },200,cors);
      }

      if (batchMatch && request.method==='PATCH') {
        const body=await readBody(request); if(!body) return error('Invalid JSON body');
        const current=await env.DB.prepare('SELECT * FROM batches WHERE id=?').bind(batchMatch[1]).first<BatchRow>();
        if(!current) return error('Batch not found',404);
        const name=body.name===undefined?current.name:textField(body.name,180);
        const category=body.category===undefined?current.category:textField(body.category,120);
        const original=body.originalPrice===undefined?current.original_price:priceField(body.originalPrice);
        const discounted=body.discountedPrice===undefined?current.discounted_price:priceField(body.discountedPrice);
        const content=body.content===undefined?current.content_json:safeContent(body.content);
        if(!name||!category||original===undefined||discounted===undefined||content===null) return error('Invalid batch fields');
        if(original!==null&&discounted!==null&&discounted>original) return error('Discounted price cannot exceed original price');
        await env.DB.prepare('UPDATE batches SET name=?,thumbnail_url=?,description=?,category=?,original_price=?,discounted_price=?,active=?,content_json=?,updated_at=strftime(\'%Y-%m-%dT%H:%M:%fZ\',\'now\') WHERE id=?')
          .bind(name,body.thumbnail===undefined?current.thumbnail_url:textField(body.thumbnail,2000)||'',body.description===undefined?current.description:textField(body.description,5000)||'',category,original,discounted,body.active===undefined?current.active:(boolField(body.active)?1:0),content,current.id).run();
        return json({ok:true},200,cors);
      }
      if(batchMatch&&request.method==='DELETE'){
        await env.DB.prepare('DELETE FROM batches WHERE id=?').bind(batchMatch[1]).run();
        return json({ok:true},200,cors);
      }

      return error('Not found',404);
    } catch (cause) {
      return json({ error: 'Internal server error' }, 500, cors);
    }
  },
};
