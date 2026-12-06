import {useLanguage} from '../context/LanguageContext';
import {useEffect,useState} from 'react';
import {Navigate} from 'react-router-dom';
import {UserIcon,LockClosedIcon,EyeIcon,EyeSlashIcon} from '@heroicons/react/24/outline';
import {useAuth} from '../context/AuthContext';
import {workspaceFor} from '../lib/admin';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from '../components/ThemeToggle';
import {primary} from '../components/AdminUI';
import toast from 'react-hot-toast';
// Photo: https://images.unsplash.com/photo-1445116572660-236099ec97a0 — https://unsplash.com/license
import cafeBackground from '../assets/login-cafe.jpg';
export default function Login(){
 const {t,message}=useLanguage(),{user,login}=useAuth();
 const [busy,setBusy]=useState(false),[showPassword,setShowPassword]=useState(false),[cafe,setCafe]=useState(null),[failedLogo,setFailedLogo]=useState(null);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/api/cafe/public',{signal:controller.signal,cache:'no-store',credentials:'omit'}).then(response=>response.ok?response.json():null).then(data=>{
   if(controller.signal.aborted||!data||typeof data!=='object'||Array.isArray(data))return;
   const cafe=Object.fromEntries(['name','address','socialMedia'].map(key=>[key,typeof data[key]==='string'?data[key]:'']));
   try{const url=new URL(data.logoUrl,window.location.href);if(typeof data.logoUrl==='string'&&data.logoUrl.trim()&&['http:','https:'].includes(url.protocol)&&!url.username&&!url.password)cafe.logoUrl=url.href;}catch{}
   setCafe(cafe);
  }).catch(()=>{}); // ponytail: branding optional; keep sign-in usable and retry on next visit.
  return()=>controller.abort();
 },[]);
 if(user)return <Navigate to={workspaceFor(user)} replace/>;
 async function submit(e){e.preventDefault();if(busy)return;const f=new FormData(e.currentTarget);setBusy(true);try{await login(f.get('username'),f.get('password'));toast.success(t('Signed in successfully.'));}catch(e){toast.error(message(e));}finally{setBusy(false);}}
 return <main className="min-h-dvh bg-page-light dark:bg-page-dark px-6 sm:px-10 lg:px-16 py-6">
  <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-6xl flex-col">
   <header className="flex items-center justify-between gap-4">
    <div className="flex min-w-0 flex-1 items-center gap-3">
     <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300">
      {cafe?.logoUrl&&failedLogo!==cafe.logoUrl?<img src={cafe.logoUrl} alt={t('Cafe logo')} className="h-full w-full object-cover" onError={()=>setFailedLogo(cafe.logoUrl)}/>:<span data-login-logo-fallback aria-hidden="true" className="text-xl font-bold">C</span>}
     </span>
     <div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-bold text-lg text-gray-800 dark:text-gray-100">{cafe?.name||'OpenCafe'}</p><p className="text-xs text-gray-500 dark:text-gray-400">{t('Cafe workspace')}</p></div>
    </div>
    <div className="flex shrink-0 items-center gap-3"><LanguageSwitcher/><ThemeToggle/></div>
   </header>
   <div className="flex flex-1 items-center py-8 sm:py-12">
    <section aria-label={t('Sign in')} className="grid w-full md:grid-cols-2 bg-card-light dark:bg-card-dark rounded-xl shadow-sm overflow-hidden">
     <aside aria-label={t('Welcome')} className="relative hidden md:flex min-h-[32rem] items-center justify-center bg-gray-900">
      <img src={cafeBackground} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover"/>
      <div aria-hidden="true" className="absolute inset-0 bg-black/60"/>
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
       {cafe?.logoUrl&&failedLogo!==cafe.logoUrl?<img src={cafe.logoUrl} alt={t('Cafe logo')} className="h-full w-full object-cover" onError={()=>setFailedLogo(cafe.logoUrl)}/>:<span data-login-panel-logo-fallback aria-hidden="true" className="text-5xl font-bold text-primary-700">C</span>}
      </div>
      <div className="absolute inset-x-8 bottom-8 lg:inset-x-12 lg:bottom-12 text-center text-white">
       <h2 className="text-2xl lg:text-3xl font-bold">{t('Your cafe, connected.')}</h2>
       <p className="mt-3 text-sm">{t('One workspace for your cafe team. Sign in with your admin or cashier account.')}</p>
      </div>
     </aside>
     <form onSubmit={submit} className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:p-12">
      <div><p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('Welcome back')}</p><h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">{t('Sign in')}</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t('Enter your account details to continue.')}</p></div>
      <div className="relative">
       <UserIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-gray-400"/>
       <input aria-label={t('Username')} placeholder={t('Username')} name="username" autoComplete="username" required maxLength={100} pattern="[A-Za-z0-9_.-]+" className="form-input h-11 w-full placeholder-gray-600 dark:placeholder-gray-400 pl-10"/>
      </div>
      <div className="relative">
       <LockClosedIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-gray-400"/>
       <input id="login-password" aria-label={t('Password')} placeholder={t('Password')} name="password" type={showPassword?'text':'password'} autoComplete="current-password" required className="form-input h-11 w-full placeholder-gray-600 dark:placeholder-gray-400 pl-10 pr-12"/>
       <button type="button" aria-label={t(showPassword?'Hide password':'Show password')} title={t(showPassword?'Hide password':'Show password')} aria-controls="login-password" onClick={()=>setShowPassword(value=>!value)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">{showPassword?<EyeSlashIcon aria-hidden="true" className="h-5 w-5"/>:<EyeIcon aria-hidden="true" className="h-5 w-5"/>}</button>
      </div>
      <button className={`${primary} w-full`} type="submit" disabled={busy}>{busy?t('Signing in…'):t('Sign in')}</button>
     </form>
    </section>
   </div>
   <footer className="space-y-1 text-center text-sm text-gray-500 dark:text-gray-400 [overflow-wrap:anywhere]">
    {cafe?.socialMedia&&<p>{cafe.socialMedia}</p>}
    {cafe?.address&&<address className="whitespace-pre-line not-italic">{cafe.address}</address>}
   </footer>
  </div>
 </main>;
}
