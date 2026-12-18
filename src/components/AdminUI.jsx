import {useLanguage} from '../context/LanguageContext';
import {Children,Fragment,cloneElement,useEffect,useId,useRef,useState} from 'react';
import {showModalFrom} from '../utils/motion';
import {imageError} from '../lib/admin';
import Skeleton from './Skeleton';
import {ArrowUpTrayIcon,ChevronLeftIcon,ChevronRightIcon,TrashIcon} from '@heroicons/react/24/outline';
export const primary='btn bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50';
export const secondary='btn border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700';
export function Card({title,children,actions,footer,className='',style}){return <section style={style} className={`bg-card-light dark:bg-card-dark shadow-sm rounded-xl ${className}`}>{(title||actions)&&<header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-4"><h2 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h2>{actions}</header>}<div className="p-5">{children}</div>{footer&&<footer className="px-5 py-4 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap items-center justify-end gap-3 [&>nav]:w-full [&>nav]:pt-0">{footer}</footer>}</section>;}
export function Field({label,hint,children,...props}){const id=useId();return <div className={props.className||''}><label htmlFor={id} className="block text-sm font-medium mb-1">{label}</label>{typeof children==='function'?children(id):<input id={id} aria-describedby={hint?`${id}-hint`:undefined} {...props} className="form-input w-full"/>}{hint&&<p id={`${id}-hint`} className="text-xs text-gray-500 mt-1">{hint}</p>}</div>;}
export function PageState({resource,empty=false,children}){const {t,message}=useLanguage();if(resource.loading)return <Skeleton/>;if(resource.error)return <div role="alert" className="py-6"><p className="text-red-600 dark:text-red-400 mb-3">{message(resource.error)}</p><button className={secondary} onClick={resource.reload}>{t("Retry")}</button></div>;if(empty)return <p className="py-8 text-gray-500">{t("No records found.")}</p>;return children;}
export function Pagination({page,total=0,limit=20,onChange}){
 const {t}=useLanguage(),pages=Math.max(1,Math.ceil(total/limit));
 const start=Math.max(2,Math.min(page-1,pages-2)),end=Math.min(pages-1,Math.max(page+1,3));
 const numbers=pages<=5?Array.from({length:pages},(_,i)=>i+1):[1,...(start>2?['before']:[]),...Array.from({length:end-start+1},(_,i)=>start+i),...(end<pages-1?['after']:[]),pages];
 return <nav aria-label={t("Pagination")} className="flex items-center justify-end gap-1 pt-5 text-sm">
  <button type="button" aria-label={t("Previous")} title={t("Previous page")} className={`${primary} shrink-0`} disabled={page<=1} onClick={()=>onChange(page-1)}><ChevronLeftIcon aria-hidden="true" className="h-5 w-5"/></button>
  <div className="flex min-w-0 flex-wrap items-center justify-center">{numbers.map(n=>typeof n==='number'?<button key={n} type="button" aria-label={t("Page {page}",{page:n})} aria-current={n===page?'page':undefined} className={`min-w-6 shrink-0 rounded px-0.5 py-2 focus-visible:outline-2 focus-visible:outline-primary-500 ${n===page?'font-bold text-primary-700 dark:text-primary-300':'font-normal hover:text-primary-700 dark:hover:text-primary-300'}`} onClick={()=>{if(n!==page)onChange(n);}}>{n}</button>:<span key={n} aria-hidden="true" className="shrink-0">…</span>)}</div>
  <button type="button" aria-label={t("Next")} title={t("Next page")} className={`${primary} shrink-0`} disabled={page>=pages} onClick={()=>onChange(page+1)}><ChevronRightIcon aria-hidden="true" className="h-5 w-5"/></button>
  <span className="sr-only" aria-live="polite">{t("Page {page} of {pages}",{page,pages})}</span>
 </nav>;
}
export function Table({headers,children,label}){const {t}=useLanguage();const items=Children.toArray(children),rows=items.length===1&&items[0].type===Fragment?Children.toArray(items[0].props.children):items;label=label??t('Records');return <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase text-gray-500 bg-gray-50 dark:bg-gray-900/30"><tr>{headers.map(h=><th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="motion-stagger divide-y divide-gray-100 dark:divide-gray-700/60">{rows.map((row,index)=>cloneElement(row,{style:{...row.props.style,'--motion-index':index}}))}</tbody></table></div>;}
export const Cell=({children,className=''})=><td className={`px-4 py-4 ${className}`}>{children}</td>;
export function Badge({children,tone='neutral'}){return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${tone==='good'?'bg-primary-100 text-primary-800 dark:bg-primary-500/20 dark:text-primary-300':tone==='warn'?'bg-yellow-100 text-yellow-900 dark:bg-yellow-500/15 dark:text-yellow-400':'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>{children}</span>;}
export function ConfirmDialog({title,children,onConfirm,onClose,busy=false,confirmLabel,trigger}){const {t}=useLanguage();const ref=useRef(),opener=useRef(trigger??document.activeElement);const id=useId();useEffect(()=>{const element=ref.current,source=opener.current;showModalFrom(element,source);return()=>{element.close();if(source?.isConnected)source.focus();};},[]);return <dialog ref={ref} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} aria-labelledby={id} className="modal bg-card-light dark:bg-card-dark text-gray-800 dark:text-gray-100 rounded-xl shadow-xl m-auto w-[calc(100%-2rem)] max-w-lg backdrop:bg-gray-950/60"><header className="modal-header"><h2 id={id} className="text-lg font-semibold">{title}</h2></header><div className="modal-content space-y-4">{children}</div><footer className="modal-footer"><button type="button" className={secondary} disabled={busy} onClick={onClose}>{t("Cancel")}</button><button type="button" className={primary} disabled={busy} onClick={onConfirm}>{busy?t("Saving…"):confirmLabel??t('Confirm')}</button></footer></dialog>;}
export function FormDialog({title,children,actions,onSubmit,onClose,busy=false}){
 const ref=useRef(),id=useId(),opener=useRef(document.activeElement);
 useEffect(()=>{const element=ref.current,trigger=opener.current;showModalFrom(element,trigger);element.querySelector('input:not([type="file"]):not([type="hidden"]):not(:disabled),select:not(:disabled),textarea:not(:disabled)')?.focus();return()=>{element.close();if(trigger?.isConnected)trigger.focus();};},[]);
 return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} className="modal bg-card-light dark:bg-card-dark text-gray-800 dark:text-gray-100 rounded-xl shadow-xl m-auto w-[calc(100%-2rem)] max-w-3xl backdrop:bg-gray-950/60"><header className="modal-header"><h2 id={id} className="text-lg font-semibold">{title}</h2></header><form onSubmit={onSubmit} className="modal-form"><div className="modal-content space-y-5">{children}</div><footer className="modal-footer">{actions}</footer></form></dialog>;
}
export function ImageField({label,current,file,setFile,onClear,busy,compact=false}){const {t,message}=useLanguage();
 label=label??t('Image');
 const [preview,setPreview]=useState(null),[error,setError]=useState('');const id=useId(),input=useRef();
 useEffect(()=>{if(!file){setPreview(null);if(input.current)input.current.value='';return;}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
 return <div>
  <label htmlFor={id} className="block text-sm font-medium mb-2">{label}</label>
  <div className={compact?'flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 p-4':''}>
   {(preview||current)?<img key={preview||current} src={preview||current} alt={label} className={compact?'h-20 w-20 shrink-0 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 object-contain p-2':'h-24 w-24 rounded-xl object-cover mb-3'}/>:compact&&<div aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-400">{t("No image")}</div>}
   <input ref={input} id={id} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" disabled={busy} aria-describedby={`${id}-hint${error?` ${id}-error`:''}`} aria-invalid={!!error} className={compact?'hidden':'form-input w-full'} onChange={e=>{const next=e.target.files[0];const err=imageError(next);setError(err||'');setFile(err?null:next||null);if(err)e.target.value='';}}/>
   <div className={compact?'min-w-0 flex-1 basis-44 flex items-center gap-4':''}>
    <div className="min-w-0 flex-1">
     {compact&&<p className="truncate text-sm text-gray-600 dark:text-gray-300" title={file?.name}>{file?.name||(current?t("Current image"):t("No image selected"))}</p>}
     <p id={`${id}-hint`} className="text-xs text-gray-500 dark:text-gray-400 mt-2">{t("JPEG, PNG or WebP up to 5 MiB. Server validates image dimensions.")}</p>
     {error&&<p id={`${id}-error`} role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{message(error)}</p>}
    </div>
    <div className="flex shrink-0 items-center gap-2">
     {compact&&<button type="button" disabled={busy} aria-label={t("Choose image")} title={t("Choose image")} aria-describedby={`${id}-hint${error?` ${id}-error`:''}`} aria-invalid={!!error} className={`${secondary} h-11 w-11 p-0 focus-visible:outline-2 focus-visible:outline-primary-500`} onClick={()=>input.current?.click()}><ArrowUpTrayIcon aria-hidden="true" className="h-5 w-5"/></button>}
     {current&&onClear&&<button type="button" disabled={busy} aria-label={t("Remove current image")} title={t("Remove current image")} className={`${secondary} h-11 w-11 p-0 text-red-600 dark:text-red-400 focus-visible:outline-2 focus-visible:outline-primary-500`} onClick={onClear}><TrashIcon aria-hidden="true" className="h-5 w-5"/></button>}
    </div>
   </div>
  </div>
 </div>;
}
export function LookupSelect({label,resource,value,onChange,emptyLabel}){const {t,message}=useLanguage();return <Field label={label}>{id=><><select id={id} className="form-select w-full" value={value??''} onChange={onChange} disabled={resource.loading||!!resource.error}><option value="">{resource.loading?t("Loading…"):emptyLabel??t('All')}</option>{resource.data?.map(row=><option key={row.id} value={row.id}>{row.name}{row.isActive===false?t(" (inactive)"):''}</option>)}</select>{resource.error&&<p role="alert" className="text-red-600 text-xs">{message(resource.error)} <button type="button" onClick={resource.reload} className="underline">{t("Retry options")}</button></p>}</>}</Field>;}
export function FormError({error}){const {message}=useLanguage();return error?<p role="alert" className="text-sm text-red-600 dark:text-red-400">{message(error)}</p>:null;}
