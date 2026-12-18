import {useLanguage} from '../context/LanguageContext';
import {useState,useRef,useEffect,useLayoutEffect} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import toast from 'react-hot-toast';
import {EllipsisHorizontalIcon} from '@heroicons/react/24/outline';

const action='flex w-full items-center px-3 py-1 text-left text-sm font-medium text-primary-700 hover:text-primary-800 dark:text-primary-300 dark:hover:text-primary-200';
export default function DropdownProfile(){const {t,message}=useLanguage();
 const [open,setOpen]=useState(false),[present,setPresent]=useState(false),ref=useRef(),panel=useRef();
 const {user,logout,generation}=useAuth();
 useEffect(()=>{setOpen(false);setPresent(false);},[generation]);
 useLayoutEffect(()=>{
  if(open||!present)return;
  let active=true;
  Promise.allSettled(panel.current.getAnimations().map(animation=>animation.finished)).then(()=>{if(active)setPresent(false);});
  return()=>{active=false;};
 },[open,present]);
 useEffect(()=>{
  const click=e=>{if(!e.composedPath().includes(ref.current))setOpen(false);};
  const key=e=>{if(e.key==='Escape'){setOpen(false);if(ref.current?.contains(document.activeElement))ref.current.querySelector('button').focus();}};
  document.addEventListener('click',click);document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('click',click);document.removeEventListener('keydown',key);};
 },[]);
 return <div ref={ref} className="relative" onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();setOpen(false);ref.current?.querySelector('button')?.focus();}}}>
  <button type="button" aria-label={t("User menu")} aria-expanded={open} aria-controls="profile-menu" className="shrink-0 rounded-md p-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-primary-500" onClick={()=>{if(!open)setPresent(true);setOpen(!open);}}><EllipsisHorizontalIcon aria-hidden="true" className="h-5 w-5"/></button>
  <div ref={panel} id="profile-menu" hidden={!present} inert={!open} aria-hidden={!open} data-open={open} className="profile-panel origin-bottom-right absolute right-0 bottom-full z-50 mb-1 w-48 min-w-44 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700/60 dark:bg-gray-800">
   <div data-profile-identity className="mb-1 border-b border-gray-200 px-3 pt-0.5 pb-2 break-words dark:border-gray-700/60"><div className="font-medium text-gray-800 dark:text-gray-100">{user.username}</div><div className="text-xs italic text-gray-500 dark:text-gray-400">{t(user.role)}</div></div>
   <ul className="motion-stagger">
    <li><Link to="/profile" onClick={()=>setOpen(false)} className={action}>{t("My profile")}</Link></li>
    <li style={{'--motion-index':1}}><Link to="/change-password" onClick={()=>setOpen(false)} className={action}>{t("Change password")}</Link></li>
    <li style={{'--motion-index':2}}><button type="button" className={action} onClick={()=>logout().catch(e=>toast.error(message(e)))}>{t("Sign out")}</button></li>
   </ul>
  </div>
 </div>;
}
