import {Diagram,useRotation} from './Diagram';
import {LegalLinks} from './LegalLinks';
import {t,locale,useLanguage,setLanguage} from './i18n';
import {SystemCarousel} from './SystemCarousel';
import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Header} from './Header';
import {falcon,starship,glenn,shepard} from './vehicles';
import {photos} from './media';

function Chapter({chapter}){
  const [selected,setSelected]=useState(0);
  const [paused,setPaused]=useRotation();
  const [label,detail,description,stats]=chapter.slides[selected];
  const model=chapter.title==='Motori Merlin'?(detail==='stage2'?'vacuum':'engine'):(falconDetails[detail]||shapes[vehicle.slug]);
  const control=t(paused?'Avvia rotazione':'Pausa rotazione');
  return <section className="vehicle-chapter">
    <Diagram shape={model} paused={paused}/>
    <button className="rotation-toggle" aria-label={control} title={control} onClick={()=>setPaused(!paused)}>{paused?'▷':'Ⅱ'}</button>
    <div className="vehicle-panel">
      <p className="kicker">{t(chapter.title)}</p><h2>{t(label)}</h2>
      {chapter.slides.length>1 && <div role="group" aria-label={t(chapter.title)} className="vehicle-options">
        {chapter.slides.map(([name],i)=><button key={name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{t(name)}</button>)}
      </div>}
      <div aria-live="polite"><p>{t(description)}</p>
        {stats && <dl>{stats.map(([name,value])=><div key={name}><dt>{t(name)}</dt><dd>{t(value)}</dd></div>)}</dl>}
      </div>
    </div>
  </section>;
}
const falconDetails={stage1:'stage1',stage2:'stage2',interstage:'interstage',fairing:'fairing',dragon:'dragon'};
const shapes={'falcon-9':'falcon',starship:'stack','new-glenn':'glenn','new-shepard':'shepard'};
const vehicle=[falcon,starship,glenn,shepard].find(v=>location.pathname.endsWith('/'+v.slug+'.html')) || starship;
const blue=vehicle===glenn || vehicle===shepard;
const other=blue?(vehicle===glenn?shepard:glenn):(vehicle===falcon?starship:falcon);
const source=blue?'https://www.blueorigin.com/'+vehicle.slug:'https://www.spacex.com/vehicles/'+vehicle.slug+'/';
function VehiclePage(){
  useLanguage();
  return <><a className="skip" href="#veicolo">{t("Vai alla scheda tecnica")}</a><Header vehicle={vehicle.slug}/>
    <main id="veicolo" className="vehicle-page">
      <section className="vehicle-cover photo-cover">
        <img className="vehicle-cover-photo" src={photos[vehicle.slug].path} alt=""/>
        <div><h1>{vehicle.name}</h1><p>{t(vehicle.subtitle)}</p></div>
        <a href="#panoramica" aria-label={t("Vai alla panoramica")}><span aria-hidden="true">⌄</span></a>
      </section>
      <p id="panoramica" className="vehicle-intro">{t(vehicle.intro)}</p>
      {vehicle.sections.map((chapter,i)=>vehicle===starship && i===0 ? <SystemCarousel key={chapter.title} chapter={chapter}/> : <Chapter key={chapter.title} chapter={chapter}/>)}
      <footer><span>{t("Dati tecnici")} · <a href={source}>{blue?'Blue Origin':'SpaceX'}</a></span>
        <a href={'./'+other.slug+'.html'}>{t("Scopri")} {other.name}</a><a href={blue?'./?operatore=blue-origin#calendario':'./#calendario'}>{t("Calendario lanci")}</a><LegalLinks/></footer>
    </main></>;
}
createRoot(document.getElementById('root')).render(<VehiclePage/>);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
