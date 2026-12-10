// Original software MIT, Time for Important.
import '../prototypes/public-property-dossier/source/spain-collector.js';
const P=globalThis.SpainPublicCollector;
const HEADERS={'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:HEADERS});
export async function upstream(url){if(!P.allowed(url))throw Error('Source outside fixed allowlist.');return fetch(url,{headers:{'User-Agent':'TimeForImportant-PublicProperty/0.4 (+https://timeforimportant.com)','Accept':'text/html,application/json,text/plain'},redirect:'manual',signal:AbortSignal.timeout(12000)});}
// A read-only, bounded public-data service; no arbitrary destination, credential or case file is accepted.
export async function propertySpain(request,env={},options={}){
 if(env.SPAIN_SEARCH_ENABLED==='false')return reply({error:'Spain collection is temporarily disabled. Prior evidence is unchanged.'},503);
 if(request.method!=='GET')return reply({error:'Use GET with public source URLs and filters only.'},405);
 let cfg;const url=new URL(request.url);try{if(url.search.length>1800)throw Error('Query too long.');const allowed=['searchUrl','subjectUrl','postcode','bedrooms','minArea','maxArea','limit'];if([...url.searchParams.keys()].some(k=>!allowed.includes(k))||allowed.some(k=>url.searchParams.getAll(k).length>1))throw Error('Unknown or repeated query field.');cfg=P.config(Object.fromEntries(url.searchParams));}catch(e){return reply({error:e.message},400);}
 const cache=options.cache===undefined?globalThis.caches?.default:options.cache,key=new Request('https://timeforimportant.com/_public-spain-cache-v2?'+new URLSearchParams(cfg));
 if(cache){const old=await cache.match(key);if(old){const batch=await old.json();return reply({...batch,cacheNote:'Reused a public-source collection for up to 5 minutes. Original observation dates retained.'});}}
 const batch=await P.collect(cfg,options.fetcher||upstream);
 if(cache){const copy=new Response(JSON.stringify(batch),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=300'}});await cache.put(key,copy);}
 return reply(batch);
}
