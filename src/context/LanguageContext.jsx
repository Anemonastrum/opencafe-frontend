import {createContext,useContext,useLayoutEffect,useState} from 'react';
import {languagePreference,translate,translateMessage} from '../lib/i18n';
const LanguageContext=createContext(null);
const storageKey='opencafe-language';
export function LanguageProvider({children}){
 const [language,setCurrent]=useState(()=>{try{return languagePreference(localStorage.getItem(storageKey));}catch{return 'en';}});
 const [persistenceError,setPersistenceError]=useState(false);
 const t=(key,values)=>translate(language,key,values);
 const message=error=>translateMessage(language,error);
 function setLanguage(value){
  if(value!=='en'&&value!=='id')return;
  setCurrent(value);
  try{localStorage.setItem(storageKey,value);setPersistenceError(false);}catch{setPersistenceError(true);}
 }
 useLayoutEffect(()=>{document.documentElement.lang=language;},[language]);
 return <LanguageContext.Provider value={{language,setLanguage,t,message,persistenceError}}>{children}{persistenceError&&<p role="alert" className="fixed bottom-4 left-4 right-4 z-50 rounded-lg bg-card-light dark:bg-card-dark p-3 text-sm shadow-lg">{t('Language preference could not be saved.')}</p>}</LanguageContext.Provider>;
}
export const useLanguage=()=>useContext(LanguageContext);
