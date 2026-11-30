import {useState} from 'react'
import {MapContainer,TileLayer,CircleMarker} from 'react-leaflet'
import {useQueryClient} from '@tanstack/react-query'
import {AnimatePresence,motion} from 'framer-motion'
import {RefreshCw,X} from 'lucide-react'
import {useStations} from '../hooks'
import {loadStations} from '../services'
import {Station,stationColor} from '../data'
import {StationCard} from '../components'
export default function MapPage(){const{data,isLoading,isFetching}=useStations(),qc=useQueryClient(),[sel,setSel]=useState<Station|null>(null)
 return <div className="relative h-[calc(100vh-110px)] md:h-[calc(100vh-56px)]">
 <MapContainer center={[0.4162,9.4673]} zoom={12} className="h-full w-full">
  <TileLayer attribution="© OpenStreetMap" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/>
  {data?.stations.map(s=><CircleMarker key={s.id} center={[s.lat,s.lng]} radius={sel?.id===s.id?14:10} eventHandlers={{click:()=>setSel(s)}} pathOptions={{color:'#fff',weight:2,fillColor:stationColor(s),fillOpacity:1}}/>)}</MapContainer>
 <div className="absolute left-3 top-3 z-[500] max-w-xs rounded-2xl bg-white/95 p-3 text-xs text-night shadow-lg">
  <div className="mb-1 font-bold">{isLoading?'Chargement…':data?.source==='osm'?'Données OpenStreetMap':'Données de DÉMONSTRATION'}</div>
  {data?.error&&<div className="text-red-600">Overpass indisponible : {data.error}</div>}
  {data&&<div className="text-slate-500">Actualisé : {new Date(data.updated).toLocaleTimeString('fr-FR')}</div>}
  <button className="btn-o mt-2 !py-1 !text-night" disabled={isFetching} onClick={async()=>{qc.setQueryData(['stations'],await loadStations(true))}}><RefreshCw size={14}/>Actualiser</button>
  <div className="mt-2 text-[10px] text-slate-500">Vert dispo récente · Orange incertain · Rouge indisponible · Gris inconnu</div></div>
 <AnimatePresence>{sel&&<motion.div key={sel.id} drag="y" dragConstraints={{top:0,bottom:0}} dragElastic={{top:0,bottom:.6}} onDragEnd={(_,i)=>{if(i.offset.y>80)setSel(null)}}
  initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} transition={{type:'spring',damping:28,stiffness:260}}
  className="absolute inset-x-0 bottom-0 z-[600] max-h-[70%] overflow-y-auto rounded-t-3xl bg-mist p-3 shadow-2xl md:inset-x-auto md:bottom-4 md:left-4 md:w-96 md:rounded-3xl">
  <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-slate-300 md:hidden"/><button aria-label="Fermer" className="absolute right-4 top-4 z-10" onClick={()=>setSel(null)}><X size={18}/></button><StationCard s={sel}/></motion.div>}</AnimatePresence></div>}
