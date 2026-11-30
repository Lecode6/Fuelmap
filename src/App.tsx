import {useEffect} from 'react'
import {Link,NavLink,Route,Routes,useLocation} from 'react-router-dom'
import {AnimatePresence,motion} from 'framer-motion'
import {Home,Map as MapIcon,Fuel,Heart,Calculator,MapPinned,Bell,Menu,User} from 'lucide-react'
import HomePage from './pages/HomePage'
import MapPage from './pages/MapPage'
import {StationsPage,StationDetail,FavoritesPage} from './pages/StationsPages'
import {ReportPage,CalculatorPage} from './pages/ToolsPages'
import {VehiclesPage,ExpensesPage,AlertsPage} from './pages/MorePages'
import {AdminPage} from './pages/AdminFull'
import {ProsPage} from './pages/ProsPage'
import {TripPage,ServicesPage,CommunityPage,NotificationsPage,PlusPage} from './pages/LotA'
import {all} from './nav'
import {LoginPage,RegisterPage,ForgotPage,ProfilePage,SettingsPage} from './pages/AuthPages'
import {useLocal} from './local'
import {useStore} from './store'
const Guard=({children}:{children:React.ReactElement})=>{const s=useLocal(x=>x.session);return s?children:<div className="mx-auto max-w-md p-6"><p className="card p-6 text-center text-sm">Connecte-toi pour accéder à cette page (connexion simulée, compte démo disponible). <Link className="text-brand underline" to="/connexion">Connexion</Link></p></div>}
const links=[['/','Accueil',Home],['/carte','Carte',MapIcon],['/stations','Stations',Fuel],['/favoris','Favoris',Heart],['/plus','Plus',Menu]] as const
export default function App(){const loc=useLocation(),toast=useStore(s=>s.toast),unread=useLocal(s=>s.notifs.filter(n=>!n.read).length),session=useLocal(s=>s.session),theme=useLocal(s=>s.theme);useEffect(()=>{const mq=matchMedia('(prefers-color-scheme: dark)'),ap=()=>document.documentElement.classList.toggle('dark',theme==='dark'||(theme==='system'&&mq.matches));ap();mq.addEventListener('change',ap);return()=>mq.removeEventListener('change',ap)},[theme])
 return <div className="min-h-screen pb-20 md:pb-0">
 <header className="sticky top-0 z-[1000] bg-night text-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
  <NavLink to="/" className="text-xl font-extrabold tracking-tight">FUEL<span className="text-brand">MAP</span></NavLink>
  <nav className="hidden gap-1 overflow-x-auto text-xs md:flex">{all.filter(([t])=>t!=='/notifications').map(([to,l])=><NavLink key={to} to={to} className={({isActive})=>`rounded-full px-3 py-1.5 text-sm transition ${isActive?'bg-brand':'hover:bg-white/10'}`}>{l}</NavLink>)}</nav><NavLink to={session?'/profil':'/connexion'} aria-label="Compte" className="ml-auto p-2 md:ml-2"><User size={20}/></NavLink><NavLink to="/notifications" aria-label="Notifications" className="relative p-2"><Bell size={20}/>{unread>0&&<span className="absolute right-0 top-0 rounded-full bg-red-600 px-1 text-[10px]">{unread}</span>}</NavLink></div></header>
 <AnimatePresence mode="wait"><motion.main key={loc.pathname} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.25}}>
  <Routes><Route path="/" element={<HomePage/>}/><Route path="/carte" element={<MapPage/>}/><Route path="/stations" element={<StationsPage/>}/><Route path="/stations/:id" element={<StationDetail/>}/><Route path="/signaler" element={<ReportPage/>}/><Route path="/favoris" element={<FavoritesPage/>}/><Route path="/calculateur" element={<CalculatorPage/>}/><Route path="/vehicules" element={<Guard><VehiclesPage/></Guard>}/><Route path="/depenses" element={<Guard><ExpensesPage/></Guard>}/><Route path="/alertes" element={<Guard><AlertsPage/></Guard>}/><Route path="/admin" element={<AdminPage/>}/><Route path="/trajets" element={<TripPage/>}/><Route path="/services" element={<ServicesPage/>}/><Route path="/communaute" element={<CommunityPage/>}/><Route path="/notifications" element={<NotificationsPage/>}/><Route path="/plus" element={<PlusPage/>}/><Route path="/connexion" element={<LoginPage/>}/><Route path="/inscription" element={<RegisterPage/>}/><Route path="/mot-de-passe-oublie" element={<ForgotPage/>}/><Route path="/profil" element={<ProfilePage/>}/><Route path="/parametres" element={<SettingsPage/>}/><Route path="/professionnels" element={<ProsPage/>}/><Route path="*" element={<p className="p-8">Page introuvable.</p>}/></Routes></motion.main></AnimatePresence>
 <nav className="fixed inset-x-0 bottom-0 z-[1000] flex justify-around border-t bg-white py-2 md:hidden">{links.map(([to,l,I])=><NavLink key={to} to={to} className={({isActive})=>`flex flex-col items-center px-2 text-[11px] ${isActive?'text-brand':'text-slate2'}`}><I size={20}/>{l}</NavLink>)}</nav>
 <AnimatePresence>{toast&&<motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="fixed bottom-24 left-1/2 z-[2000] -translate-x-1/2 rounded-full bg-night px-5 py-2 text-sm text-white shadow-lg md:bottom-6">{toast}</motion.div>}</AnimatePresence></div>}
