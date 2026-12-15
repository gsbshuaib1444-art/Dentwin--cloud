'use client';

export type Patient = {
  id: string; study_id: string; age: string|null; nickname: string|null; dentition: string|null;
  visit_date: string|null; dmft: number|null; DMFT: number|null; plaque: string|null; risk: string|null;
  findings: string|null; explanation: string|null; brushing: string|null; fluoride: string|null; frankl_behavior?:string|null; pain_score?:number|null; pain_scale?:string|null; pain_face?:number|null; treatment_plan?:string[]|null; iopa_photo?:string|null; opg_photo?:string|null; radiographic_findings?:string|null; radiographic_interpretation?:string|null; explanation_tamil?:string|null;
  sugar: string|null; supervision: string|null; action1: string|null; action2: string|null;
  action3: string|null; recall: string|null; department: string|null; photos: Record<string,string>;
};

export const photoSlots = [{key:'front',label:'Front view'},{key:'upper',label:'Upper teeth'},{key:'lower',label:'Lower teeth'},{key:'closeup',label:'Finding close-up'},{key:'iopa_photo',label:'IOPA'},{key:'opg_photo',label:'OPG'}];

export function Poster({patient:p,previews,onPrint}:{patient:Patient,previews:Record<string,string>,onPrint:()=>void}){
 const photos=photoSlots.filter(s=>p.photos?.[s.key]);
 return <><div className="posterhead"><div><h2>My Bright Smile{p.nickname?' · '+p.nickname:''}!</h2><p>A special smile report just for you</p></div><span className="cartoon">🦷🐻</span></div><div className="posterbody">
 <div className="stats"><div><small>MY AGE</small><b>{p.age||'—'}</b></div><div><small>MY TEETH</small><b>{p.dentition||'—'}</b></div><div><small>MY DENTAL CHECK</small><b>d {p.dmft??'—'} / D {p.DMFT??'—'}</b></div><div><small>MY SMILE RISK</small><b>{p.risk||'—'}</b></div></div>
 <div className="postergrid"><article><h3>🔎 What did we find?</h3><p>{p.findings||'No findings entered.'}</p><p>{p.explanation||'Your dentist will explain what was found and what it means for your teeth.'}</p></article><article><h3>🌈 My smile habits</h3><ul><li>🪥 Brushing: {p.brushing||'Not recorded'}</li><li>✨ Fluoride toothpaste: {p.fluoride||'Not recorded'}</li><li>🍬 Sugary snacks: {p.sugar||'Not recorded'}</li><li>👨‍👩‍👧 Parent help: {p.supervision||'Not recorded'}</li></ul></article></div>
 <article className="photoarticle"><h3>📸 Let's look at my teeth!</h3><div className="photogrid">{photos.length?photos.map(s=><figure key={s.key}>{previews[s.key]?<img src={previews[s.key]} alt={s.label}/>:<div className="photoplace">Photo saved in cloud<br/>Print dashboard to load it</div>}<figcaption>{s.label}</figcaption></figure>):<p>No photographs uploaded.</p>}</div></article>
 <article className="actionarticle"><h3>🦸 My super smile action plan</h3><div className="actiongrid">{[p.action1,p.action2,p.action3].filter(Boolean).map((a,i)=><div key={i}><b>{['1️⃣ First step','2️⃣ Next step','3️⃣ Super step'][i]}</b>{a}</div>)}</div><p className="remember">🐰 Remember: Brush in the morning and before bed, choose water often, and visit your dentist as advised!</p></article>
 <footer>Study ID: {p.study_id} · Department: {p.department||'Paedodontics'} · Visit: {p.visit_date||'—'} · Recall: {p.recall||'As advised'}</footer>
 <button className="no-print printbtn" onClick={onPrint}>Print / Save this child's poster as PDF</button></div></>;
}
