import {Station,demoStations} from './data'
const KEY='fuelmap:osm',TTL=36e5
// Fournisseur de données interchangeable : remplacer par un appel API backend plus tard.
export async function loadStations(force=false):Promise<{stations:Station[];source:'osm'|'demo';updated:number;error?:string}>{
 try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(!force&&c&&Date.now()-c.updated<TTL)return c}catch{}
 try{const q='[out:json][timeout:25];nwr["amenity"="fuel"](0.25,9.30,0.58,9.62);out center;'
  const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q)})
  if(!r.ok)throw new Error('Overpass '+r.status)
  const j=await r.json()
  const stations:Station[]=j.elements.map((e:any)=>({id:'osm'+e.id,name:e.tags?.name||'Station sans nom',brand:e.tags?.brand||e.tags?.operator,district:e.tags?.['addr:suburb']||e.tags?.['addr:city'],lat:e.lat??e.center?.lat,lng:e.lon??e.center?.lon,fuels:{Essence:{status:'unknown'},Gasoil:{status:'unknown'}},source:'osm'})).filter((s:Station)=>s.lat&&s.lng)
  if(!stations.length)throw new Error('Aucun résultat OSM')
  const out={stations,source:'osm' as const,updated:Date.now()};localStorage.setItem(KEY,JSON.stringify(out));return out
 }catch(e){return{stations:demoStations,source:'demo',updated:Date.now(),error:(e as Error).message}}}
