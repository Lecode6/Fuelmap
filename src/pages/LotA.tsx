import SlidingTabs from '../components/SlidingTabs'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {useQuery} from '@tanstack/react-query'
import {MapContainer,TileLayer,Polyline,CircleMarker,Popup,useMap} from 'react-leaflet'
import {Loader2,Trash2,Navigation,Flag} from 'lucide-react'
import {useStations} from '../hooks'
import {stationColor,norm} from '../data'
import {useLocal} from '../local'
import {useStore} from '../store'
import {all} from '../nav'
const uid=()=>crypto.randomUUID()
const Wrap=({t,children}:{t:string;children:React.ReactNode})=><div className="mx-auto max-w-4xl space-y-4 px-4 py-6"><h1 className="text-2xl font-extrabold">{t}</h1>{children}</div>
const Empty=({t}:{t:string})=><p className="card p-6 text-center text-sm text-slate2">{t}</p>
const km=(a:number[],b:number[])=>{const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])*r/2),y=(b[0]-a[0])*r;return Math.hypot(x,y)*6371}
function Fit({pts}:{pts:[number,number][]}){const m=useMap();useEffect(()=>{if(pts.length>1)m.fitBounds(pts)},[pts,m]);return null}
async function geo(q:string):Promise<[number,number]>{const j=await(await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ga&q=${encodeURIComponent(q)}`)).json();if(!j[0])throw new Error('Lieu introuvable : '+q);return[+j[0].lat,+j[0].lon]}
export function TripPage(){const{data}=useStations(),[a,setA]=useState(''),[b,setB]=useState(''),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[r,setR]=useState<{pts:[number,number][];dist:number;min:number}|null>(null)
 const go=async()=>{setBusy(true);setErr('');setR(null);try{const p=await geo(a),q=await geo(b)
  const j=await(await fetch(`https://router.project-osrm.org/route/v1/driving/${p[1]},${p[0]};${q[1]},${q[0]}?overview=full&geometries=geojson`)).json();if(!j.routes?.[0])throw new Error('Aucun itinéraire trouvé')
  setR({pts:j.routes[0].geometry.coordinates.map((c:number[])=>[c[1],c[0]]),dist:j.routes[0].distance/1000,min:j.routes[0].duration/60})}catch(e){setErr((e as Error).message+' — tu peux utiliser le lien Google Maps ci-dessous.')}setBusy(false)}
 const near=r?(data?.stations??[]).filter(s=>r.pts.some((p,i)=>i%5===0&&km(p,[s.lat,s.lng])<1.5)):[]
 return <Wrap t="Planifier un trajet"><div className="card flex flex-wrap gap-2 p-4"><input className="inp flex-1" placeholder="Départ (ex. Akanda)" value={a} onChange={e=>setA(e.target.value)}/><input className="inp flex-1" placeholder="Destination (ex. Owendo)" value={b} onChange={e=>setB(e.target.value)}/>
  <button className="btn-p" disabled={!a||!b||busy} onClick={go}>{busy&&<Loader2 size={14} className="animate-spin"/>}Calculer</button>
  <a className="btn-o" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a)}&destination=${encodeURIComponent(b)}`}><Navigation size={14}/>Google Maps</a></div>
 {err&&<p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
 {r&&<><p className="text-sm">Distance routière : <b>{r.dist.toFixed(1)} km</b> · durée estimée : <b>{Math.round(r.min)} min</b> (OSRM, sans trafic).</p>
 <div className="card h-80 overflow-hidden"><MapContainer center={[0.4162,9.4673]} zoom={11} className="h-full"><TileLayer attribution="© OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/><Polyline positions={r.pts} color="#16A34A" weight={5}/><Fit pts={r.pts}/>
  {near.map(s=><CircleMarker key={s.id} center={[s.lat,s.lng]} radius={9} pathOptions={{color:'#fff',fillColor:stationColor(s),fillOpacity:1}}><Popup>{s.name}</Popup></CircleMarker>)}</MapContainer></div>
 <h2 className="font-bold">Stations à moins de 1,5 km du trajet ({near.length})</h2>{near.length?<ul className="text-sm">{near.map(s=><li key={s.id}><Link className="text-brand" to={`/stations/${encodeURIComponent(s.id)}`}>{s.name}</Link></li>)}</ul>:<Empty t="Aucune station connue le long du trajet dans les données chargées."/>}</>}</Wrap>}
const CATS=['Tous','Garages','Lavages','Pneus et gonflage','Stationnement'] as const
interface Svc{id:string;name:string;cat:string;lat:number;lng:number;demo?:boolean}
async function loadServices():Promise<{list:Svc[];demo:boolean}>{try{const c=JSON.parse(localStorage.getItem('fuelmap:svc')||'null');if(c&&Date.now()-c.t<36e5)return c.v}catch{}
 try{const bb='(0.25,9.30,0.58,9.62)',q=`[out:json][timeout:25];(nwr["shop"="car_repair"]${bb};nwr["amenity"="car_wash"]${bb};nwr["shop"="tyres"]${bb};nwr["amenity"="parking"]["name"]${bb};);out center 150;`
  const j=await(await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q)})).json()
  const list:Svc[]=j.elements.map((e:any)=>({id:'s'+e.id,name:e.tags?.name||'Sans nom',cat:e.tags?.shop==='car_repair'?'Garages':e.tags?.amenity==='car_wash'?'Lavages':e.tags?.shop==='tyres'?'Pneus et gonflage':'Stationnement',lat:e.lat??e.center?.lat,lng:e.lon??e.center?.lon})).filter((s:Svc)=>s.lat)
  if(!list.length)throw new Error('vide');const v={list,demo:false};localStorage.setItem('fuelmap:svc',JSON.stringify({t:Date.now(),v}));return v}
 catch{return{demo:true,list:[{id:'x1',name:'Garage Exemple (fictif)',cat:'Garages',lat:0.39,lng:9.45,demo:true},{id:'x2',name:'Lavage Exemple (fictif)',cat:'Lavages',lat:0.42,lng:9.47,demo:true}]}}}
export function ServicesPage(){const{data,isLoading}=useQuery({queryKey:['svc'],queryFn:loadServices,staleTime:36e5}),[cat,setCat]=useState<string>('Tous'),[q,setQ]=useState(''),[sel,setSel]=useState<Svc|null>(null),{adminServices,hiddenCats}=useLocal()
 const list=[...(data?.list??[]),...adminServices].filter(s=>!hiddenCats.includes(s.cat)&&(cat==='Tous'||s.cat===cat)&&norm(s.name).includes(norm(q)))
 return <Wrap t="Services automobiles">{data?.demo&&<p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Données de DÉMONSTRATION : OpenStreetMap n'a pas répondu.</p>}
 <div className="flex flex-wrap gap-2"><div className="max-w-full overflow-x-auto"><SlidingTabs label="Catégories" value={cat} onValueChange={setCat} items={CATS.filter(c=>c==='Tous'||!hiddenCats.includes(c)).map(c=>({value:c,label:c}))}/></div><input className="inp max-w-[200px]" placeholder="Rechercher…" value={q} onChange={e=>setQ(e.target.value)}/></div>
 {isLoading?<p>Chargement…</p>:list.length?<div className="grid gap-3 md:grid-cols-2">{list.slice(0,60).map(s=><button key={s.id} onClick={()=>setSel(s)} className="card p-3 text-left transition hover:-translate-y-0.5"><b>{s.name}</b><div className="text-xs text-slate2">{s.cat}</div></button>)}</div>:<Empty t="Aucun service trouvé."/>}
 {sel&&<div className="card space-y-1 p-4"><b>{sel.name}</b><p className="text-sm text-slate2">{sel.cat} · {sel.lat.toFixed(4)}, {sel.lng.toFixed(4)} · Source : {sel.demo?'démo (fictif)':'OpenStreetMap'}. Horaires et contacts non disponibles.</p>
  <a className="btn-p" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${sel.lat},${sel.lng}`}>Itinéraire</a> <button className="btn-o" onClick={()=>setSel(null)}>Fermer</button></div>}</Wrap>}
export function CommunityPage(){const{posts,set}=useLocal(),say=useStore(s=>s.say),[f,setF]=useState('Tous'),[t,setT]=useState(''),[b,setB]=useState(''),[ty,setTy]=useState('Info'),[open,setOpen]=useState('')
 const list=posts.filter(p=>f==='Tous'||p.type===f)
 return <Wrap t="Communauté"><p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Mode démonstration : les contributions restent dans ton navigateur et ne sont vues par personne d'autre.</p>
 <div className="card space-y-2 p-4"><div className="flex gap-2"><select className="inp !w-auto" value={ty} onChange={e=>setTy(e.target.value)}>{['Info','Rupture','Réouverture','Conseil'].map(x=><option key={x}>{x}</option>)}</select><input className="inp" placeholder="Titre" value={t} onChange={e=>setT(e.target.value)}/></div>
  <textarea className="inp" rows={2} placeholder="Ton information utile…" value={b} onChange={e=>setB(e.target.value)}/><button className="btn-p" onClick={()=>{if(!t.trim())return say('Titre requis');set({posts:[{id:uid(),type:ty,title:t,body:b,at:new Date().toISOString()},...posts]});setT('');setB('');say('Contribution ajoutée (locale)')}}>Publier</button></div>
 <div className="flex flex-wrap gap-2"><div className="max-w-full overflow-x-auto"><SlidingTabs label="Filtre" value={f} onValueChange={setF} items={['Tous','Info','Rupture','Réouverture','Conseil'].map(x=>({value:x,label:x}))}/></div></div>
 {list.length?list.map(p=><div key={p.id} className="card p-3"><button className="w-full text-left" onClick={()=>setOpen(open===p.id?'':p.id)}><b>{p.title}</b> <span className="text-xs text-slate2">· {p.type}{p.demo&&' · EXEMPLE'} · {new Date(p.at).toLocaleDateString('fr-FR')}</span></button>
  {open===p.id&&<div className="mt-2 text-sm"><p>{p.body||'Pas de détail.'}</p><button className="btn-o mt-2 !py-1" onClick={()=>say('Publication signalée (simulation)')}><Flag size={12}/>Signaler</button>{!p.demo&&<button className="ml-2 text-red-600" aria-label="Supprimer" onClick={()=>set({posts:posts.filter(x=>x.id!==p.id)})}><Trash2 size={14} className="inline"/></button>}</div>}</div>):<Empty t="Aucune publication."/>}</Wrap>}
export function NotificationsPage(){const{notifs,alerts,set}=useLocal(),on=alerts.filter(a=>a.on)
 return <Wrap t="Centre de notifications"><p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Notifications simulées localement : aucun envoi réel (aucun service push connecté).</p>
 <div className="flex gap-2"><button className="btn-o" disabled={!on.length} onClick={()=>set({notifs:[{id:uid(),title:'Alerte simulée : '+on[0].kind,body:'Déclenchée manuellement pour la démonstration.',at:new Date().toISOString(),read:false},...notifs]})}>Simuler une alerte active</button><button className="btn-o" onClick={()=>set({notifs:notifs.map(n=>({...n,read:true}))})}>Tout marquer comme lu</button></div>
 {!on.length&&<p className="text-xs text-slate2">Crée d'abord une alerte dans <Link className="text-brand" to="/alertes">Alertes</Link> pour pouvoir en simuler une.</p>}
 {notifs.length?notifs.map(n=><div key={n.id} className={`card flex items-start justify-between p-3 ${n.read?'opacity-60':''}`}><div><b className="text-sm">{n.title}</b><p className="text-xs text-slate2">{n.body}</p></div><span className="flex gap-2">{!n.read&&<button className="btn-o !py-1" onClick={()=>set({notifs:notifs.map(x=>x.id===n.id?{...x,read:true}:x)})}>Lu</button>}<button aria-label="Supprimer" className="text-red-600" onClick={()=>set({notifs:notifs.filter(x=>x.id!==n.id)})}><Trash2 size={14}/></button></span></div>):<Empty t="Aucune notification."/>}</Wrap>}
export function PlusPage(){return <Wrap t="Toutes les pages"><div className="grid grid-cols-2 gap-3">{all.map(([to,l])=><Link key={to} to={to} className="card p-4 text-center font-semibold transition active:scale-95">{l}</Link>)}</div></Wrap>}
