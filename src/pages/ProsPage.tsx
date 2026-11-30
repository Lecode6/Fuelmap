import SlidingTabs from '../components/SlidingTabs'
import {useState} from 'react'
import {useLocal} from '../local'
import {useStore} from '../store'
import {norm} from '../data'
// Annuaire FICTIF de démonstration : aucun professionnel réel.
const PROS=[['p1','Mécanique Exemple 1','Mécanicien','Moteur, freins, vidange'],['p2','Mécanique Exemple 2','Mécanicien','Entretien courant'],['p3','Auto-Électricité Exemple','Électricien auto','Batterie, alternateur, diagnostic'],['p4','Carrosserie Exemple','Carrossier','Réparation et peinture'],['p5','Dépannage Exemple','Dépanneur','Remorquage, panne sèche']] as const
export function ProsPage(){const[cat,setCat]=useState('Tous'),[q,setQ]=useState(''),[sel,setSel]=useState<string>(''),[msg,setMsg]=useState(''),{notifs,set}=useLocal(),say=useStore(s=>s.say)
 const list=PROS.filter(p=>(cat==='Tous'||p[2]===cat)&&norm(p[1]+p[3]).includes(norm(q))),cur=PROS.find(p=>p[0]===sel)
 return <div className="mx-auto max-w-4xl space-y-4 px-4 py-6"><h1 className="text-2xl font-extrabold">Professionnels automobiles</h1>
 <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Annuaire de DÉMONSTRATION : ces professionnels sont fictifs. Les demandes de contact sont simulées localement.</p>
 <div className="flex flex-wrap gap-2"><div className="max-w-full overflow-x-auto"><SlidingTabs label="Métiers" value={cat} onValueChange={setCat} items={['Tous','Mécanicien','Électricien auto','Carrossier','Dépanneur'].map(c=>({value:c,label:c}))}/></div><input className="inp max-w-[200px]" placeholder="Rechercher…" value={q} onChange={e=>setQ(e.target.value)}/></div>
 {list.length?<div className="grid gap-3 md:grid-cols-2">{list.map(p=><button key={p[0]} onClick={()=>setSel(p[0])} className={`card p-4 text-left transition hover:-translate-y-0.5 ${sel===p[0]?'ring-2 ring-brand':''}`}><b>{p[1]}</b><div className="text-xs text-slate2">{p[2]} · {p[3]}</div></button>)}</div>:<p className="card p-6 text-center text-sm text-slate2">Aucun professionnel trouvé.</p>}
 {cur&&<div className="card space-y-2 p-4"><b>{cur[1]}</b><p className="text-sm text-slate2">{cur[2]} · {cur[3]} · Source : démo (fictif).</p><textarea className="inp" rows={2} placeholder="Ton besoin…" value={msg} onChange={e=>setMsg(e.target.value)}/>
  <button className="btn-p" disabled={!msg.trim()} onClick={()=>{set({notifs:[{id:crypto.randomUUID(),title:'Demande simulée à '+cur[1],body:msg,at:new Date().toISOString(),read:false},...notifs]});setMsg('');say('Demande enregistrée (simulation)')}}>Demander un contact</button></div>}</div>}
