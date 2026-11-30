import {useState} from 'react'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {z} from 'zod'
import {Trash2} from 'lucide-react'
import {useStations} from '../hooks'
import {useStore} from '../store'
const schema=z.object({stationId:z.string().min(1,'Choisis une station'),fuel:z.string().min(1),type:z.string().min(1),note:z.string().max(200)})
export function ReportPage(){const{data}=useStations(),{reports,addReport,delReport,say}=useStore()
 const{register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{fuel:'Essence',type:'Disponible',note:''}})
 return <div className="mx-auto max-w-2xl space-y-6 px-4 py-6"><h1 className="text-2xl font-extrabold">Signaler une information</h1>
 <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Signalements locaux de démonstration : enregistrés dans ton navigateur, non transmis aux autres utilisateurs.</p>
 <form className="card space-y-3 p-4" onSubmit={handleSubmit(v=>{addReport({...v,id:crypto.randomUUID(),at:new Date().toISOString()});reset();say('Signalement enregistré localement')})}>
  <select className="inp" {...register('stationId')}><option value="">Station…</option>{data?.stations.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>{errors.stationId&&<p className="text-xs text-red-600">{errors.stationId.message}</p>}
  <div className="grid grid-cols-2 gap-2"><select className="inp" {...register('fuel')}><option>Essence</option><option>Gasoil</option></select>
  <select className="inp" {...register('type')}>{['Disponible','Rupture','Fermeture','Réouverture','Autre'].map(t=><option key={t}>{t}</option>)}</select></div>
  <textarea className="inp" rows={3} placeholder="Précision (optionnel)" {...register('note')}/><button className="btn-p">Envoyer</button></form>
 <section><h2 className="mb-2 font-bold">Mes signalements</h2>{reports.length?<ul className="space-y-2">{reports.map(r=><li key={r.id} className="card flex items-center justify-between p-3 text-sm"><span>{data?.stations.find(s=>s.id===r.stationId)?.name??r.stationId} · {r.fuel} · {r.type}</span>
  <button aria-label="Supprimer" className="text-red-600" onClick={()=>confirm('Supprimer ce signalement ?')&&delReport(r.id)}><Trash2 size={16}/></button></li>)}</ul>:<p className="text-sm text-slate2">Aucun signalement.</p>}</section></div>}
export function CalculatorPage(){const[d,setD]=useState(100),[c,setC]=useState(8),[p,setP]=useState(0)
 const l=d*c/100,cost=l*p
 return <div className="mx-auto max-w-md space-y-3 px-4 py-6"><h1 className="text-2xl font-extrabold">Calculateur de carburant</h1>
 <div className="card space-y-3 p-4">{([['Distance (km)',d,setD],['Consommation (L/100 km)',c,setC],['Prix au litre (saisi par toi)',p,setP]] as const).map(([t,v,f])=><label key={t} className="block text-sm">{t}<input type="number" min={0} className="inp mt-1" value={v} onChange={e=>f(+e.target.value)}/></label>)}
 <div className="rounded-xl bg-mist p-3 text-center"><div className="text-3xl font-extrabold text-brand">{l.toFixed(1)} L</div><div className="text-sm text-slate2">Coût estimé : {Math.round(cost).toLocaleString('fr-FR')} FCFA</div></div>
 <button className="btn-o" onClick={()=>{setD(100);setC(8);setP(0)}}>Réinitialiser</button></div></div>}
