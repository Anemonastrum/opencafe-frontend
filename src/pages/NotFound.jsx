import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useLanguage} from '../context/LanguageContext';
import {useAuth} from '../context/AuthContext';
import {workspaceFor} from '../lib/admin';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from '../components/ThemeToggle';
import {primary} from '../components/AdminUI';
import cafeBackground from '../assets/login-cafe.jpg';
export default function NotFound(){
 const {t}=useLanguage(),{user}=useAuth();
 const [cafe,setCafe]=useState(null),[failedLogo,setFailedLogo]=useState(null);
 const target=workspaceFor(user),returnLabel=target==='/dashboard'?'Back to dashboard':target==='/pos'?'Back to Point Of Sale':target==='/login'?'Sign in':'Back to workspace';
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/cafe/public',{signal:controller.signal,cache:'no-store',credentials:'omit'}).then(response=>response.ok?response.json():null).then(data=>{
   if(controller.signal.aborted||!data||typeof data!=='object'||Array.isArray(data))return;
   const cafe=Object.fromEntries(['name','address','socialMedia'].map(key=>[key,typeof data[key]==='string'?data[key]:'']));
   try{const url=new URL(data.logoUrl,window.location.href);if(typeof data.logoUrl==='string'&&data.logoUrl.trim()&&['http:','https:'].includes(url.protocol)&&!url.username&&!url.password)cafe.logoUrl=url.href;}catch{}
   setCafe(cafe);
  }).catch(()=>{}); // ponytail: branding optional; retry on next visit, never block return link.
  return()=>controller.abort();
 },[]);
 return <main className="min-h-dvh bg-page-light dark:bg-page-dark px-6 sm:px-10 lg:px-16 py-6">
  <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-6xl flex-col">
   <header className="flex items-center justify-between gap-4">
    <div className="flex min-w-0 flex-1 items-center gap-3">
     <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300">
      {cafe?.logoUrl&&failedLogo!==cafe.logoUrl?<img src={cafe.logoUrl} alt={t('Cafe logo')} className="h-full w-full object-cover" onError={()=>setFailedLogo(cafe.logoUrl)}/>:<span aria-hidden="true" className="text-xl font-bold">C</span>}
     </span>
     <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-bold text-lg text-gray-800 dark:text-gray-100">{cafe?.name||'OpenCafe'}</p><p className="text-xs text-gray-500 dark:text-gray-400">{t('Cafe workspace')}</p></div>
    </div>
    <div className="flex shrink-0 items-center gap-3"><LanguageSwitcher/><ThemeToggle/></div>
   </header>
   <div className="flex flex-1 items-center py-8 sm:py-12">
    <section aria-labelledby="not-found-title" className="grid w-full md:grid-cols-2 bg-card-light dark:bg-card-dark rounded-xl shadow-sm overflow-hidden">
     <aside aria-label={t('Welcome')} className="relative hidden md:flex min-h-[32rem] items-center justify-center bg-gray-900">
      <img src={cafeBackground} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover"/>
      <div aria-hidden="true" className="absolute inset-0 bg-black/60"/>
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
       {cafe?.logoUrl&&failedLogo!==cafe.logoUrl?<img src={cafe.logoUrl} alt={t('Cafe logo')} className="h-full w-full object-cover" onError={()=>setFailedLogo(cafe.logoUrl)}/>:<span aria-hidden="true" className="text-5xl font-bold text-primary-700">C</span>}
      </div>
      <div className="absolute inset-x-8 bottom-8 lg:inset-x-12 lg:bottom-12 text-center text-white">
       <h2 className="text-2xl lg:text-3xl font-bold">{t('Your cafe, connected.')}</h2>
       <p className="mt-3 text-sm">{t('One workspace for your cafe team. Sign in with your admin or cashier account.')}</p>
      </div>
     </aside>
     <div className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:p-12">
      <p className="text-6xl font-bold text-primary-600 dark:text-primary-300">404</p>
      <div><h1 id="not-found-title" className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">{t('Page not found')}</h1><p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t('The page you are looking for does not exist or has been moved.')}</p></div>
      <Link to={target} className={`${primary} w-full text-center`}>{t(returnLabel)}</Link>
     </div>
    </section>
   </div>
   <footer className="space-y-1 text-center text-sm text-gray-500 dark:text-gray-400 [overflow-wrap:anywhere]">
    {cafe?.socialMedia&&<p>{cafe.socialMedia}</p>}
    {cafe?.address&&<address className="whitespace-pre-line not-italic">{cafe.address}</address>}
   </footer>
  </div>
 </main>;
}
