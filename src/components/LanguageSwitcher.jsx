import {useId,useLayoutEffect,useEffect,useRef,useState} from 'react';
import {useLanguage} from '../context/LanguageContext';
import {CheckIcon,ChevronDownIcon} from '@heroicons/react/24/outline';
export default function LanguageSwitcher(){
 const {language,setLanguage,t}=useLanguage();
 const [open,setOpen]=useState(false),[present,setPresent]=useState(false),ref=useRef(),panel=useRef(),trigger=useRef(),id=useId();
 useLayoutEffect(()=>{
  if(open||!present)return;
  let active=true;
  Promise.allSettled(panel.current.getAnimations().map(animation=>animation.finished)).then(()=>{if(active)setPresent(false);});
  return()=>{active=false;};
 },[open,present]);
 useEffect(()=>{
  const outside=e=>{if(!e.composedPath().includes(ref.current))setOpen(false);};
  document.addEventListener('click',outside);
  return()=>document.removeEventListener('click',outside);
 },[]);
 return <div className="flex items-center gap-3">
  <div ref={ref} className="relative" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();setOpen(false);trigger.current.focus();}}}>
   <button ref={trigger} type="button" aria-label={`${t('Language')}: ${language.toUpperCase()}`} aria-expanded={open} aria-controls={id} onClick={()=>{if(!open)setPresent(true);setOpen(!open);}} className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 focus-visible:outline-2 focus-visible:outline-primary-500">
    {language.toUpperCase()}<ChevronDownIcon aria-hidden="true" className="h-4 w-4"/>
   </button>
   <div ref={panel} id={id} hidden={!present} inert={!open} aria-hidden={!open} data-open={open} className="language-panel origin-top-right absolute right-0 top-full z-50 mt-1 w-48 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700/60 dark:bg-gray-800">
    <ul className="motion-stagger">{[['id','Bahasa Indonesia'],['en','English']].map(([value,label],index)=><li key={value} style={{'--motion-index':index}}><button type="button" lang={value} aria-pressed={language===value} onClick={()=>{setLanguage(value);setOpen(false);trigger.current.focus();}} className="flex w-full items-center justify-between gap-3 px-3 py-1 text-left text-sm font-medium text-primary-700 hover:bg-gray-50 hover:text-primary-800 dark:text-primary-300 dark:hover:bg-gray-700/20 dark:hover:text-primary-200">{label}{language===value&&<CheckIcon aria-hidden="true" className="h-4 w-4 shrink-0"/>}</button></li>)}</ul>
   </div>
  </div>
  <span aria-hidden="true" className="h-6 w-px bg-gray-200 dark:bg-gray-700"/>
 </div>;
}
