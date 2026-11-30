import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import {Station} from './data'
export interface Vehicle{id:string;brand:string;model:string;year:number;fuel:string;cons:number;km:number}
export interface Expense{id:string;date:string;liters:number;amount:number;fuel:string}
export interface Alert{id:string;stationId:string;kind:string;on:boolean}
export interface Post{id:string;type:string;title:string;body:string;at:string;demo?:boolean}
export interface Notif{id:string;title:string;body:string;at:string;read:boolean}
interface L{adminServices:{id:string;name:string;cat:string;lat:number;lng:number;demo?:boolean}[];hiddenCats:string[];log:{id:string;at:string;text:string}[];brands:string[];users:{id:string;name:string;email:string;active:boolean}[];session:{name:string;email:string}|null;theme:'light'|'dark'|'system';posts:Post[];notifs:Notif[];vehicles:Vehicle[];selected:string;expenses:Expense[];alerts:Alert[];adminStations:Station[];admin:boolean;decided:Record<string,'validé'|'rejeté'>;set:(p:Partial<L>)=>void}
// Stockage local de démonstration : remplaçable par des appels API.
export const useLocal=create<L>()(persist(set=>({adminServices:[],hiddenCats:[],log:[],brands:['Gabon Oil','PetroGabon','TotalEnergies','OLA Energy'],users:[{id:'u1',name:'Utilisateur démo 1',email:'demo1@exemple.test',active:true},{id:'u2',name:'Utilisateur démo 2',email:'demo2@exemple.test',active:true}],session:null,theme:'system',posts:[{id:'p1',type:'Info',title:'Exemple : file d\'attente courte',body:'Publication d\'exemple (démo), non vérifiée.',at:new Date().toISOString(),demo:true},{id:'p2',type:'Rupture',title:'Exemple : essence épuisée',body:'Publication d\'exemple (démo), non vérifiée.',at:new Date().toISOString(),demo:true}],notifs:[{id:'n1',title:'Bienvenue sur FUELMAP',body:'Les notifications sont simulées localement.',at:new Date().toISOString(),read:false}],vehicles:[],selected:'',expenses:[],alerts:[],adminStations:[],admin:false,decided:{},set:p=>set(p)}),{name:'fuelmap:local'}))

export const logAct=(text:string)=>useLocal.setState(s=>({log:[{id:crypto.randomUUID(),at:new Date().toISOString(),text},...s.log].slice(0,100)}))
