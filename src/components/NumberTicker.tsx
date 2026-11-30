import {useEffect,useState} from 'react'
// Adapté de 21st.dev (shadcnspace / number-ticker-01) : relance au changement de valeur, respecte « réduire les animations ».
export default function NumberTicker({end,start=0,duration=1.5,decimals=0,prefix='',suffix='',className}:{end:number;start?:number;duration?:number;decimals?:number;prefix?:string;suffix?:string;className?:string}){
 const[value,setValue]=useState(start)
 useEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setValue(end);return}
  let frame=0,t0=0
  const tick=(t:number)=>{if(!t0)t0=t;const p=Math.min((t-t0)/(duration*1000),1),e=1-Math.pow(1-p,3);setValue(start+(end-start)*e);if(p<1)frame=requestAnimationFrame(tick)}
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[start,end,duration])
 return <span className={className}>{prefix}{value.toFixed(decimals)}{suffix}</span>}
