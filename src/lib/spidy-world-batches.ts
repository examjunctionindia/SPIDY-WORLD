export type WorldBatch = { id:string; slug?:string; title:string; description?:string; category?:string; exam?:string; teacherName?:string; thumbnailUrl?:string|null; access:"Free"|"Login required"|"Restricted" };
export type WorldTeacher = { id:string; name:string; subjects:WorldSubject[] };
export type WorldSubject = { id:string; name:string; chapters:WorldChapter[]; sheets?:WorldSheet[]; tests?:WorldTest[] };
export type WorldChapter = { id:string; title:string; lectures:WorldLecture[] };
export type WorldLecture = { id:string; title:string; type:"Video"|"PDF"; url?:string; downloadAllowed?:boolean; description?:string };
export type WorldSheet = { id:string; title:string; url?:string; downloadAllowed?:boolean };
export type WorldTest = { id:string; title:string; url?:string };
const base=(process.env.NEXT_PUBLIC_SPIDY_WORLD_API_URL||"/api").replace(/\/$/,"");
export async function worldFetch<T>(path:string):Promise<T>{
  const response=await fetch(`${base}${path}`,{headers:{Accept:"application/json"},cache:"no-store"});
  if(!response.ok) throw new Error(response.status===404?"SPIDY-WORLD ka independent batch backend abhi setup nahi hua.":"Batch data load nahi ho paya.");
  return response.json() as Promise<T>;
}
export async function getWorldBatches(params:URLSearchParams){
  return worldFetch<{data:WorldBatch[];nextCursor?:string|null}>(`/batches?${params.toString()}`);
}
export async function getWorldBatch(id:string){
  return worldFetch<{batch:WorldBatch;teachers:WorldTeacher[]}>(`/batches/${encodeURIComponent(id)}`);
}
