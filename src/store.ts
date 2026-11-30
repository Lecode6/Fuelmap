import {create} from 'zustand'
import {persist} from 'zustand/middleware'
export interface Report{id:string;stationId:string;fuel:string;type:string;note:string;at:string}
interface S{favs:string[];toggleFav:(id:string)=>void;reports:Report[];addReport:(r:Report)=>void;delReport:(id:string)=>void;toast:string;say:(m:string)=>void}
export const useStore=create<S>()(persist((set,get)=>({favs:[],reports:[],toast:'',
 toggleFav:id=>set(s=>({favs:s.favs.includes(id)?s.favs.filter(x=>x!==id):[...s.favs,id]})),
 addReport:r=>set(s=>({reports:[r,...s.reports]})),delReport:id=>set(s=>({reports:s.reports.filter(r=>r.id!==id)})),
 say:m=>{set({toast:m});setTimeout(()=>get().toast===m&&set({toast:''}),2500)}}),{name:'fuelmap:store',partialize:s=>({favs:s.favs,reports:s.reports})}))
