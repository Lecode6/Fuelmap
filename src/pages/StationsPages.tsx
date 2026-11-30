import {useMemo,useState} from 'react'
import {Link,useParams,useSearchParams} from 'react-router-dom'
import {ArrowLeft,Share2,Map} from 'lucide-react'
import {useStations} from '../hooks'
import {StationCard,SourceBadge} from '../components'
import {norm} from '../data'
import {useStore} from '../store'
export function StationsPage(){const{data,isLoading}=useStations(),[sp,setSp]=useSearchParams(),q=sp.get('q')||''
 const[brand,setBrand]=useState(''),[open,setOpen]=useState(false),[sort,setSort]=useState('name')
 const brands=useMemo(()=>[...new Set((data?.stations??[]).map(s=>s.brand).filter(Boolean))] as string[],[data])
 const list=useMemo(()=>(data?.stations??[]).filter(s=>norm([s.name,s.brand,s.district].join(' ')).includes(norm(q))&&(!brand||s.brand===brand)&&(!open||s.open)).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):Number(!!b.open)-Number(!!a.open)),[data,q,brand,open,sort])
 return <div className="mx-auto max-w-6xl px-4 py-6"><h1 className="mb-4 text-2xl font-extrabold">Stations</h1>
 <div className="mb-4 flex flex-wrap gap-2"><input className="inp max-w-xs" placeholder="Rechercher…" value={q} onChange={e=>setSp(e.target.value?{q:e.target.value}:{})}/>
  <select className="inp !w-auto" value={brand} onChange={e=>setBrand(e.target.value)}><option value="">Toutes les enseignes</option>{brands.map(b=><option key={b}>{b}</option>)}</select>
  <select className="inp !w-auto" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Tri : nom</option><option value="open">Tri : ouvertes</option></select>
  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/>Ouvertes</label></div>
 {isLoading?<p>Chargement…</p>:list.length?<div className="grid gap-4 md:grid-cols-3">{list.map(s=><StationCard key={s.id} s={s}/>)}</div>:<p className="card p-6 text-center text-slate2">Aucune station référencée pour cette recherche dans les données chargées.</p>}</div>}
export function StationDetail(){const{id}=useParams(),{data}=useStations(),s=data?.stations.find(x=>x.id===id),say=useStore(x=>x.say)
 if(!s)return <p className="p-8">Station introuvable. <Link className="text-brand" to="/stations">Retour</Link></p>
 return <div className="mx-auto max-w-3xl space-y-4 px-4 py-6"><Link to="/stations" className="btn-o"><ArrowLeft size={14}/>Retour</Link>
 <h1 className="text-2xl font-extrabold">{s.name}</h1><SourceBadge s={s}/>
 <StationCard s={s}/>
 <p className="text-sm text-slate2">Coordonnées : {s.lat.toFixed(4)}, {s.lng.toFixed(4)}. Prix non affichés : aucune source vérifiée.</p>
 <div className="flex flex-wrap gap-2"><Link to="/carte" className="btn-o"><Map size={14}/>Voir sur la carte</Link><Link to="/signaler" className="btn-p">Signaler une information</Link>
  <button className="btn-o" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);say('Lien copié')}catch{say('Copie impossible')}}}><Share2 size={14}/>Partager</button></div></div>}
export function FavoritesPage(){const{data}=useStations(),favs=useStore(s=>s.favs),[q,setQ]=useState('')
 const list=(data?.stations??[]).filter(s=>favs.includes(s.id)&&norm(s.name).includes(norm(q)))
 return <div className="mx-auto max-w-6xl px-4 py-6"><h1 className="mb-4 text-2xl font-extrabold">Favoris</h1><input className="inp mb-4 max-w-xs" placeholder="Rechercher dans mes favoris" value={q} onChange={e=>setQ(e.target.value)}/>
 {list.length?<div className="grid gap-4 md:grid-cols-3">{list.map(s=><StationCard key={s.id} s={s}/>)}</div>:<p className="card p-6 text-center text-slate2">Aucun favori pour l'instant. Ajoute-en depuis la liste des stations.</p>}</div>}
