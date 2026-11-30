import NumberTicker from '../components/NumberTicker'
import {useState} from 'react'
import {useNavigate,Link} from 'react-router-dom'
import {motion} from 'framer-motion'
import {Search,Map} from 'lucide-react'
import {useStations} from '../hooks'
import {StationCard} from '../components'
const item={hidden:{opacity:0,y:12,filter:'blur(6px)'},show:{opacity:1,y:0,filter:'blur(0px)',transition:{duration:.5}}}
export default function HomePage(){const[q,setQ]=useState(''),nav=useNavigate(),{data,isLoading}=useStations()
 const st=data?.stations??[]
 const stats=[['Stations chargées',st.length],['Ouvertes (connu)',st.filter(s=>s.open).length],['Signalements (démo)',12]]
 return <div>
 <section className="bg-gradient-to-b from-night to-brandDark px-4 py-16 text-center text-white"><motion.div className="mx-auto max-w-2xl" initial="hidden" animate="show" transition={{staggerChildren:.12}}>
  <motion.h1 variants={item} className="text-3xl font-extrabold md:text-5xl">Trouvez votre carburant. Gagnez du temps. Roulez sereinement.</motion.h1>
  <motion.form variants={item} onSubmit={e=>{e.preventDefault();nav('/stations?q='+encodeURIComponent(q))}} className="mx-auto mt-8 flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5 text-night">
   <Search size={18} className="ml-3 text-slate2"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Station, enseigne, quartier…" className="h-9 flex-1 bg-transparent outline-none"/><button className="btn-p">Rechercher</button></motion.form>
  <motion.div variants={item}><Link to="/carte" className="btn mt-4 bg-white/15 text-white hover:bg-white/25"><Map size={16}/>Ouvrir la carte</Link></motion.div></motion.div></section>
 <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
  <section><h2 className="mb-1 text-xl font-bold">Statistiques</h2><p className="mb-3 text-xs text-slate2">Statistiques de démonstration, non vérifiées.</p>
   <div className="grid grid-cols-3 gap-3">{stats.map(([l,v])=><motion.div key={l} initial={{opacity:0,y:10}} whileInView={{opacity:1,y:0}} viewport={{once:true}} className="card p-4 text-center"><div className="text-3xl font-extrabold text-brand"><NumberTicker end={Number(v)} duration={1.2}/></div><div className="text-xs text-slate2">{l}</div></motion.div>)}</div></section>
  <section><h2 className="mb-3 text-xl font-bold">Stations à proximité</h2>
   {isLoading?<div className="grid gap-4 md:grid-cols-3">{[1,2,3].map(i=><div key={i} className="card h-48 animate-pulse"/>)}</div>:<div className="grid gap-4 md:grid-cols-3">{st.slice(0,3).map(s=><StationCard key={s.id} s={s}/>)}</div>}</section></div></div>}
