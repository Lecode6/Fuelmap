import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import {zodResolver} from '@hookform/resolvers/zod'
import {z} from 'zod'
import {useLocal} from '../local'
import {useStore} from '../store'
const Box=({t,children}:{t:string;children:React.ReactNode})=><div className="mx-auto max-w-md space-y-4 px-4 py-6"><h1 className="text-2xl font-extrabold">{t}</h1>{children}</div>
const Note=()=><p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Authentification simulée dans ton navigateur : aucune sécurité réelle, aucun mot de passe n'est enregistré ni vérifié. Un vrai compte demandera le futur backend.</p>
const Err=({m}:{m?:string})=>m?<p className="text-xs text-red-600">{m}</p>:null
const email=z.string().email('E-mail invalide'),pwd=z.string().min(6,'6 caractères minimum')
export function LoginPage(){const set=useLocal(s=>s.set),say=useStore(s=>s.say),nav=useNavigate()
 const{register,handleSubmit,formState:{errors}}=useForm<{email:string;password:string}>({resolver:zodResolver(z.object({email,password:pwd}))})
 const enter=(e:string,n:string)=>{set({session:{name:n,email:e}});say('Connecté (simulation)');nav('/profil')}
 return <Box t="Connexion"><Note/><form className="card space-y-3 p-4" onSubmit={handleSubmit(v=>enter(v.email,v.email.split('@')[0]))}>
  <input className="inp" placeholder="E-mail" {...register('email')}/><Err m={errors.email?.message}/><input className="inp" type="password" placeholder="Mot de passe" {...register('password')}/><Err m={errors.password?.message}/>
  <button className="btn-p w-full">Se connecter</button><button type="button" className="btn-o w-full" onClick={()=>enter('demo@fuelmap.exemple','Compte démo')}>Entrer avec le compte démo</button></form>
 <p className="text-sm"><Link className="text-brand" to="/inscription">Créer un compte</Link> · <Link className="text-brand" to="/mot-de-passe-oublie">Mot de passe oublié</Link></p></Box>}
export function RegisterPage(){const set=useLocal(s=>s.set),say=useStore(s=>s.say),nav=useNavigate()
 const{register,handleSubmit,formState:{errors}}=useForm<{name:string;email:string;password:string;confirm:string}>({resolver:zodResolver(z.object({name:z.string().min(2,'Nom requis'),email,password:pwd,confirm:z.string()}).refine(v=>v.password===v.confirm,{path:['confirm'],message:'Les mots de passe diffèrent'}))})
 return <Box t="Inscription"><Note/><form className="card space-y-3 p-4" onSubmit={handleSubmit(v=>{set({session:{name:v.name,email:v.email}});say('Compte créé (simulation)');nav('/profil')})}>
  <input className="inp" placeholder="Nom" {...register('name')}/><Err m={errors.name?.message}/><input className="inp" placeholder="E-mail" {...register('email')}/><Err m={errors.email?.message}/>
  <input className="inp" type="password" placeholder="Mot de passe" {...register('password')}/><Err m={errors.password?.message}/><input className="inp" type="password" placeholder="Confirmer" {...register('confirm')}/><Err m={errors.confirm?.message}/>
  <button className="btn-p w-full">Créer mon compte</button></form><p className="text-sm">Déjà inscrit ? <Link className="text-brand" to="/connexion">Connexion</Link></p></Box>}
export function ForgotPage(){const[sent,setSent]=useState(false)
 const{register,handleSubmit,formState:{errors}}=useForm<{email:string}>({resolver:zodResolver(z.object({email}))})
 return <Box t="Mot de passe oublié"><Note/>{sent?<p className="card p-4 text-sm">Simulation terminée : aucun e-mail n'a été envoyé, car aucun serveur n'est connecté.</p>:<form className="card space-y-3 p-4" onSubmit={handleSubmit(()=>setSent(true))}><input className="inp" placeholder="E-mail" {...register('email')}/><Err m={errors.email?.message}/><button className="btn-p w-full">Envoyer le lien</button></form>}</Box>}
export function ProfilePage(){const{session,vehicles,expenses,set}=useLocal(),{favs,reports}=useStore(),[n,setN]=useState(session?.name??''),say=useStore(s=>s.say),nav=useNavigate()
 if(!session)return <Box t="Profil"><p className="card p-6 text-center text-sm">Tu n'es pas connecté. <Link className="text-brand" to="/connexion">Connexion</Link> · <Link className="text-brand" to="/inscription">Inscription</Link></p></Box>
 return <Box t="Mon profil"><div className="card space-y-3 p-4"><p className="text-sm text-slate2">{session.email}</p><div className="flex gap-2"><input className="inp" value={n} onChange={e=>setN(e.target.value)}/><button className="btn-p" onClick={()=>{if(n.trim().length<2)return say('Nom trop court');set({session:{...session,name:n.trim()}});say('Profil enregistré')}}>Enregistrer</button></div></div>
 <div className="grid grid-cols-2 gap-3 text-center">{([['Favoris',favs.length],['Véhicules',vehicles.length],['Signalements',reports.length],['Dépenses',expenses.length]] as const).map(([l,v])=><div key={l} className="card p-3"><div className="text-2xl font-extrabold text-brand">{v}</div><div className="text-xs text-slate2">{l}</div></div>)}</div>
 <button className="btn-o w-full" onClick={()=>{set({session:null});say('Déconnecté');nav('/')}}>Se déconnecter</button></Box>}
export function SettingsPage(){const{theme,set}=useLocal(),say=useStore(s=>s.say)
 return <Box t="Paramètres"><div className="card space-y-2 p-4"><b className="text-sm">Apparence</b><div className="flex gap-2">{([['light','Clair'],['dark','Sombre'],['system','Système']] as const).map(([k,l])=><button key={k} className={theme===k?'btn-p':'btn-o'} onClick={()=>set({theme:k})}>{l}</button>)}</div></div>
 <div className="card space-y-2 p-4"><b className="text-sm">Données locales</b><p className="text-xs text-slate2">Favoris, signalements, véhicules, dépenses, alertes et session sont stockés dans ce navigateur.</p>
  <button className="btn-o text-red-600" onClick={()=>{if(confirm('Effacer toutes les données locales de FUELMAP ?')){Object.keys(localStorage).filter(k=>k.startsWith('fuelmap')).forEach(k=>localStorage.removeItem(k));say('Données effacées');setTimeout(()=>location.assign('/'),600)}}}>Effacer mes données locales</button></div>
 <p className="text-xs text-slate2">FUELMAP frontend V1 · cartes © OpenStreetMap · données de démonstration identifiées « DÉMO ».</p></Box>}
