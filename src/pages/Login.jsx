import {useLanguage} from '../context/LanguageContext';
import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {workspaceFor} from '../lib/admin';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from '../components/ThemeToggle';
import {Field,primary} from '../components/AdminUI';
import toast from 'react-hot-toast';
export default function Login(){const {t,message}=useLanguage();
 const {user,login}=useAuth();const [busy,setBusy]=useState(false);
 if(user)return <Navigate to={workspaceFor(user)} replace/>;
 async function submit(e){e.preventDefault();const f=new FormData(e.currentTarget);setBusy(true);try{await login(f.get('username'),f.get('password'));}catch(e){toast.error(message(e));}finally{setBusy(false);}}
 return <main className="min-h-dvh flex flex-col bg-page-light dark:bg-page-dark px-4 sm:px-6 py-6"><div className="flex items-center justify-between gap-4 mb-6"><div><p className="font-bold text-lg text-gray-800 dark:text-gray-100">OpenCafe</p><p className="text-xs text-gray-500 dark:text-gray-400">{t("Cafe workspace")}</p></div><div className="flex items-center gap-3"><LanguageSwitcher/><ThemeToggle/></div></div><div className="flex flex-1 items-center"><section aria-label={t("Sign in")} className="grid w-full md:grid-cols-2 bg-card-light dark:bg-card-dark rounded-xl shadow-sm overflow-hidden"><aside aria-label={t("Welcome")} className="hidden md:flex flex-col justify-center bg-primary-50 dark:bg-primary-500/10 p-8 lg:p-12"><span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300 text-3xl font-bold mb-6">C</span><h2 className="text-2xl lg:text-3xl font-bold text-gray-800 dark:text-gray-100">{t("Your cafe, connected.")}</h2><p className="mt-3 text-sm text-gray-600 dark:text-gray-400 max-w-md">{t("One workspace for your cafe team. Sign in with your admin or cashier account.")}</p></aside><form onSubmit={submit} className="min-w-0 p-6 sm:p-8 lg:p-12 space-y-5"><div><p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t("Welcome back")}</p><h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">{t("Sign in")}</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{t("Enter your account details to continue.")}</p></div><Field label={t("Username")} name="username" autoComplete="username" required maxLength={100} pattern="[A-Za-z0-9_.-]+"/><Field label={t("Password")} name="password" type="password" autoComplete="current-password" required/><button className={`${primary} w-full`} type="submit" disabled={busy}>{busy?t("Signing in…"):t("Sign in")}</button><p className="text-xs text-gray-500 dark:text-gray-400">{t("For admin and cashier accounts.")}</p></form></section></div></main>;
}
