import {useQuery} from '@tanstack/react-query'
import {loadStations} from './services'
import {useLocal} from './local'
export const useStations=()=>{const q=useQuery({queryKey:['stations'],queryFn:()=>loadStations(),staleTime:36e5}),extra=useLocal(s=>s.adminStations)
 return{...q,data:q.data?{...q.data,stations:[...q.data.stations,...extra]}:q.data}}
