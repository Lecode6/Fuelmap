export type Status='available'|'out'|'uncertain'|'unknown'
export interface Fuel{status:Status;at?:string}
export interface Station{id:string;name:string;brand?:string;district?:string;lat:number;lng:number;open?:boolean;fuels:Record<string,Fuel>;source:'osm'|'demo'}
const h=(n:number)=>new Date(Date.now()-n*36e5).toISOString()
// DONNÉES FICTIVES DE DÉMONSTRATION — aucune station réelle, coordonnées approximatives.
export const demoStations:Station[]=[
{id:'d1',name:'Station Exemple A',brand:'Exemple',district:'Centre-ville (démo)',lat:0.3925,lng:9.4536,open:true,source:'demo',fuels:{Essence:{status:'available',at:h(1)},Gasoil:{status:'available',at:h(1)}}},
{id:'d2',name:'Station Exemple B',brand:'Exemple',district:'Akanda (démo)',lat:0.5,lng:9.35,open:true,source:'demo',fuels:{Essence:{status:'out',at:h(2)},Gasoil:{status:'uncertain',at:h(8)}}},
{id:'d3',name:'Station Exemple C',district:'Owendo (démo)',lat:0.29,lng:9.5,open:false,source:'demo',fuels:{Essence:{status:'unknown'},Gasoil:{status:'available',at:h(30)}}}]
export type Fresh='recent'|'check'|'expired'|'none'
export const freshness=(at?:string):Fresh=>{if(!at)return'none';const x=(Date.now()-+new Date(at))/36e5;return x<3?'recent':x<12?'check':'expired'}
export const stationColor=(s:Station)=>{const f=Object.values(s.fuels);
 if(f.some(x=>x.status==='available'&&freshness(x.at)==='recent'))return'#16A34A'
 if(f.length&&f.every(x=>x.status==='out'&&freshness(x.at)!=='expired'))return'#DC2626'
 if(f.some(x=>x.status!=='unknown'&&freshness(x.at)!=='expired'))return'#F59E0B'
 return'#94A3B8'}
export const norm=(t:string)=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
