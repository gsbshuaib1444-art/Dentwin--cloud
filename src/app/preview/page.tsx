'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Patient, Poster } from '../../components/Poster';

type Snapshot={patient:Patient;previews:Record<string,string>};

export default function PreviewPage(){
 const router=useRouter();
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
 useEffect(()=>{
  try{
   const raw=sessionStorage.getItem('dentwin-poster-preview');
   if(raw){setSnapshot(JSON.parse(raw) as Snapshot);}
  }catch{}
 },[]);
 function printPoster(){window.print();}
 return <main className="preview-page">
  <div className="preview-toolbar no-print">
   <button className="light" onClick={()=>router.back()}>← Back to data collection</button>
   <h2>Poster preview</h2>
   <button onClick={printPoster}>Print / Save PDF</button>
  </div>
  {snapshot?<Poster patient={snapshot.patient} previews={snapshot.previews} onPrint={printPoster}/>:<div className="empty"><h2>Preview not available</h2><p>Return to the data collection page and select Preview Poster.</p><button onClick={()=>router.push('/')}>Back to DENTWIN</button></div>}
 </main>;
}
