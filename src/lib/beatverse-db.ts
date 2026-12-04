export const SUPABASE_URL = 'https://yzvwxautsauevfspdqnw.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_dcZFmdlOIQTUzbRUtjNNMA_POLJQHnP';
export const SESSION_KEY = 'beat-verse-owner-session-v1';
export const APP_MANAGER_SESSION_KEY = 'beat-verse-app-manager-session-v1';

export type OwnerSession = { access_token:string; refresh_token:string; user:{id:string;app_metadata?:Record<string,unknown>;email?:string} };

export function readSession(): OwnerSession | null {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as OwnerSession | null; } catch { return null; }
}
export function saveSession(session:OwnerSession|null) {
  if(session) localStorage.setItem(SESSION_KEY,JSON.stringify(session)); else localStorage.removeItem(SESSION_KEY);
}
export async function dbRequest<T>(path:string, options:RequestInit={}, token?:string):Promise<T> {
  const response=await fetch(`${SUPABASE_URL}/rest/v1/${path}`,{
    ...options,
    headers:{
      apikey:SUPABASE_KEY,
      Authorization:`Bearer ${token || SUPABASE_KEY}`,
      'Content-Type':'application/json',
      ...(options.headers||{})
    }
  });
  if(!response.ok) throw new Error(await response.text() || `Supabase request failed (${response.status})`);
  if(response.status===204) return undefined as T;
  return await response.json() as T;
}
export async function signInOwner(email:string,password:string):Promise<OwnerSession>{
  const response=await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`,{
    method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({email,password})
  });
  const data=await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || 'Login failed');
  if(data.user?.app_metadata?.role!=='owner') throw new Error('This account is not assigned Owner role. Contact the project owner.');
  const session=data as OwnerSession; saveSession(session); return session;
}
export async function signInAppManager(email:string,password:string,appSlug:string):Promise<OwnerSession>{
  const response=await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`,{
    method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({email,password})
  });
  const data=await response.json();
  if(!response.ok) throw new Error(data.msg || data.message || 'Login failed');
  const role=data.user?.app_metadata?.role;
  const assignedApp=data.user?.app_metadata?.app_slug;
  if(role!=='owner'&&(role!=='app_manager'||assignedApp!==appSlug)){
    await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${data.access_token}`}});
    throw new Error('This account is not authorized to manage this app.');
  }
  const session=data as OwnerSession; localStorage.setItem(APP_MANAGER_SESSION_KEY,JSON.stringify(session)); return session;
}
export function readAppManagerSession():OwnerSession|null{
  try{return JSON.parse(localStorage.getItem(APP_MANAGER_SESSION_KEY)||'null') as OwnerSession|null;}catch{return null;}
}
export async function signOutAppManager(){
  const session=readAppManagerSession();
  if(session?.access_token){try{await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${session.access_token}`}});}catch{}}
  localStorage.removeItem(APP_MANAGER_SESSION_KEY);
}
export async function signOutOwner(){
  const session=readSession();
  if(session?.access_token){
    try{await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${session.access_token}`}});}catch{}
  }
  saveSession(null);
}
export function isAppManager(session:OwnerSession|null,appSlug:string){
  return Boolean(session?.user?.app_metadata?.role==='app_manager'&&session.user.app_metadata.app_slug===appSlug);
}

export async function verifyAppManagerSession(appSlug:string):Promise<boolean>{
  const session=readAppManagerSession();
  if(!session?.access_token)return false;
  try{
    const response=await fetch(`${SUPABASE_URL}/auth/v1/user`,{headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${session.access_token}`},cache:'no-store'});
    if(!response.ok){localStorage.removeItem(APP_MANAGER_SESSION_KEY);return false;}
    const user=await response.json();
    const valid=user?.app_metadata?.role==='owner'||(user?.app_metadata?.role==='app_manager'&&user?.app_metadata?.app_slug===appSlug);
    if(!valid)localStorage.removeItem(APP_MANAGER_SESSION_KEY);
    return valid;
  }catch{return false;}
}
