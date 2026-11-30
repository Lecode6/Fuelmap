import {useEffect,useRef} from 'react'
// Adapté de 21st.dev (shadcnstore / motion-sliding-tabs) aux couleurs FUELMAP.
const EASE='cubic-bezier(0.22, 1, 0.36, 1)'
export interface TabItem{value:string;label:string}
export default function SlidingTabs({items,value,onValueChange,label,shape='pill',durationMs=250}:{items:ReadonlyArray<TabItem>;value:string;onValueChange:(v:string)=>void;label:string;shape?:'pill'|'rounded';durationMs?:number}){
 const pill=useRef<HTMLSpanElement>(null),tabs=useRef<Array<HTMLButtonElement|null>>([]),mounted=useRef(false)
 const idx=Math.max(0,items.findIndex(i=>i.value===value)),cur=useRef(idx);cur.current=idx
 const move=(i:number,animate:boolean)=>{const t=tabs.current[i],p=pill.current;if(!t||!p)return
  const prev=p.style.transition;if(!animate)p.style.transition='none'
  p.style.transform=`translateX(${t.offsetLeft}px)`;p.style.width=`${t.offsetWidth}px`
  if(!animate){void p.offsetWidth;p.style.transition=prev}}
 useEffect(()=>{if(!mounted.current){mounted.current=true;return};move(idx,true)},[idx])
 useEffect(()=>{const f=requestAnimationFrame(()=>move(cur.current,false)),r=()=>move(cur.current,false);addEventListener('resize',r);return()=>{cancelAnimationFrame(f);removeEventListener('resize',r)}},[items.length])
 const R=shape==='pill'?'rounded-full':'rounded-lg'
 return <div role="tablist" aria-label={label} className={`relative inline-flex items-center gap-[3px] bg-slate-200/70 p-[3px] dark:bg-white/10 ${R}`}>
  <span ref={pill} aria-hidden className={`pointer-events-none absolute left-0 top-[3px] z-0 h-[30px] w-0 bg-white shadow-sm dark:bg-slate-600 motion-reduce:transition-none ${R}`} style={{transition:`transform ${durationMs}ms ${EASE}, width ${durationMs}ms ${EASE}`}}/>
  {items.map((it,i)=>{const sel=it.value===value
   return <button key={it.value} ref={el=>{tabs.current[i]=el}} type="button" role="tab" aria-selected={sel} tabIndex={sel?0:-1} onClick={()=>!sel&&onValueChange(it.value)}
    className={`relative z-10 h-[30px] whitespace-nowrap px-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${R} ${sel?'text-night dark:text-white':'text-slate2'}`} style={{transition:`color ${durationMs}ms ${EASE}`}}>{it.label}</button>})}</div>}
