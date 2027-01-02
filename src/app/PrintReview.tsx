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

type PostOpCopy = { title: string; en: string[]; ta: string[]; medication?: { en: string[]; ta: string[] } };
const postOpInstructions: Record<string,PostOpCopy> = {
'Oral prophylaxis': {title:'Oral prophylaxis',en:[
'Brush twice daily with fluoride toothpaste and clean the teeth and gum line gently.',
'The gums may feel mildly tender or bleed slightly after cleaning. Avoid vigorous brushing.',
'Normal food and drinks may be continued. Limit sugary foods and drinks.',
'Contact the dentist if significant pain, swelling or persistent bleeding occurs.',
'Continue daily oral care and attend the recommended dental reviews.'
],ta:[
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, பற்கள் மற்றும் ஈறு ஓரங்களை மென்மையாகச் சுத்தம் செய்யவும்.',
'சுத்தம் செய்த பிறகு ஈறுகளில் லேசான வலி அல்லது சிறிதளவு இரத்தக்கசிவு இருக்கலாம். பலமாகத் தேய்ப்பதைத் தவிர்க்கவும்.',
'வழக்கமான உணவு மற்றும் பானங்களைத் தொடரலாம். சர்க்கரை அதிகமுள்ள உணவுகள் மற்றும் பானங்களைக் குறைக்கவும்.',
'அதிக வலி, வீக்கம் அல்லது தொடர்ந்து இரத்தக்கசிவு ஏற்பட்டால் பல் மருத்துவரை அணுகவும்.',
'தினசரி வாய்ச் சுகாதாரத்தைத் தொடர்ந்து பின்பற்றி, பரிந்துரைக்கப்பட்ட பரிசோதனைகளுக்கு வரவும்.'
]},
'Fluoride varnish application': {title:'Fluoride varnish application',en:[
'Avoid food and drinks for at least 30 minutes after application.',
'Follow the product-specific advice given by the dentist. Avoid hard, crunchy or sticky foods for the advised period.',
'Follow the dentist’s instructions about brushing; commonly, brushing is resumed the following morning.',
'A temporary yellowish or dull coating on the teeth may be seen.',
'Contact the dentist if unusual swelling, itching or signs of an allergic reaction occur.',
'Continue brushing twice daily with fluoride toothpaste and attend recommended reviews.'
],ta:[
'வார்னிஷ் பூசிய பிறகு குறைந்தது 30 நிமிடங்களுக்கு உணவு மற்றும் பானங்களைத் தவிர்க்கவும்.',
'பயன்படுத்திய பொருளுக்கேற்ற பல் மருத்துவரின் அறிவுரையைப் பின்பற்றவும். அறிவுறுத்தப்பட்ட காலத்திற்கு கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'பல் துலக்குவது குறித்து பல் மருத்துவர் கூறிய வழிமுறைகளைப் பின்பற்றவும். பொதுவாக மறுநாள் காலை பல் துலக்கலாம்.',
'பற்களில் தற்காலிகமாக மஞ்சள் நிறம் அல்லது மங்கலான படலம் போன்ற தோற்றம் காணப்படலாம்.',
'அசாதாரண வீக்கம், அரிப்பு அல்லது ஒவ்வாமை அறிகுறிகள் ஏற்பட்டால் பல் மருத்துவரை அணுகவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, பரிந்துரைக்கப்பட்ட பரிசோதனைகளுக்கு வரவும்.'
]},
'Pit and fissure sealant': {title:'Pit and fissure sealant',en:[
'Normal eating and drinking may be resumed after the dentist confirms that the sealant has set.',
'Avoid biting ice, hard candies or very hard foods.',
'Brush twice daily with fluoride toothpaste.',
'A slight difference in the bite may be noticed initially.',
'Contact the dentist if the bite feels high or if the sealant chips, loosens or comes off.',
'Attend reviews to check that the sealant remains intact.'
],ta:[
'சீலண்ட் சரியாகப் பதிந்துவிட்டதாக பல் மருத்துவர் உறுதிப்படுத்திய பிறகு வழக்கமான உணவை உட்கொள்ளலாம்.',
'ஐஸ் கட்டிகள், கடினமான மிட்டாய்கள் மற்றும் மிகவும் கடினமான உணவுகளைக் கடிப்பதைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கவும்.',
'ஆரம்பத்தில் கடிக்கும் போது சிறிய வேறுபாடு உணரப்படலாம்.',
'கடிக்கும் போது பல் உயரமாக இருப்பது போன்ற உணர்வு ஏற்பட்டாலோ, சீலண்ட் உடைந்தாலோ, தளர்ந்தாலோ அல்லது கழன்றாலோ பல் மருத்துவரை அணுகவும்.',
'சீலண்ட் சரியாக உள்ளதா என்பதைப் பரிசோதிக்க தொடர்ந்து வரவும்.'
]},
'Preventive resin restoration': {title:'Preventive resin restoration',en:[
'If LA was given, avoid eating until normal feeling has returned.',
'Avoid hard, crunchy and sticky foods for the first 24 hours.',
'Brush gently twice daily with fluoride toothpaste.',
'Mild tooth sensitivity or gum tenderness may occur temporarily.',
'Contact the dentist if pain or sensitivity persists, the bite feels high, or the restoration is damaged.',
'Attend the recommended review.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை உணவு உட்கொள்வதைத் தவிர்க்கவும்.',
'முதல் 24 மணி நேரத்திற்கு கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை மென்மையாகப் பல் துலக்கவும்.',
'தற்காலிகமாக பல்லில் கூச்சம் அல்லது ஈறுகளில் லேசான வலி இருக்கலாம்.',
'வலி அல்லது கூச்சம் தொடர்ந்து இருந்தாலோ, கடிக்கும் போது உயர்ந்த உணர்வு ஏற்பட்டாலோ அல்லது பூரணம் சேதமடைந்தாலோ பல் மருத்துவரை அணுகவும்.',
'பரிந்துரைக்கப்பட்ட மறுபரிசோதனைக்கு வரவும்.'
]},
'GIC restoration': {title:'GIC restoration',en:[
'Avoid food and drinks for 30 minutes after the restoration.',
'Give soft foods for the next 24–48 hours. Avoid hard, crunchy and sticky foods.',
'Brush gently twice daily with fluoride toothpaste.',
'Mild sensitivity or discomfort may occur while the restoration settles.',
'Contact the dentist if pain persists, the bite feels uncomfortable, or the restoration chips or comes loose.',
'Attend the recommended review.'
],ta:[
'பல் பூரணம் செய்த பிறகு 30 நிமிடங்களுக்கு உணவு மற்றும் பானங்களைத் தவிர்க்கவும்.',
'அடுத்த 24–48 மணி நேரத்திற்கு மென்மையான உணவுகளை வழங்கவும். கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை மென்மையாகப் பல் துலக்கவும்.',
'பூரணம் நிலைபெறும் காலத்தில் லேசான கூச்சம் அல்லது அசௌகரியம் இருக்கலாம்.',
'தொடர்ந்து வலி, கடிக்கும் போது அசௌகரியம் அல்லது பூரணம் உடைதல் அல்லது தளர்தல் ஏற்பட்டால் பல் மருத்துவரை அணுகவும்.',
'பரிந்துரைக்கப்பட்ட மறுபரிசோதனைக்கு வரவும்.'
]},
'Composite restoration': {title:'Composite restoration',en:[
'If LA was given, avoid eating until normal feeling has returned.',
'Avoid hard, crunchy and sticky foods for the first 24 hours.',
'Brush gently twice daily with fluoride toothpaste.',
'Temporary sensitivity or mild gum tenderness may occur.',
'Contact the dentist if pain or sensitivity persists, the bite feels high, or the restoration is damaged.',
'Attend the recommended review.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை உணவு உட்கொள்வதைத் தவிர்க்கவும்.',
'முதல் 24 மணி நேரத்திற்கு கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை மென்மையாகப் பல் துலக்கவும்.',
'தற்காலிகமாக பல்லில் கூச்சம் அல்லது ஈறுகளில் லேசான வலி இருக்கலாம்.',
'வலி அல்லது கூச்சம் தொடர்ந்து இருந்தாலோ, கடிக்கும் போது உயர்ந்த உணர்வு ஏற்பட்டாலோ அல்லது பூரணம் சேதமடைந்தாலோ பல் மருத்துவரை அணுகவும்.',
'பரிந்துரைக்கப்பட்ட மறுபரிசோதனைக்கு வரவும்.'
]},
'Atraumatic restorative treatment (ART)': {title:'Atraumatic restorative treatment (ART)',en:[
'Avoid food and drinks for 30 minutes after the restoration.',
'Give soft foods for the next 24–48 hours. Avoid hard, crunchy and sticky foods.',
'Brush gently twice daily with fluoride toothpaste.',
'Mild sensitivity or discomfort may occur while the restoration settles.',
'Contact the dentist if pain persists, the bite feels uncomfortable, or the restoration chips or comes loose.',
'Attend the recommended review.'
],ta:[
'பல் பூரணம் செய்த பிறகு 30 நிமிடங்களுக்கு உணவு மற்றும் பானங்களைத் தவிர்க்கவும்.',
'அடுத்த 24–48 மணி நேரத்திற்கு மென்மையான உணவுகளை வழங்கவும். கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை மென்மையாகப் பல் துலக்கவும்.',
'பூரணம் நிலைபெறும் காலத்தில் லேசான கூச்சம் அல்லது அசௌகரியம் இருக்கலாம்.',
'தொடர்ந்து வலி, கடிக்கும் போது அசௌகரியம் அல்லது பூரணம் உடைதல் அல்லது தளர்தல் ஏற்பட்டால் பல் மருத்துவரை அணுகவும்.',
'பரிந்துரைக்கப்பட்ட மறுபரிசோதனைக்கு வரவும்.'
]},
'Pulpotomy': {title:'Pulpotomy',en:[
'If LA was given, avoid solid foods until normal feeling has returned. Offer soft foods initially.',
'Brush gently twice daily with fluoride toothpaste.',
'Mild discomfort may occur after treatment.',
'Contact the dentist if pain persists or worsens, or if gum/facial swelling, a gum boil, pus or fever develops.',
'Complete the recommended final restoration and attend clinical and radiographic follow-up visits.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை திட உணவுகளைத் தவிர்க்கவும். ஆரம்பத்தில் மென்மையான உணவுகளை வழங்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை மென்மையாகப் பல் துலக்கவும்.',
'சிகிச்சைக்குப் பிறகு லேசான அசௌகரியம் இருக்கலாம்.',
'வலி தொடர்ந்து இருந்தாலோ அல்லது அதிகரித்தாலோ, ஈறு அல்லது முக வீக்கம், ஈறில் சிறிய கட்டி, சீழ் அல்லது காய்ச்சல் ஏற்பட்டாலோ பல் மருத்துவரை அணுகவும்.',
'பரிந்துரைக்கப்பட்ட இறுதி பல் சீரமைப்பை முடித்து, மருத்துவ மற்றும் எக்ஸ்-ரே தொடர் பரிசோதனைகளுக்கு வரவும்.'
],medication:{en:[
'Give only medicines prescribed by the dentist. Follow the prescribed dose, timing and duration. Contact the dentist if an unusual reaction occurs.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்த மருந்துகளை மட்டுமே வழங்கவும். பரிந்துரைக்கப்பட்ட அளவு, நேரம் மற்றும் கால அளவைப் பின்பற்றவும். அசாதாரண எதிர்வினை ஏற்பட்டால் பல் மருத்துவரைத் தொடர்புகொள்ளவும்.'
]}},
'Pulpectomy': {title:'Pulpectomy',en:[
'If LA was given, avoid eating until normal feeling has returned. Offer soft foods initially.',
'Avoid hard, crunchy and sticky foods, especially on the treated side.',
'Brush twice daily with fluoride toothpaste and clean gently around the treated tooth.',
'Mild tenderness may occur for a short time and should gradually improve.',
'Contact the dentist if pain persists or worsens, or if gum/facial swelling, a gum boil, pus or fever develops.',
'A stainless steel crown is important and strongly recommended for most pulpectomised primary molars to protect the treated tooth and provide a durable seal.',
'An early review is generally arranged after 1 week to 10 days, as advised by the dentist. Further clinical and radiographic follow-ups are essential even if the child feels comfortable.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை உணவு உட்கொள்வதைத் தவிர்க்கவும். ஆரம்பத்தில் மென்மையான உணவுகளை வழங்கவும்.',
'குறிப்பாக சிகிச்சை செய்யப்பட்ட பக்கத்தில் கடினமான, மொறுமொறுப்பான மற்றும் ஒட்டும் உணவுகளைக் கடிப்பதைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, சிகிச்சை செய்யப்பட்ட பல்லைச் சுற்றியுள்ள பகுதியை மென்மையாகச் சுத்தம் செய்யவும்.',
'சிறிது காலத்திற்கு லேசான வலி அல்லது அசௌகரியம் இருக்கலாம்; அது படிப்படியாகக் குறைய வேண்டும்.',
'வலி தொடர்ந்து இருந்தாலோ அல்லது அதிகரித்தாலோ, ஈறு அல்லது முக வீக்கம், ஈறில் சிறிய கட்டி, சீழ் அல்லது காய்ச்சல் ஏற்பட்டாலோ பல் மருத்துவரை அணுகவும்.',
'சிகிச்சை செய்யப்பட்ட பெரும்பாலான பால் கடைவாய்ப் பற்களைப் பாதுகாக்கவும் நீடித்த சீலை வழங்கவும் ஸ்டெயின்லெஸ் ஸ்டீல் கிரவுன் (எஸ்.எஸ்.சி.) பொருத்துவது மிகவும் முக்கியமானது; இது வலுவாகப் பரிந்துரைக்கப்படுகிறது.',
'பொதுவாக 1 வாரம் முதல் 10 நாட்களுக்குள், பல் மருத்துவர் அறிவுறுத்தும் நேரத்தில் ஆரம்ப மறுபரிசோதனைக்கு வரவும். குழந்தைக்கு அசௌகரியம் இல்லாவிட்டாலும் மருத்துவ மற்றும் எக்ஸ்-ரே தொடர் பரிசோதனைகள் அவசியம்.'
],medication:{en:[
'Give only medicines prescribed by the dentist. Follow the prescribed dose, timing and duration. Contact the dentist if an unusual reaction occurs.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்த மருந்துகளை மட்டுமே வழங்கவும். பரிந்துரைக்கப்பட்ட அளவு, நேரம் மற்றும் கால அளவைப் பின்பற்றவும். அசாதாரண எதிர்வினை ஏற்பட்டால் பல் மருத்துவரைத் தொடர்புகொள்ளவும்.'
] }},
'Stainless steel crown (SSC)': {title:'Stainless steel crown (SSC)',en:[
'If LA was given, avoid chewing until normal feeling has returned. Offer soft foods initially.',
'Avoid hard and sticky foods.',
'Brush twice daily with fluoride toothpaste and clean around the crown.',
'Mild gum tenderness or a slight change in the bite may occur initially.',
'Contact the dentist if pain, swelling, a high bite, or a loose or displaced crown occurs.',
'Attend the recommended reviews to check the crown.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை அந்தப் பக்கத்தில் மெல்லுவதைத் தவிர்க்கவும். ஆரம்பத்தில் மென்மையான உணவுகளை வழங்கவும்.',
'கடினமான மற்றும் ஒட்டும் உணவுகளைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, கிரவுனைச் சுற்றியுள்ள பகுதியைச் சுத்தம் செய்யவும்.',
'ஆரம்பத்தில் ஈறுகளில் லேசான வலி அல்லது கடிக்கும் போது சிறிய மாற்றம் உணரப்படலாம்.',
'வலி, வீக்கம், கடிக்கும் போது உயர்ந்த உணர்வு அல்லது கிரவுன் தளர்தல் அல்லது இடம் மாறுதல் ஏற்பட்டால் பல் மருத்துவரை அணுகவும்.',
'கிரவுனின் நிலையைப் பரிசோதிக்க பரிந்துரைக்கப்பட்ட மறுபரிசோதனைகளுக்கு வரவும்.'
]},
'Extraction': {title:'Extraction',en:[
'If LA was given, do not eat until normal feeling has returned.',
'Offer soft, cool foods for the first 24 hours. Avoid hot or hard foods and using a straw.',
'For the first 24 hours, do not rinse forcefully, spit forcefully or disturb the extraction site. Avoid strenuous activity.',
'A little blood-staining of saliva is expected. If bleeding occurs, bite firmly on the gauze provided for 10–20 minutes.',
'Brush gently from the next day, avoiding the extraction site. Use a warm salt-water rinse only after 24 hours if advised by the dentist.',
'Contact the dentist for persistent bleeding, worsening pain or swelling, fever or pus. Seek urgent care for spreading facial swelling or difficulty swallowing or breathing.'
],ta:[
'எல்.ஏ. கொடுக்கப்பட்டிருந்தால், இயல்பான உணர்வு திரும்பும் வரை உணவு உட்கொள்வதைத் தவிர்க்கவும்.',
'முதல் 24 மணி நேரத்திற்கு மென்மையான, குளிர்ச்சியான உணவுகளை வழங்கவும். சூடான அல்லது கடினமான உணவுகளையும் ஸ்ட்ரா பயன்படுத்துவதையும் தவிர்க்கவும்.',
'முதல் 24 மணி நேரத்திற்கு பலமாக வாயைக் கொப்பளிப்பது, துப்புவது அல்லது பல் அகற்றிய இடத்தைத் தொடுவது போன்றவற்றைத் தவிர்க்கவும். கடுமையான உடற்பயிற்சியையும் தவிர்க்கவும்.',
'உமிழ்நீரில் சிறிதளவு இரத்தம் கலந்திருப்பது எதிர்பார்க்கக்கூடியது. இரத்தக்கசிவு ஏற்பட்டால், வழங்கப்பட்ட காஸை 10–20 நிமிடங்கள் உறுதியாகக் கடிக்கவும்.',
'மறுநாள் முதல் பல் அகற்றிய இடத்தைத் தவிர்த்து மெதுவாகப் பல் துலக்கவும். பல் மருத்துவர் அறிவுறுத்தினால் மட்டுமே 24 மணி நேரத்திற்குப் பிறகு வெதுவெதுப்பான உப்பு நீரால் மெதுவாகக் கொப்பளிக்கவும்.',
'பல் மருத்துவர் பரிந்துரைத்த மருந்துகளை மட்டுமே பயன்படுத்தவும். தொடர்ந்து இரத்தக்கசிவு, அதிகரிக்கும் வலி அல்லது வீக்கம், காய்ச்சல் அல்லது சீழ் ஏற்பட்டால் பல் மருத்துவரை அணுகவும். முக வீக்கம் வேகமாகப் பரவினாலோ அல்லது விழுங்க அல்லது சுவாசிக்க சிரமம் ஏற்பட்டாலோ உடனடியாக அவசர மருத்துவ உதவியைப் பெறவும்.'
],medication:{en:[
'Give only medicines prescribed by the dentist. Follow the prescribed dose, timing and duration. Contact the dentist if an unusual reaction occurs.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்த மருந்துகளை மட்டுமே வழங்கவும். பரிந்துரைக்கப்பட்ட அளவு, நேரம் மற்றும் கால அளவைப் பின்பற்றவும். அசாதாரண எதிர்வினை ஏற்பட்டால் பல் மருத்துவரைத் தொடர்புகொள்ளவும்.'
]}},
'Space maintainer': {title:'Space maintainer',en:[
'Avoid hard, sticky and chewy foods. Do not pull or bite food with the appliance.',
'Brush twice daily with fluoride toothpaste and clean carefully around the appliance.',
'Mild discomfort may occur during the first few days.',
'Contact the dentist if the appliance becomes loose, broken or displaced, or if pain develops. Do not try to adjust or remove it yourself.',
'Attend reviews to monitor the appliance and the developing permanent teeth.'
],ta:[
'கடினமான, ஒட்டும் மற்றும் அதிகமாக மெல்ல வேண்டிய உணவுகளைத் தவிர்க்கவும். கருவியை வைத்து உணவை இழுத்துக் கடிக்க வேண்டாம்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, கருவியைச் சுற்றியுள்ள பகுதிகளை நன்றாகச் சுத்தம் செய்யவும்.',
'முதல் சில நாட்களில் லேசான அசௌகரியம் இருக்கலாம்.',
'கருவி தளர்ந்தாலோ, உடைந்தாலோ, இடம் மாறினாலோ அல்லது வலி ஏற்பட்டாலோ பல் மருத்துவரை அணுகவும். நீங்களாகவே கருவியைச் சரிசெய்யவோ அகற்றவோ வேண்டாம்.',
'கருவியின் நிலை மற்றும் நிரந்தரப் பற்களின் வளர்ச்சியைக் கண்காணிக்க தொடர்ந்து பரிசோதனைக்கு வரவும்.'
]},
'Habit counselling': {title:'Habit counselling',en:[
'Continue the habit-breaking methods recommended by the dentist.',
'Encourage your child and praise positive changes. Avoid scolding or punishment.',
'Keep the approach consistent at home and monitor progress.',
'Attend follow-up counselling visits as advised.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்த பழக்க மாற்ற முறைகளைத் தொடர்ந்து பின்பற்றவும்.',
'குழந்தையை ஊக்கப்படுத்தி, நல்ல மாற்றங்களுக்கு பாராட்டு வழங்கவும். திட்டுவதையோ தண்டிப்பதையோ தவிர்க்கவும்.',
'வீட்டில் அனைவரும் ஒரே அணுகுமுறையைப் பின்பற்றி, முன்னேற்றத்தைக் கவனிக்கவும்.',
'பல் மருத்துவர் அறிவுறுத்தும் தொடர் ஆலோசனைப் பரிசோதனைகளுக்கு வரவும்.'
]},
'Dietary counselling': {title:'Dietary counselling',en:[
'Limit sugary foods and drinks and avoid frequent snacking.',
'Encourage balanced meals, healthy food choices and drinking water.',
'Keep regular meal times and avoid sugary foods or drinks before bedtime.',
'Brush twice daily with fluoride toothpaste and attend recommended reviews.'
],ta:[
'சர்க்கரை அதிகமுள்ள உணவுகள் மற்றும் பானங்களைக் குறைத்து, அடிக்கடி சிற்றுண்டி உண்பதைத் தவிர்க்கவும்.',
'சத்தான சமச்சீர் உணவுகளை வழங்கி, தண்ணீர் குடிக்கும் பழக்கத்தை ஊக்குவிக்கவும்.',
'ஒழுங்கான உணவு நேரத்தைப் பின்பற்றி, இரவு உறங்குவதற்கு முன் சர்க்கரை உணவுகள் அல்லது பானங்களைத் தவிர்க்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, பரிந்துரைக்கப்பட்ட பரிசோதனைகளுக்கு வரவும்.'
]},
'Preventive advice': {title:'Preventive advice',en:[
'Brush twice daily for 2 minutes with age-appropriate fluoride toothpaste. A parent should help or supervise.',
'Limit sugary foods and drinks. Encourage a balanced diet and water.',
'Use fluoride and clean between the teeth as advised by the dentist.',
'Avoid chewing ice or hard objects.',
'Attend regular dental reviews.'
],ta:[
'வயதுக்கேற்ற ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை, தலா 2 நிமிடங்கள் பல் துலக்கவும். பெற்றோர் உதவவும் அல்லது கண்காணிக்கவும்.',
'சர்க்கரை அதிகமுள்ள உணவுகள் மற்றும் பானங்களைக் குறைக்கவும். சமச்சீர் உணவு மற்றும் தண்ணீர் குடிப்பதை ஊக்குவிக்கவும்.',
'பல் மருத்துவர் அறிவுறுத்தியபடி ஃப்ளூரைடு பயன்படுத்தி, பற்களுக்கு இடையிலான பகுதிகளையும் சுத்தம் செய்யவும்.',
'ஐஸ் கட்டிகள் அல்லது கடினமான பொருட்களைக் கடிப்பதைத் தவிர்க்கவும்.',
'வழக்கமான பல் பரிசோதனைகளுக்கு வரவும்.'
]},
'Review / recall': {title:'Review / recall',en:[
'Complete any pending treatment recommended by the dentist.',
'Continue brushing twice daily with fluoride toothpaste and maintain healthy eating habits.',
'Watch for tooth pain, gum swelling or other discomfort and inform the dentist if these occur.',
'Attend the next review on the date advised by the dentist and continue recommended preventive care.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்துள்ள நிலுவையில் உள்ள சிகிச்சைகளை முழுமையாக முடிக்கவும்.',
'ஃப்ளூரைடு பற்பசையைக் கொண்டு தினமும் இரண்டு முறை பல் துலக்கி, ஆரோக்கியமான உணவுப் பழக்கத்தைத் தொடரவும்.',
'பல் வலி, ஈறு வீக்கம் அல்லது வேறு அசௌகரியம் ஏற்பட்டால் பல் மருத்துவரிடம் தெரிவிக்கவும்.',
'பல் மருத்துவர் அறிவுறுத்திய தேதியில் மறுபரிசோதனைக்கு வந்து, பரிந்துரைக்கப்பட்ட தடுப்பு பராமரிப்பைத் தொடரவும்.'
]},
'Referral': {title:'Referral',en:[
'Attend the specialist or healthcare professional recommended by the dentist.',
'Bring the referral letter, radiographs and relevant reports.',
'Follow the specialist’s treatment plan and advice.',
'Continue good oral hygiene and report any pain, swelling or other concerns.',
'Return to your dentist for follow-up after the referred consultation or treatment.'
],ta:[
'பல் மருத்துவர் பரிந்துரைத்த சிறப்பு மருத்துவர் அல்லது சுகாதார நிபுணரை அணுகவும்.',
'பரிந்துரைச் சீட்டு, எக்ஸ்-ரே படங்கள் மற்றும் தொடர்புடைய அறிக்கைகளை எடுத்துச் செல்லவும்.',
'சிறப்பு மருத்துவர் வழங்கும் சிகிச்சைத் திட்டம் மற்றும் அறிவுரைகளைப் பின்பற்றவும்.',
'வாய்ச் சுகாதாரத்தைத் தொடர்ந்து பராமரித்து, வலி, வீக்கம் அல்லது வேறு பிரச்சினைகள் ஏற்பட்டால் தெரிவிக்கவும்.',
'பரிந்துரைக்கப்பட்ட ஆலோசனை அல்லது சிகிச்சைக்குப் பிறகு உங்கள் பல் மருத்துவரை மீண்டும் சந்திக்கவும்.'
]}
};


const consentRiskCopy:Record<string,{en:string;risks?:string[]}>={
'Extraction':{en:'Removal of the selected tooth using an appropriate technique.',risks:['Bleeding, pain, swelling, bruising or infection.','Delayed healing, retained root fragments or need for further treatment.','Possible injury to adjacent teeth, soft tissues or developing permanent tooth structures, depending on the tooth and anatomy.']},
'Pulpectomy':{en:'Removal of pulp tissue, cleaning and filling of the canals of a primary tooth.',risks:['Post-treatment pain or tenderness.','Persistent or recurrent infection, swelling or abscess.','Treatment failure requiring retreatment or extraction.','Possible damage to surrounding or developing structures, depending on anatomy and clinical circumstances.']},
'Pulpotomy':{en:'Removal of affected pulp tissue from the crown portion of a suitable primary tooth.',risks:['Post-treatment pain or tenderness.','Persistent inflammation or infection and treatment failure.','Need for pulpectomy or extraction if the tooth does not heal.']},
'Stainless steel crown (SSC)':{en:'Placement of a preformed crown to protect and restore a primary tooth.',risks:['Temporary discomfort or gum irritation.','Crown loosening, dislodgement or need for adjustment or replacement.','Bite discomfort or food trapping.']},
'Composite restoration':{en:'Placement of a tooth-coloured restorative material.',risks:['Temporary sensitivity or discomfort.','Restoration fracture, wear or loss.','Recurrent decay or need for repair or replacement.']},
'GIC restoration':{en:'Restoration using glass ionomer cement.',risks:['Temporary sensitivity or discomfort.','Wear, fracture or loss of the restoration.','Recurrent decay or need for further restoration.']},
'Atraumatic restorative treatment (ART)':{en:'Removal of softened carious tissue using hand instruments and restoration with an appropriate material.',risks:['Temporary discomfort or sensitivity.','Restoration wear, fracture or loss.','Persistent symptoms or need for further treatment.']},
'Fluoride varnish application':{en:'Professional application of fluoride varnish to selected tooth surfaces.',risks:['Temporary taste or texture and mild local irritation.','Uncommon sensitivity or allergic reaction to an ingredient.']},
'Pit and fissure sealant':{en:'Application of a protective material to selected pits and fissures.',risks:['Temporary taste or sensitivity.','Partial or complete loss of sealant requiring review or reapplication.','Decay may still develop if the sealant is incomplete or oral hygiene remains poor.']},
'Preventive resin restoration':{en:'A conservative resin-based restoration of a selected early carious lesion.',risks:['Temporary sensitivity.','Restoration wear, fracture or loss.','Progression of decay or need for a larger restoration if disease extends.']},
'Oral prophylaxis':{en:'Professional cleaning to remove plaque, calculus and deposits.',risks:['Temporary gum tenderness, bleeding or tooth sensitivity.','Minor soft-tissue irritation.']},
'Space maintainer':{en:'Placement of an appliance intended to preserve space after premature tooth loss.',risks:['Dislodgement, breakage or need for adjustment.','Plaque accumulation, gum irritation or caries around the appliance.','Need for repair, replacement or early removal.']},
'Habit counselling':{en:'Counselling and behaviour guidance to help reduce an oral habit.',risks:['Progress may be gradual and habit may persist or recur.','Additional behavioural or specialist support may be required.']},
'Dietary counselling':{en:'Dietary advice to reduce caries risk and support oral health.',risks:['Advice requires ongoing family participation; risk may remain if dietary changes are not maintained.']},
'Preventive advice':{en:'Individualised advice to support oral health and reduce future disease risk.',risks:['Advice cannot eliminate all risk of dental disease; regular review and home care remain important.']},
'Review / recall':{en:'A planned review to reassess oral health and treatment progress.',risks:['A condition may progress between visits; new symptoms should be reported promptly.']},
'Referral':{en:'Referral for further assessment or treatment by an appropriate clinician.',risks:['Delay in attending the referral may delay diagnosis or treatment. The referred clinician may recommend additional procedures and risks.']},
'Other':{en:'The dentist must explain the specific procedure, benefits, material risks, possible complications and alternatives before consent is obtained.',risks:['Procedure-specific risks must be explained by the treating dentist; this generic entry is not a substitute for that discussion.']}
};


const consentRiskTamil:Record<string,string[]>={
'Extraction':['இரத்தப்போக்கு, வலி, வீக்கம், நீலக்கட்டு அல்லது தொற்று ஏற்படலாம்.','காயம் ஆற தாமதமாகலாம்; வேர் பகுதி மீதமிருப்பது அல்லது கூடுதல் சிகிச்சை தேவைப்படலாம்.','பல்லின் அமைப்பைப் பொறுத்து அருகிலுள்ள பற்கள், மென்மையான திசுக்கள் அல்லது வளரும் நிரந்தரப் பல் பாதிக்கப்படலாம்.'],
'Pulpectomy':['சிகிச்சைக்குப் பிறகு தற்காலிக வலி அல்லது தொடும்போது வலி இருக்கலாம்.','தொற்று நீடிக்கலாம் அல்லது மீண்டும் ஏற்பட்டு வீக்கம் அல்லது சீழ்க்கட்டி உருவாகலாம்.','சிகிச்சை பலனளிக்காவிட்டால் மீண்டும் சிகிச்சை அல்லது பல் அகற்றுதல் தேவைப்படலாம்.','பல்லின் அமைப்பு மற்றும் மருத்துவ நிலையைப் பொறுத்து சுற்றியுள்ள அல்லது வளரும் பல் அமைப்புகள் பாதிக்கப்படலாம்.'],
'Pulpotomy':['சிகிச்சைக்குப் பிறகு தற்காலிக வலி அல்லது தொடும்போது வலி இருக்கலாம்.','அழற்சி அல்லது தொற்று நீடிக்கலாம்; சிகிச்சை தோல்வியடையலாம்.','பல் குணமடையாவிட்டால் பல்பெக்டமி அல்லது பல் அகற்றுதல் தேவைப்படலாம்.'],
'Stainless steel crown (SSC)':['தற்காலிக அசௌகரியம் அல்லது ஈறு எரிச்சல் ஏற்படலாம்.','கிரீடம் தளரலாம் அல்லது கழன்று விடலாம்; சரிசெய்தல் அல்லது மாற்றுதல் தேவைப்படலாம்.','கடிக்கும் போது அசௌகரியம் அல்லது உணவு சிக்குதல் ஏற்படலாம்.'],
'Composite restoration':['தற்காலிக கூச்சம் அல்லது அசௌகரியம் ஏற்படலாம்.','பூரணம் உடையலாம், தேயலாம் அல்லது வெளியேறலாம்.','மீண்டும் சொத்தை ஏற்படலாம்; பழுது பார்க்க அல்லது மாற்ற வேண்டியிருக்கலாம்.'],
'GIC restoration':['தற்காலிக கூச்சம் அல்லது அசௌகரியம் ஏற்படலாம்.','பூரணம் தேயலாம், உடையலாம் அல்லது வெளியேறலாம்.','மீண்டும் சொத்தை ஏற்படலாம் அல்லது கூடுதல் பூரணம் தேவைப்படலாம்.'],
'Atraumatic restorative treatment (ART)':['தற்காலிக அசௌகரியம் அல்லது கூச்சம் ஏற்படலாம்.','பூரணம் தேயலாம், உடையலாம் அல்லது வெளியேறலாம்.','அறிகுறிகள் நீடித்தால் கூடுதல் சிகிச்சை தேவைப்படலாம்.'],
'Fluoride varnish application':['தற்காலிக சுவை அல்லது ஒட்டும் உணர்வு மற்றும் லேசான உள்ளூர் எரிச்சல் ஏற்படலாம்.','பொருளில் உள்ள ஒரு கூறுக்கு அரிதாக உணர்திறன் அல்லது ஒவ்வாமை ஏற்படலாம்.'],
'Pit and fissure sealant':['தற்காலிக சுவை மாற்றம் அல்லது கூச்சம் ஏற்படலாம்.','சீலண்ட் பகுதியளவில் அல்லது முழுமையாக நீங்கினால் மீண்டும் பரிசோதனை அல்லது பயன்பாடு தேவைப்படலாம்.','சீலண்ட் முழுமையாக இல்லாவிட்டாலோ வாய்ச் சுகாதாரம் குறைவாக இருந்தாலோ சொத்தை ஏற்படலாம்.'],
'Preventive resin restoration':['தற்காலிக கூச்சம் ஏற்படலாம்.','பூரணம் தேயலாம், உடையலாம் அல்லது வெளியேறலாம்.','சொத்தை அதிகரித்தால் பெரிய பூரணம் அல்லது கூடுதல் சிகிச்சை தேவைப்படலாம்.'],
'Oral prophylaxis':['சுத்தம் செய்த பிறகு ஈறுகளில் தற்காலிக வலி, சிறிய இரத்தப்போக்கு அல்லது பல் கூச்சம் ஏற்படலாம்.','வாய் மென்மையான திசுக்களில் சிறிய எரிச்சல் ஏற்படலாம்.'],
'Space maintainer':['கருவி கழன்று விடலாம், உடையலாம் அல்லது சரிசெய்ய வேண்டியிருக்கலாம்.','கருவியைச் சுற்றி பிளாக் படிதல், ஈறு எரிச்சல் அல்லது சொத்தை ஏற்படலாம்.','பழுது பார்க்க, மாற்ற அல்லது முன்கூட்டியே அகற்ற வேண்டியிருக்கலாம்.'],
'Habit counselling':['முன்னேற்றம் மெதுவாக இருக்கலாம்; பழக்கம் தொடரலாம் அல்லது மீண்டும் தோன்றலாம்.','கூடுதல் நடத்தை வழிகாட்டுதல் அல்லது நிபுணர் உதவி தேவைப்படலாம்.'],
'Dietary counselling':['குடும்பத்தின் தொடர்ச்சியான ஒத்துழைப்பு அவசியம்; உணவுப் பழக்க மாற்றங்கள் தொடராவிட்டால் சொத்தை அபாயம் நீடிக்கலாம்.'],
'Preventive advice':['தடுப்பு அறிவுரைகள் பல் நோய் அபாயத்தை முழுமையாக நீக்காது; வீட்டுப் பராமரிப்பு மற்றும் வழக்கமான பரிசோதனை அவசியம்.'],
'Review / recall':['வருகைகளுக்கு இடையில் பல் நிலை மோசமடையலாம்; புதிய அறிகுறிகள் ஏற்பட்டால் உடனே தெரிவிக்க வேண்டும்.'],
'Referral':['பரிந்துரைக்கப்பட்ட நிபுணரைச் சந்திப்பதில் தாமதம் ஏற்பட்டால் நோயறிதல் அல்லது சிகிச்சை தாமதமாகலாம். கூடுதல் சிகிச்சைகள் பரிந்துரைக்கப்படலாம்.'],
'Other':['குறிப்பிட்ட சிகிச்சைக்கான அபாயங்கள் மற்றும் சிக்கல்களை சிகிச்சையளிக்கும் பல் மருத்துவர் தனியாக விளக்க வேண்டும். இந்த பொதுவான பதிவு அதற்குப் பதிலாகாது.']
};

export default function PrintReview({ patient: p, previews = {}, onClose }: PrintReviewProps) {
  const [printing, setPrinting] = useState(false);
  const treatment = Array.isArray(p?.treatment_plan) ? p.treatment_plan : [];
  const selectedPhotos = [
    ['front', 'Frontal'], ['right_molar', 'Right molar'], ['left_molar', 'Left molar'],
    ['upper', 'Upper'], ['lower', 'Lower'], ['closeup', 'Clinical close-up'],
    ['iopa_photo', 'IOPA'], ['opg_photo', 'OPG']
  ].filter(([key]) => !!previews[key as string]);
  const nextRecall = p?.recall || '1 week';
  const nextVisitDate = (() => {
    const match = nextRecall.trim().match(/^(?:after\s+)?(\d+)\s*(d|day|days|w|wk|wks|week|weeks|m|mo|mos|month|months|y|yr|yrs|year|years)$/i);
    if (!match || !p?.visit_date) return '';
    const amount = Number(match[1]); if (!Number.isSafeInteger(amount) || amount < 1 || amount > 3650) return '';
    const date = new Date(p.visit_date + 'T12:00:00'); if (Number.isNaN(date.getTime())) return '';
    const unit = match[2].toLowerCase();
    if (['w','wk','wks','week','weeks'].includes(unit)) date.setDate(date.getDate() + amount * 7);
    else if (['m','mo','mos','month','months'].includes(unit)) { const day = date.getDate(); date.setDate(1); date.setMonth(date.getMonth() + amount); date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())); }
    else if (['y','yr','yrs','year','years'].includes(unit)) { const month = date.getMonth(), day = date.getDate(); date.setFullYear(date.getFullYear() + amount); if (date.getMonth() !== month) date.setDate(0); else date.setDate(day); }
    else date.setDate(date.getDate() + amount);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  })();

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
        <div className="pr-page2-top">
          <Card title="Final diagnosis" className="pr-violet">
            {has(p.final_diagnosis) && <p className="pr-diagnosis">{p.final_diagnosis}</p>}
          </Card>
          <Card title="Consolidated treatment plan" className="pr-blue pr-treatment">
            {treatment.length ? <div className="pr-treatment-items">{treatment.map((item: string, i: number) => <div key={i}><b>{i + 1}.</b><span>{item}</span></div>)}</div> : null}
            {p.treatment_parent_explanation_en && <p className="pr-treatment-note"><b>Clinical notes:</b> {String(p.treatment_parent_explanation_en).replace(/\\n+/g, ' · ')}</p>}
          </Card>
        </div>
        <div className="pr-page2-middle">
          <div className="pr-page2-left">
            <Card title="Anaesthesia & behaviour management" className="pr-pink">
              {has(p.anesthesia) && <p><b>Anaesthesia:</b> {p.anesthesia}</p>}
              {has(p.anesthesia_type) && <p><b>Technique:</b> {value(p.anesthesia_type)}</p>}
              {p.behaviour_management === true && <p><b>Behaviour management:</b> {value(p.behaviour_management_methods, 'Required')}</p>}
            </Card>
            {actions.length > 0 && <Card title="Priority actions" className="pr-amber"><ol>{actions.map((action: string, i: number) => <li key={i}>{action}</li>)}</ol></Card>}
            <Card title="Recall & next visit" className="pr-green">
              <div className="pr-grid pr-grid-2"><Field label="Recall interval">{nextRecall}</Field><Field label="Next visit">{nextVisitDate}</Field></div>
            </Card>
            {has(consent) && <Card title="Consent status" className="pr-slate"><p><b>Recorded status:</b> {consent}</p></Card>}
          </div>
          <div className="pr-page2-right">
            {(has(p.treatment_parent_explanation_en || p.clinical_parent_explanation_en) || has(p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil)) && <Card title="Clinician notes & parent communication" className="pr-violet">{has(p.treatment_parent_explanation_en || p.clinical_parent_explanation_en) && <p><b>Parent explanation (English):</b> {p.treatment_parent_explanation_en || p.clinical_parent_explanation_en}</p>}{has(p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil) && <p><b>Parent explanation (Tamil):</b> {p.treatment_parent_explanation_ta || p.clinical_parent_explanation_ta || p.explanation_tamil}</p>}</Card>}
            {preventiveAdvice.length > 0 && <Card title="Preventive advice · Helpful changes at home" className="pr-green pr-preventive">{preventiveAdvice.map((item, i) => <p key={i}><b>{item.title}:</b> {item.text}</p>)}</Card>}
          </div>
        </div>
        {p.consentStatus === "obtained" && treatment.length > 0 && (() => {
          const selected = treatment.map((item: string) => postOpInstructions[item.split(" – ")[0]]).filter(Boolean);
          return selected.length ? <Card title="Post-operative instructions" className="pr-peach pr-postop"><div className="pr-postop-grid">{selected.map((item: any, i: number) => <section className="pr-postop-item" key={item.title + i}><h3>{item.title}</h3><div className="pr-postop-languages"><div><b>English</b><ul>{item.en.map((line: string, j: number) => <li key={"en" + j}>{line}</li>)}</ul></div><div><b>Tamil · தமிழ்</b><ul>{item.ta.map((line: string, j: number) => <li key={"ta" + j}>{line}</li>)}</ul></div></div></section>)}</div></Card> : null;
        })()}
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
      .pr-page2-top{display:grid;grid-template-columns:1fr;gap:3px}
      .pr-page2-middle{display:grid;grid-template-columns:.92fr 1.08fr;gap:6px;align-items:start}
      .pr-page2-left,.pr-page2-right{display:flex;flex-direction:column;gap:3px;min-width:0}
      .pr-page2-middle .pr-card{margin:0;padding:5px 7px}
      .pr-page2-middle .pr-card h2{margin-bottom:3px}
      .pr-page2-middle .pr-card p{margin:1px 0}
      .pr-page2-middle .pr-card ol{margin:1px 0;padding-left:17px}
      .pr-postop{padding:5px 7px;margin:2px 0 0}
      .pr-postop-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 12px}
      .pr-postop-item{min-width:0;border-top:1px solid #eadfce;padding-top:3px;break-inside:avoid}
      .pr-postop-item h3{font-size:9px;font-weight:800;margin:0 0 3px;color:#29445f}
      .pr-postop-languages{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .pr-postop-languages b{font-size:7px}
      .pr-postop-languages ul{margin:1px 0 0;padding-left:11px}
      .pr-postop-languages li{font-size:7px!important;line-height:1.15!important;margin:1px 0}
      .pr-postop-languages li,.pr-postop-item{overflow-wrap:anywhere}
      .pr-page2-middle+.pr-postop{margin-top:2px}

      .pr-peach{background:#fff9f1;border-left-color:#d1a34a}.pr-postop{padding:5px 7px}.pr-postop-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px}.pr-postop-item{min-width:0;border-top:1px solid #eadfce;padding-top:3px;break-inside:avoid}.pr-postop-item h3{font-size:9px;font-weight:800;margin:0 0 3px;color:#29445f}.pr-postop-languages{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pr-postop-languages b{font-size:8px}.pr-postop-languages ul{margin:2px 0 0;padding-left:12px}.pr-postop-languages li{font-size:7px!important;line-height:1.2!important;margin:1px 0}.pr-postop-languages li,.pr-postop-item{overflow-wrap:anywhere}
      @media screen and (max-width:1100px){.pr-page{transform-origin:top center;max-width:100%;width:100%;height:auto;min-height:600px;overflow:visible}.pr-document{align-items:stretch}.pr-columns{grid-template-columns:1fr 1fr}}
      @media print{@page{size:A4 landscape;margin:0}.pr-shell{padding:0;background:white}.pr-toolbar{display:none!important}.pr-document{display:block}.pr-page{width:297mm;height:210mm;min-height:210mm;max-height:210mm;padding:8mm 9mm 7mm;box-shadow:none;margin:0;overflow:hidden;page-break-after:always;break-after:page}.pr-page:last-child{page-break-after:auto;break-after:auto}.pr-card{margin:2px 0}.pr-photo-row img{height:22mm}}
    `}</style>
  </main>;
}
