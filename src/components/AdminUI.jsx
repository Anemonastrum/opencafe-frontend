import {useEffect,useId,useRef,useState} from 'react';
import {imageError} from '../lib/admin';
import Skeleton from './Skeleton';
import {ArrowUpTrayIcon,ChevronLeftIcon,ChevronRightIcon,TrashIcon} from '@heroicons/react/24/outline';
export const primary='btn bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-50';
export const secondary='btn border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700';
export function Card({title,children,actions,className=''}){return <section className={`bg-white dark:bg-gray-800 shadow-sm rounded-xl ${className}`}>{(title||actions)&&<header className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/60 flex items-center justify-between gap-4"><h2 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h2>{actions}</header>}<div className="p-5">{children}</div></section>;}
export function Field({label,hint,children,...props}){const id=useId();return <div className={props.className||''}><label htmlFor={id} className="block text-sm font-medium mb-1">{label}</label>{typeof children==='function'?children(id):<input id={id} aria-describedby={hint?`${id}-hint`:undefined} {...props} className="form-input w-full"/>}{hint&&<p id={`${id}-hint`} className="text-xs text-gray-500 mt-1">{hint}</p>}</div>;}
export function PageState({resource,empty=false,children}){if(resource.loading)return <Skeleton/>;if(resource.error)return <div role="alert" className="py-6"><p className="text-red-600 dark:text-red-400 mb-3">{resource.error.message}</p><button className={secondary} onClick={resource.reload}>Retry</button></div>;if(empty)return <p className="py-8 text-gray-500">No records found.</p>;return children;}
export function Pagination({page,total=0,limit=20,onChange}){const pages=Math.max(1,Math.ceil(total/limit));return <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-5 text-sm"><span>{total} records · Page {page} of {pages}</span><div className="flex gap-2"><button type="button" aria-label="Previous" title="Previous page" className={secondary} disabled={page<=1} onClick={()=>onChange(page-1)}><ChevronLeftIcon aria-hidden="true" className="h-5 w-5"/></button><button type="button" aria-label="Next" title="Next page" className={secondary} disabled={page>=pages} onClick={()=>onChange(page+1)}><ChevronRightIcon aria-hidden="true" className="h-5 w-5"/></button></div></nav>;}
export function Table({headers,children,label='Records'}){return <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs uppercase text-gray-500 bg-gray-50 dark:bg-gray-900/30"><tr>{headers.map(h=><th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">{children}</tbody></table></div>;}
export const Cell=({children,className=''})=><td className={`px-4 py-4 ${className}`}>{children}</td>;
export function Badge({children,tone='neutral'}){return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${tone==='good'?'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300':tone==='warn'?'bg-yellow-100 text-yellow-900 dark:bg-yellow-500/15 dark:text-yellow-400':'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>{children}</span>;}
export function ConfirmDialog({title,children,onConfirm,onClose,busy=false,confirmLabel='Confirm'}){const ref=useRef();const id=useId();useEffect(()=>{ref.current.showModal();},[]);return <dialog ref={ref} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} aria-labelledby={id} className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl shadow-xl p-6 m-auto w-[calc(100%-2rem)] max-w-lg backdrop:bg-gray-950/60"><h2 id={id} className="text-lg font-semibold mb-4">{title}</h2><div className="space-y-4">{children}</div><div className="flex justify-end gap-3 mt-6"><button type="button" className={secondary} disabled={busy} onClick={onClose}>Cancel</button><button type="button" className={primary} disabled={busy} onClick={onConfirm}>{busy?'Saving…':confirmLabel}</button></div></dialog>;}
export function FormDialog({title,children,onClose,busy=false}){
 const ref=useRef(),id=useId();
 useEffect(()=>{const element=ref.current,trigger=document.activeElement;element.showModal();return()=>{element.close();if(trigger?.isConnected)trigger.focus();};},[]);
 return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl shadow-xl p-5 sm:p-6 m-auto w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] overflow-y-auto backdrop:bg-gray-950/60"><h2 id={id} className="text-lg font-semibold mb-5">{title}</h2>{children}</dialog>;
}
export function ImageField({label='Image',current,file,setFile,onClear,busy,compact=false}){
 const [preview,setPreview]=useState(null),[error,setError]=useState('');const id=useId(),input=useRef();
 useEffect(()=>{if(!file){setPreview(null);if(input.current)input.current.value='';return;}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
 return <div>
  <label htmlFor={id} className="block text-sm font-medium mb-2">{label}</label>
  <div className={compact?'flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 p-4':''}>
   {(preview||current)?<img key={preview||current} src={preview||current} alt={label} className={compact?'h-20 w-20 shrink-0 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 object-contain p-2':'h-24 w-24 rounded-xl object-cover mb-3'}/>:compact&&<div aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-400">No image</div>}
   <input ref={input} id={id} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" disabled={busy} aria-describedby={`${id}-hint${error?` ${id}-error`:''}`} aria-invalid={!!error} className={compact?'hidden':'form-input w-full'} onChange={e=>{const next=e.target.files[0];const err=imageError(next);setError(err||'');setFile(err?null:next||null);if(err)e.target.value='';}}/>
   <div className={compact?'min-w-0 flex-1 basis-44 flex items-center gap-4':''}>
    <div className="min-w-0 flex-1">
     {compact&&<p className="truncate text-sm text-gray-600 dark:text-gray-300" title={file?.name}>{file?.name||(current?'Current image':'No image selected')}</p>}
     <p id={`${id}-hint`} className="text-xs text-gray-500 dark:text-gray-400 mt-2">JPEG, PNG or WebP up to 5 MiB. Server validates image dimensions.</p>
     {error&&<p id={`${id}-error`} role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
    </div>
    <div className="flex shrink-0 items-center gap-2">
     {compact&&<button type="button" disabled={busy} aria-label="Choose image" title="Choose image" aria-describedby={`${id}-hint${error?` ${id}-error`:''}`} aria-invalid={!!error} className={`${secondary} h-11 w-11 p-0 focus-visible:outline-2 focus-visible:outline-violet-500`} onClick={()=>input.current?.click()}><ArrowUpTrayIcon aria-hidden="true" className="h-5 w-5"/></button>}
     {current&&onClear&&<button type="button" disabled={busy} aria-label="Remove current image" title="Remove current image" className={`${secondary} h-11 w-11 p-0 text-red-600 dark:text-red-400 focus-visible:outline-2 focus-visible:outline-violet-500`} onClick={onClear}><TrashIcon aria-hidden="true" className="h-5 w-5"/></button>}
    </div>
   </div>
  </div>
 </div>;
}
export function LookupSelect({label,resource,value,onChange,emptyLabel='All'}){return <Field label={label}>{id=><><select id={id} className="form-select w-full" value={value??''} onChange={onChange} disabled={resource.loading||!!resource.error}><option value="">{resource.loading?'Loading…':emptyLabel}</option>{resource.data?.map(row=><option key={row.id} value={row.id}>{row.name}{row.isActive===false?' (inactive)':''}</option>)}</select>{resource.error&&<p role="alert" className="text-red-600 text-xs">{resource.error.message} <button type="button" onClick={resource.reload} className="underline">Retry options</button></p>}</>}</Field>;}
export function FormError({error}){return error?<p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>:null;}
