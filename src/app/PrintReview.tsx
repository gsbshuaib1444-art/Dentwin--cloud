'use client';

import React, { useEffect, useMemo, useState } from 'react';

type PrintReviewProps = {
  patient: any;
  previews?: Record<string, string>;
  onClose?: () => void;
};

function value(v: any, fallback = '') {
  if (v === null || v === undefined || v === '') return fallback;
  if (Array.isArray(v)) return v.length ? v.join(', ') : fallback;
  return String(v);
}
function joinLines(items: Array<[string, any]>) {
  return items.filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))
    .map(([label, v]) => label + ': ' + value(v)).join('  •  ');
}
function Card({ title, children, className = '' }: any) {
  return <section className={'pr-card ' + className}><h2>{title}</h2><div>{children}</div></section>;
}
function Field({ label, children }: any) {
  if (children === null || children === undefined || children === '') return null;
  return <div className="pr-field"><span>{label}</span><strong>{children}</strong></div>;
}
function has(v: any) { return v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0); }

export default function PrintReview({ patient: p, previews = {}, onClose }: PrintReviewProps) {
  const [printing, setPrinting] = useState(false);
  const treatment = Array.isArray(p?.treatment_plan) ? p.treatment_plan : [];
  const selectedPhotos = [
    ['front', 'Frontal'], ['right_molar', 'Right molar'], ['left_molar', 'Left molar'],
    ['upper', 'Upper'], ['lower', 'Lower'], ['closeup', 'Clinical close-up'],
    ['iopa_photo', 'IOPA'], ['opg_photo', 'OPG']
  ].filter(([key]) => !!previews[key as string]);
  const nextRecall = p?.recall || '';
  const actions = [p?.action1, p?.action2, p?.action3].filter(Boolean);
  const dmft = Number(p?.dmft || 0) + Number(p?.DMFT || 0);
  const history = joinLines([
    ['Medical history', p?.medical_history], ['First dental visit', p?.first_dental_visit ? 'Yes' : null],
    ['Special healthcare needs', p?.disabilities], ['Oral habits', p?.habits],
    ['Behaviour management', p?.behaviour_management ? (p?.behaviour_management_methods || []).join(', ') || 'Required' : null]
  ]);
  const habits = joinLines([
    ['Brushing', p?.brushing], ['Fluoride toothpaste', p?.fluoride],
    ['Parent supervision', p?.supervision], ['Between-meal snacking', p?.between_meal_snacking],
    ['Snacking frequency', p?.snacking_frequency], ['Sweet score', p?.sweet_score == null ? null : String(p.sweet_score) + (p?.sweet_score_interpretation ? ' · ' + p.sweet_score_interpretation : '')]
  ]);
  const occlusion = joinLines([
    ['Primary dentition', p?.occlusion_primary_detail], ['Permanent dentition', p?.occlusion_permanent_detail],
    ['Occlusion', p?.occlusion]
  ]);
  const radiology = joinLines([
    ['Radiographic findings', p?.radiographic_interpretation || p?.radiographic_findings]
  ]);
  const treatmentText = treatment.map((item: string, i: number) => (i + 1) + '. ' + item).join('   |   ');
  const postOps = treatment.map((item: string) => item.split(' – ')[0]).filter(Boolean);
  const consent = p?.consentStatus || '';
  const sweetData = p?.sweet_score_data || {};
  const calculatedSweetScore = Number(p?.sweet_score ?? (Number(sweetData.liquid?.frequency || 0) * 5 + Number(sweetData.sticky_solid?.frequency || 0) * 10 + Number(sweetData.slowly_dissolving?.frequency || 0) * 15));
  const hasSweetData = !!(sweetData.liquid?.frequency || sweetData.sticky_solid?.frequency || sweetData.slowly_dissolving?.frequency);
  const preventiveAdvice: Array<{ title: string; text: string }> = [];
  const needsBrushingAdvice = p?.brushing === 'Once daily' || p?.brushing === 'Less than daily';
  const needsFluorideAdvice = p?.fluoride === 'No' || p?.fluoride === 'Not sure';
  const needsSupervisionAdvice = p?.supervision === 'No' || p?.supervision === 'Rarely' || p?.supervision === 'Sometimes';
  if (needsBrushingAdvice || needsFluorideAdvice || needsSupervisionAdvice) {
    const advice: string[] = [];
    if (needsBrushingAdvice) advice.push('Brush twice daily, including before bedtime');
    if (needsFluorideAdvice) advice.push('use age-appropriate fluoride toothpaste');
    if (needsSupervisionAdvice) advice.push('have a parent supervise brushing');
    preventiveAdvice.push({ title: 'Brushing and fluoride', text: advice.join('; ') + '.' });
  }
  const hasFrequentSnacking = p?.between_meal_snacking === 'Yes' || (p?.snacking_frequency && p.snacking_frequency !== 'No');
  const hasSugaryFoodRisk = (hasSweetData && calculatedSweetScore > 5) || Number(sweetData.sticky_solid?.frequency || 0) > 0 || Number(sweetData.slowly_dissolving?.frequency || 0) > 0;
  const hasSugaryDrinkRisk = Number(sweetData.liquid?.frequency || 0) > 0;
  if (hasFrequentSnacking || hasSugaryFoodRisk || hasSugaryDrinkRisk) {
    const advice: string[] = [];
    if (hasSugaryFoodRisk) advice.push('limit sweets, sticky treats and sugary snacks');
    if (hasSugaryDrinkRisk) advice.push('choose water instead of sweetened drinks');
    if (hasFrequentSnacking) advice.push('keep snacks to planned times');
    preventiveAdvice.push({ title: 'Sugar and snacking', text: advice.join('; ') + '.' });
  }

  useEffect(() => {
    document.title = 'DENTWIN · Print Review · ' + (p?.study_id || 'Patient');
  }, [p?.study_id]);

  function printDocument() {
    setPrinting(true);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => setPrinting(false), 700);
    }, 80);
  }

  if (!p) return <main className="pr-shell"><p>Print Review is unavailable. Return to the poster preview and open it again.</p></main>;

  return <main className="pr-shell">
    <div className="pr-toolbar no-print">
      <div><b>DENTWIN · PRINT REVIEW</b><span>Two-page A4 landscape clinical summary</span></div>
      <div className="pr-toolbar-actions"><button type="button" className="pr-secondary" onClick={onClose || (() => window.close())}>← Back</button><button type="button" onClick={printDocument}>{printing ? 'Preparing…' : 'Print / Save as PDF'}</button></div>
    </div>
    <div className="pr-document">
      <article className="pr-page">
        <header className="pr-header">
          <div><div className="pr-brand">DENTWIN <span>· MY BRIGHT SMILE</span></div><h1>Paediatric Dental Assessment</h1><p>Clinical review · Page 1 of 2</p></div>
          <div className="pr-id"><span>STUDY ID</span><b>{value(p.study_id)}</b><small>{value(p.visit_date, '')}</small></div>
        </header>
        <Card title="Patient & visit details" className="pr-blue">
          <div className="pr-grid pr-grid-4">
            <Field label="Child's name">{value(p.nickname)}</Field><Field label="Age / gender">{[p.age, p.gender].filter(Boolean).join(' · ')}</Field>
            <Field label="Dentition">{value(p.dentition)}</Field>
            <Field label="Parent / guardian">{value(p.parent_guardian_name)}</Field><Field label="Relationship">{value(p.parent_guardian_relationship)}</Field>
            <Field label="Regional language">{value(p.regional_language)}</Field><Field label="Visit date">{value(p.visit_date)}</Field>
          </div>
        </Card>
        <div className="pr-columns">
          <div className="pr-stack">
            <Card title="Presenting concern & history" className="pr-violet">
              {has(p.chief_complaint) && <p><b>Chief complaint:</b> {p.chief_complaint}</p>}
              {has(p.history_present_illness) && <p><b>History of presenting illness:</b> {p.history_present_illness}</p>}
              {has(history) && <p><b>Medical / developmental context:</b> {history}</p>}
            </Card>
            <Card title="Clinical examination & findings" className="pr-amber">
              {has(p.findings) && <p><b>Clinical findings:</b> {p.findings}</p>}
              {has(p.explanation) && <p><b>Clinical explanation:</b> {p.explanation}</p>}
              {has(p.plaque) && <p><b>Oral hygiene / plaque:</b> {p.plaque}</p>}
              {has(p.risk) && <p><b>Risk assessment:</b> {p.risk}</p>}
              {has(occlusion) && <p><b>Occlusion:</b> {occlusion}</p>}
              {(p.DMFT != null || p.dmft != null) && <p><b>DMFT / dmft:</b> {value(p.DMFT)}{p.DMFT != null && p.dmft != null ? ' / ' : ''}{value(p.dmft)} <span className="pr-muted">· Combined score: {dmft}</span></p>}
              {p.dmft_chart && Object.entries(p.dmft_chart).some(([, v]) => !!v) && <p><b>Tooth chart:</b> {Object.entries(p.dmft_chart).filter(([, v]) => !!v).map(([tooth, status]) => tooth + ' (' + status + ')').join(', ')}</p>}
            </Card>
          </div>
          <div className="pr-stack">
            <Card title="Comfort & cooperation" className="pr-pink">
              <div className="pr-grid pr-grid-2">
                <Field label="Pain score">{p.pain_face != null || p.pain_score != null ? (p.pain_face ?? p.pain_score) + ' / 10' : ''}</Field>
                <Field label="Pain scale">{value(p.pain_scale)}</Field>
                <Field label="Anxiety score">{p.anxiety_score == null ? '' : p.anxiety_score + ' / 5'}</Field>
                <Field label="Frankl behaviour">{value(p.frankl_behavior)}</Field>
              </div>
            </Card>
            <Card title="Oral health habits & diet" className="pr-green">
              {has(habits) && <p>{habits}</p>}
              {p.sweet_score_data && <div className="pr-small-table">{Object.entries(p.sweet_score_data).map(([key, entry]: any) => <div key={key}><b>{key.replaceAll('_', ' ')}</b><span>{value(entry?.foods, '—')}</span><span>Frequency: {value(entry?.frequency, '0')}</span></div>)}</div>}
            </Card>
          </div>
        </div>
        {selectedPhotos.length > 0 && <Card title="Clinical photographs & radiographs" className="pr-slate">{has(radiology) && <p><b>Radiographic findings:</b> {radiology}</p>}<div className="pr-photo-row">{selectedPhotos.map(([key, label]) => <figure key={key as string}><img src={previews[key as string]} alt={label as string}/><figcaption>{label}</figcaption></figure>)}</div></Card>}
        <footer className="pr-footer"><span>Confidential clinical record · For use by the treating dental team</span><b>DENTWIN · 01 / 02</b></footer>
      </article>

      <article className="pr-page">
        <header className="pr-header">
          <div><div className="pr-brand">DENTWIN <span>· TREATMENT & FOLLOW-UP</span></div><h1>Diagnosis, Treatment & Care Plan</h1><p>Clinical review · Page 2 of 2</p></div>
          <div className="pr-id"><span>STUDY ID</span><b>{value(p.study_id)}</b><small>{value(p.nickname)}</small></div>
        </header>
        <Card title="Final diagnosis" className="pr-violet">
          {has(p.final_diagnosis) && <p className="pr-diagnosis">{p.final_diagnosis}</p>}
        </Card>
        <Card title="Consolidated treatment plan" className="pr-blue pr-treatment">
          {treatment.length ? <div className="pr-treatment-items">{treatment.map((item: string, i: number) => <div key={i}><b>{i + 1}.</b><span>{item}</span></div>)}</div> : null}
          {p.treatment_parent_explanation_en && <p className="pr-treatment-note"><b>Clinical notes:</b> {String(p.treatment_parent_explanation_en).replace(/\n+/g, ' · ')}</p>}
        </Card>
        <div className="pr-columns">
          <div className="pr-stack">
            <Card title="Anaesthesia & behaviour management" className="pr-pink">
              {has(p.anesthesia) && <p><b>Anaesthesia:</b> {p.anesthesia}</p>}
              {has(p.anesthesia_type) && <p><b>Technique:</b> {value(p.anesthesia_type)}</p>}
              {p.behaviour_management === true && <p><b>Behaviour management:</b> {value(p.behaviour_management_methods, 'Required')}</p>}
            </Card>
            <Card title="Priority actions" className="pr-amber">
              {actions.length ? <ol>{actions.map((action: string, i: number) => <li key={i}>{action}</li>)}</ol> : null}
            </Card>
          </div>
          <div className="pr-stack">
            <Card title="Recall & next visit" className="pr-green">
              <div className="pr-grid pr-grid-2"><Field label="Recall interval">{nextRecall}</Field><Field label="Next visit">{value(p.next_visit_date || p.recall_date)}</Field></div>
            </Card>
            {has(consent) && <Card title="Consent status" className="pr-slate"><p><b>Recorded status:</b> {consent}</p></Card>}
            {(has(p.treatment_parent_explanation_en || p.clinical_parent_explanation_en) || has(p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil)) && <Card title="Clinician notes & parent communication" className="pr-violet">{has(p.treatment_parent_explanation_en || p.clinical_parent_explanation_en) && <p><b>Parent explanation (English):</b> {p.treatment_parent_explanation_en || p.clinical_parent_explanation_en}</p>}{has(p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil) && <p><b>Parent explanation (Tamil):</b> {p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil}</p>}</Card>}
          </div>
        </div>
        {preventiveAdvice.length > 0 && <Card title="Preventive advice · Helpful changes at home" className="pr-green pr-preventive">{preventiveAdvice.map((item, i) => <p key={i}><b>{item.title}:</b> {item.text}</p>)}</Card>}
        <div className="pr-signatures"><div><span>Reviewed by / clinician</span><i/></div><div><span>Parent / guardian acknowledgement</span><i/></div><div><span>Date</span><i/></div></div>
        <footer className="pr-footer"><span>Confidential clinical record · Verify entries before printing or sharing</span><b>DENTWIN · 02 / 02</b></footer>
      </article>
    </div>
    <style jsx global>{`
      .pr-shell{min-height:100vh;background:#edf1f6;color:#182536;padding:18px 22px 34px;font-family:Arial,Helvetica,sans-serif}
      .pr-toolbar{max-width:1180px;margin:0 auto 16px;display:flex;align-items:center;justify-content:space-between;gap:14px;background:#fff;border:1px solid #dce3ec;border-radius:12px;padding:13px 16px;box-shadow:0 5px 20px rgba(25,42,65,.06)}
      .pr-toolbar>div:first-child{display:flex;flex-direction:column;gap:3px}.pr-toolbar b{font-size:14px;letter-spacing:.08em}.pr-toolbar span{font-size:12px;color:#64748b}
      .pr-toolbar-actions{display:flex;gap:8px}.pr-toolbar button{border:0;border-radius:8px;padding:10px 15px;background:#1769aa;color:white;font-weight:700;cursor:pointer}.pr-toolbar button.pr-secondary{background:#e9eef5;color:#26364a}
      .pr-document{display:flex;flex-direction:column;align-items:center;gap:18px}
      .pr-page{width:297mm;height:210mm;box-sizing:border-box;background:white;padding:9mm 10mm 8mm;position:relative;overflow:hidden;box-shadow:0 5px 24px rgba(20,38,60,.13);display:flex;flex-direction:column;gap:5px;page-break-after:always;break-after:page}
      .pr-page:last-child{page-break-after:auto;break-after:auto}
      .pr-header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #dce7f2;padding-bottom:5px;margin-bottom:2px}
      .pr-brand{font-size:10px;font-weight:800;letter-spacing:.13em;color:#1769aa}.pr-brand span{font-weight:500;color:#718096}
      .pr-header h1{font-size:19px;margin:3px 0 1px;color:#172b45}.pr-header p{font-size:9px;color:#718096;margin:0}
      .pr-id{min-width:38mm;text-align:right;display:flex;flex-direction:column;gap:2px}.pr-id span{font-size:8px;letter-spacing:.1em;color:#718096}.pr-id b{font-size:13px}.pr-id small{font-size:9px;color:#64748b}
      .pr-card{border:1px solid #dce4ed;border-left:3px solid #8ba8c6;border-radius:6px;padding:6px 8px;margin:2px 0;background:#fff;break-inside:avoid}
      .pr-card h2{font-size:10px;text-transform:uppercase;letter-spacing:.06em;margin:0 0 4px;color:#29445f}
      .pr-card p{font-size:9px;line-height:1.28;margin:2px 0;color:#27384a;overflow-wrap:anywhere}
      .pr-blue{background:#f4f8fc;border-left-color:#4789c5}.pr-violet{background:#f8f6fc;border-left-color:#8b78bd}.pr-amber{background:#fffaf1;border-left-color:#d1a34a}.pr-pink{background:#fff6f8;border-left-color:#d58a9d}.pr-green{background:#f4faf6;border-left-color:#72a887}.pr-slate{background:#f6f8fa;border-left-color:#8b9bab}
      .pr-grid{display:grid;gap:5px 10px}.pr-grid-4{grid-template-columns:repeat(4,minmax(0,1fr))}.pr-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}
      .pr-field{display:flex;flex-direction:column;gap:1px;min-width:0}.pr-field span{font-size:7px;text-transform:uppercase;letter-spacing:.05em;color:#718096}.pr-field strong{font-size:9px;line-height:1.2;font-weight:700;overflow-wrap:anywhere}
      .pr-columns{display:grid;grid-template-columns:1.05fr .95fr;gap:7px;min-height:0}.pr-stack{display:flex;flex-direction:column;gap:2px;min-width:0}
      .pr-muted{color:#64748b;font-weight:400}.pr-small-table{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:5px}.pr-small-table>div{display:flex;flex-direction:column;gap:2px;border-top:1px solid #dce6df;padding-top:3px;font-size:8px}.pr-small-table b{text-transform:capitalize}.pr-small-table span{overflow-wrap:anywhere}
      .pr-photo-row{display:flex;gap:7px;flex-wrap:wrap} .pr-photo-row figure{margin:0;width:18.5%;display:flex;flex-direction:column;align-items:center;gap:2px} .pr-photo-row img{height:25mm;width:100%;max-width:100%;object-fit:contain;border:1px solid #dce4ed;border-radius:3px}.pr-photo-row figcaption{font-size:7px;color:#526477}
      .pr-diagnosis{font-size:12px!important;font-weight:700}.pr-treatment-items{display:flex;flex-wrap:wrap;gap:5px 12px} .pr-treatment-items>div{display:flex;gap:5px;align-items:flex-start;font-size:9px;line-height:1.32;max-width:48%}.pr-treatment-items b{color:#1769aa}.pr-treatment-note{border-top:1px solid #dce4ed;padding-top:4px;margin-top:5px!important}
      .pr-signatures{display:grid;grid-template-columns:1fr 1fr .55fr;gap:15px;margin-top:auto;padding:7px 2px 3px}.pr-signatures>div{display:flex;flex-direction:column;gap:12px}.pr-signatures span{font-size:8px;color:#596b7d}.pr-signatures i{display:block;border-bottom:1px solid #8a98a8}
      .pr-footer{margin-top:auto;border-top:1px solid #e1e7ee;padding-top:4px;display:flex;justify-content:space-between;color:#788797;font-size:7px}.pr-footer b{color:#526477;letter-spacing:.08em}
      /* Keep all clinical body copy at one consistent print size. */
      .pr-page .pr-card p,.pr-page .pr-field span,.pr-page .pr-field strong,.pr-page .pr-treatment-items>div,.pr-page .pr-treatment-note,.pr-page .pr-card ol,.pr-page .pr-card li,.pr-page .pr-small-table>div,.pr-page .pr-signatures span{font-size:9px!important;line-height:1.32}
      .pr-page .pr-field span,.pr-page .pr-small-table b{font-weight:700}
      @media screen and (max-width:1100px){.pr-page{transform-origin:top center;max-width:100%;width:100%;height:auto;min-height:600px;overflow:visible}.pr-document{align-items:stretch}.pr-columns{grid-template-columns:1fr 1fr}}
      @media print{@page{size:A4 landscape;margin:0}.pr-shell{padding:0;background:white}.pr-toolbar{display:none!important}.pr-document{display:block}.pr-page{width:297mm;height:210mm;min-height:210mm;max-height:210mm;padding:8mm 9mm 7mm;box-shadow:none;margin:0;overflow:hidden;page-break-after:always;break-after:page}.pr-page:last-child{page-break-after:auto;break-after:auto}.pr-card{margin:2px 0}.pr-photo-row img{height:22mm}}
    `}</style>
  </main>;
}
