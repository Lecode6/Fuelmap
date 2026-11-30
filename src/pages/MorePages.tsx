import {useState} from 'react'
import {Trash2,Car,ShieldAlert} from 'lucide-react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,PieChart,Pie,Cell} from 'recharts'
import {useLocal} from '../local'
import {useStore} from '../store'
import {useStations} from '../hooks'
const uid=()=>crypto.randomUUID()
const In=({l,...p}:{l:string}&React.InputHTMLAttributes<HTMLInputElement>)=><label className="block text-xs">{l}<input className="inp mt-1" {...p}/></label>
const Empty=({t}:{t:string})=><p className="card p-6 text-center text-sm text-slate2">{t}</p>
const Wrap=({t,children}:{t:string;children:React.ReactNode})=><div className="mx-auto max-w-4xl space-y-4 px-4 py-6"><h1 className="text-2xl font-extrabold">{t}</h1>{children}</div>
export function VehiclesPage(){const{vehicles,selected,set}=useLocal(),say=useStore(s=>s.say)
 const[f,setF]=useState({brand:'',model:'',year:2020,fuel:'Essence',cons:8,km:0}),up=(k:string)=>(e:any)=>setF({...f,[k]:e.target.type==='number'?+e.target.value:e.target.value})
 return <Wrap t="Mes véhicules"><form className="card grid gap-3 p-4 md:grid-cols-3" onSubmit={e=>{e.preventDefault();if(!f.brand||!f.model)return say('Marque et modèle requis');const v={...f,id:uid()};set({vehicles:[...vehicles,v],selected:selected||v.id});say('Véhicule ajouté')}}>
  <In l="Marque" value={f.brand} onChange={up('brand')}/><In l="Modèle" value={f.model} onChange={up('model')}/><In l="Année" type="number" value={f.year} onChange={up('year')}/>
  <label className="text-xs">Carburant<select className="inp mt-1" value={f.fuel} onChange={up('fuel')}><option>Essence</option><option>Gasoil</option></select></label>
  <In l="Conso (L/100 km)" type="number" value={f.cons} onChange={up('cons')}/><In l="Kilométrage" type="number" value={f.km} onChange={up('km')}/><button className="btn-p md:col-span-3">Ajouter</button></form>
 {vehicles.length?<div className="grid gap-3 md:grid-cols-2">{vehicles.map(v=><div key={v.id} className={`card p-4 ${selected===v.id?'ring-2 ring-brand':''}`}><div className="flex justify-between"><b className="flex items-center gap-2"><Car size={16}/>{v.brand} {v.model} ({v.year})</b>
  <button aria-label="Supprimer" className="text-red-600" onClick={()=>confirm('Supprimer ce véhicule ?')&&set({vehicles:vehicles.filter(x=>x.id!==v.id),selected:selected===v.id?'':selected})}><Trash2 size={16}/></button></div>
  <p className="text-sm text-slate2">{v.fuel} · {v.cons} L/100 km · {v.km.toLocaleString('fr-FR')} km</p><button className="btn-o mt-2" onClick={()=>set({selected:v.id})}>{selected===v.id?'Sélectionné':'Sélectionner'}</button></div>)}</div>:<Empty t="Aucun véhicule enregistré."/>}</Wrap>}
export function ExpensesPage(){const{expenses,set}=useLocal(),say=useStore(s=>s.say)
 const[f,setF]=useState({date:new Date().toISOString().slice(0,10),liters:0,amount:0,fuel:'Essence'})
 const sum=(d:number)=>expenses.filter(e=>Date.now()-+new Date(e.date)<d*864e5).reduce((a,e)=>a+e.amount,0)
 const byDay=[...expenses].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>({d:e.date.slice(5),amount:e.amount}))
 const byFuel=Object.entries(expenses.reduce((m:Record<string,number>,e)=>({...m,[e.fuel]:(m[e.fuel]||0)+e.amount}),{})).map(([name,value])=>({name,value}))
 return <Wrap t="Mes dépenses"><div className="grid grid-cols-3 gap-3 text-center">{([['Semaine',sum(7)],['Mois',sum(30)],['Litres',expenses.reduce((a,e)=>a+e.liters,0)]] as const).map(([l,v])=><div key={l} className="card p-3"><div className="text-xl font-extrabold text-brand">{Math.round(v).toLocaleString('fr-FR')}</div><div className="text-xs text-slate2">{l}{l!=='Litres'&&' (FCFA)'}</div></div>)}</div>
 <form className="card grid gap-3 p-4 md:grid-cols-5" onSubmit={e=>{e.preventDefault();if(f.amount<=0)return say('Montant requis');set({expenses:[...expenses,{...f,id:uid()}]});say('Plein enregistré')}}>
  <In l="Date" type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/><In l="Litres" type="number" value={f.liters} onChange={e=>setF({...f,liters:+e.target.value})}/><In l="Montant (FCFA)" type="number" value={f.amount} onChange={e=>setF({...f,amount:+e.target.value})}/>
  <label className="text-xs">Carburant<select className="inp mt-1" value={f.fuel} onChange={e=>setF({...f,fuel:e.target.value})}><option>Essence</option><option>Gasoil</option></select></label><button className="btn-p self-end">Ajouter</button></form>
 {expenses.length?<div className="grid gap-4 md:grid-cols-2"><div className="card h-64 p-3"><ResponsiveContainer><BarChart data={byDay}><XAxis dataKey="d"/><YAxis/><Tooltip/><Bar dataKey="amount" fill="#16A34A" radius={6}/></BarChart></ResponsiveContainer></div>
  <div className="card h-64 p-3"><ResponsiveContainer><PieChart><Pie data={byFuel} dataKey="value" nameKey="name" label>{byFuel.map((_,i)=><Cell key={i} fill={['#16A34A','#101C2C','#F59E0B'][i%3]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div></div>:<Empty t="Aucune dépense enregistrée : ajoute ton premier plein."/>}
 {expenses.length>0&&<ul className="space-y-1 text-sm">{[...expenses].reverse().map(e=><li key={e.id} className="card flex justify-between p-2"><span>{e.date} · {e.fuel} · {e.liters} L</span><span>{e.amount.toLocaleString('fr-FR')} FCFA <button aria-label="Supprimer" className="ml-2 text-red-600" onClick={()=>set({expenses:expenses.filter(x=>x.id!==e.id)})}><Trash2 size={14} className="inline"/></button></span></li>)}</ul>}</Wrap>}
export function AlertsPage(){const{alerts,set}=useLocal(),{data}=useStations(),[sid,setSid]=useState(''),[kind,setKind]=useState('Disponibilité')
 return <Wrap t="Alertes"><p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Alertes simulées localement : aucune notification réelle n'est envoyée (aucun service push connecté).</p>
 <div className="card flex flex-wrap gap-2 p-4"><select className="inp !w-auto" value={sid} onChange={e=>setSid(e.target.value)}><option value="">Station…</option>{data?.stations.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>
  <select className="inp !w-auto" value={kind} onChange={e=>setKind(e.target.value)}>{['Disponibilité','Rupture','Réouverture'].map(k=><option key={k}>{k}</option>)}</select>
  <button className="btn-p" disabled={!sid} onClick={()=>set({alerts:[...alerts,{id:uid(),stationId:sid,kind,on:true}]})}>Créer l'alerte</button></div>
 {alerts.length?<ul className="space-y-2">{alerts.map(a=><li key={a.id} className="card flex items-center justify-between p-3 text-sm"><span>{a.kind} · {data?.stations.find(s=>s.id===a.stationId)?.name??a.stationId}</span>
  <span className="flex items-center gap-3"><label className="flex items-center gap-1"><input type="checkbox" checked={a.on} onChange={()=>set({alerts:alerts.map(x=>x.id===a.id?{...x,on:!x.on}:x)})}/>Active</label><button aria-label="Supprimer" className="text-red-600" onClick={()=>set({alerts:alerts.filter(x=>x.id!==a.id)})}><Trash2 size={16}/></button></span></li>)}</ul>:<Empty t="Aucune alerte configurée."/>}</Wrap>}
