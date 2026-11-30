import {Link} from 'react-router-dom'
import {Heart,Navigation} from 'lucide-react'
import {motion} from 'framer-motion'
import {Station,freshness,stationColor} from './data'
import {useStore} from './store'
const L:Record<string,string>={available:'Disponible',out:'Indisponible',uncertain:'Incertain',unknown:'Non renseigné'}
const F:Record<string,string>={recent:'récent',check:'à vérifier',expired:'expiré',none:'—'}
export const SourceBadge=({s}:{s:Station})=><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${s.source==='demo'?'bg-amber-100 text-amber-800':'bg-sky-100 text-sky-800'}`}>{s.source==='demo'?'DÉMO — fictif':'OpenStreetMap'}</span>
export function StationCard({s}:{s:Station}){const{favs,toggleFav,say}=useStore(),fav=favs.includes(s.id)
 return <motion.div whileHover={{y:-4}} className="card p-4"><div className="flex items-start justify-between gap-2"><div><h3 className="font-bold">{s.name}</h3><p className="text-xs text-slate2">{s.brand||'Enseigne non identifiée'} · {s.district||'Quartier inconnu'}</p></div>
 <button aria-label="Favori" className="btn-o !p-2" onClick={()=>{toggleFav(s.id);say(fav?'Retiré des favoris':'Ajouté aux favoris')}}><Heart size={16} className={fav?'fill-red-500 text-red-500':''}/></button></div>
 <div className="mt-2 flex items-center gap-2 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{background:stationColor(s)}}/><span>{s.open===undefined?'Horaires inconnus':s.open?'Ouverte':'Fermée'}</span><SourceBadge s={s}/></div>
 <ul className="mt-3 space-y-1 text-sm">{Object.entries(s.fuels).map(([k,f])=><li key={k} className="flex justify-between"><span>{k}</span><span>{L[f.status]} <em className="text-xs text-slate2">({F[freshness(f.at)]})</em></span></li>)}</ul>
 <div className="mt-4 flex gap-2"><Link to={`/stations/${encodeURIComponent(s.id)}`} className="btn-p flex-1">Voir la station</Link>
 <a className="btn-o" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`}><Navigation size={14}/>Itinéraire</a></div></motion.div>}
