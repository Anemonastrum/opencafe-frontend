import {useLanguage} from '../context/LanguageContext';
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {BellIcon,CheckIcon} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import {adminApi as api} from '../api/admin';
import {useAuth} from '../context/AuthContext';
import {useResource} from '../hooks/useResource';
import {dateTime,formatMoney,validId} from '../lib/admin';
import {secondary} from './AdminUI';
import Skeleton from './Skeleton';

function NotificationText({notification:{type,data}}){const {t}=useLanguage();
 if(type==='DAILY_SALES_REPORT')return <><p className="font-medium">{t("Daily sales report")}</p><p>{data.businessDate} · {data.summary?.paidOrderCount??0} {t("paid orders")}</p><p>{t("Collected:")} {t(formatMoney(data.summary?.collectedAmount))}</p></>;
 if(type==='DAILY_SALES_REPORT_UNAVAILABLE')return <><p className="font-medium">{t("Daily sales report unavailable")}</p><p>{data.businessDate} {t("· Report limit exceeded. Review sales reports for details.")}</p></>;
 if(type==='PAYMENT_SUCCESS')return <><p className="font-medium">{t("Payment received")}</p><p>{data.orderNumber} · {t(data.method)}</p><p>{t(formatMoney(data.amount))}</p></>;
 return <p className="font-medium">{t("New notification")}</p>;
}
export default function DropdownNotifications(){const {t,message}=useLanguage();
 const {generation}=useAuth(),[open,setOpen]=useState(false),[present,setPresent]=useState(false),[busy,setBusy]=useState(false),ref=useRef(),panel=useRef(),scroller=useRef(),mutation=useRef(),request=useRef();
 const seen=useRef(new Set()),feed=useRef({notifications:[],page:0,hasMore:true,loading:false,error:null,entrances:new Set()}),[list,setList]=useState(feed.current);
 const unread=useResource(signal=>api.getUnreadNotificationCount({signal}));
 const loadList=useCallback(async(mode='refresh')=>{
  const previous=feed.current;
  if(mode==='append'&&(request.current||!previous.hasMore))return;
  request.current?.abort();
  const controller=new AbortController();request.current=controller;
  const update=next=>{feed.current=next;setList(next);};
  const reset=mode==='reset',append=mode==='append',first=append?previous.page+1:1,last=append?first:reset?1:Math.max(1,previous.page);
  update({...previous,...(reset?{notifications:[],page:0,hasMore:true,entrances:new Set()}:{}),loading:true,error:null});
  if(reset&&scroller.current)scroller.current.scrollTop=0;
  try{
   let notifications=[],page=first,hasMore=false;
   for(let current=first;current<=last;current++){
    const data=await api.listNotifications({page:current,limit:10},{signal:controller.signal});
    if(controller.signal.aborted)return;
    if(!Array.isArray(data?.notifications)||data.notifications.length>10||!Number.isSafeInteger(data.total)||data.total<0||data.page!==current||data.limit!==10||data.notifications.some(row=>{
     if(!row||typeof row.id!=='string'||!validId(row.id)||typeof row.type!=='string'||typeof row.createdAt!=='string'||!Number.isFinite(Date.parse(row.createdAt))||!(row.readAt===null||typeof row.readAt==='string'&&Number.isFinite(Date.parse(row.readAt)))||!row.data||typeof row.data!=='object'||Array.isArray(row.data))return true;
     const d=row.data;
     if(row.type==='PAYMENT_SUCCESS')return typeof d.orderNumber!=='string'||typeof d.method!=='string';
     if(row.type==='DAILY_SALES_REPORT'||row.type==='DAILY_SALES_REPORT_UNAVAILABLE')return typeof d.businessDate!=='string'||d.summary!=null&&(typeof d.summary!=='object'||Array.isArray(d.summary)||d.summary.paidOrderCount!=null&&!Number.isSafeInteger(d.summary.paidOrderCount));
     return false;
    }))throw Error('Invalid notification response');
    notifications.push(...data.notifications);page=current;hasMore=current*10<data.total&&data.notifications.length===10;
    if(!hasMore)break;
   }
   const entrances=new Set(notifications.filter(row=>!seen.current.has(row.id)).map(row=>row.id));
   notifications=[...new Map([...(append?previous.notifications:[]),...notifications].map(row=>[row.id,row])).values()];
   update({notifications,page,hasMore,loading:false,error:null,entrances});
  }catch(error){if(!controller.signal.aborted&&error.code!=='SESSION_CHANGED')update({...feed.current,loading:false,error,retry:mode});}
  finally{if(request.current===controller)request.current=null;}
 },[]);
 useLayoutEffect(()=>{list.notifications.forEach(row=>seen.current.add(row.id));},[list.notifications]);
 useLayoutEffect(()=>{
  seen.current.clear();feed.current={notifications:[],page:0,hasMore:true,loading:false,error:null,entrances:new Set()};setList(feed.current);
  setOpen(false);setPresent(false);setBusy(false);
  return()=>{request.current?.abort();request.current=null;mutation.current?.abort();mutation.current=null;};
 },[generation]);
 useLayoutEffect(()=>{if(!open){request.current?.abort();request.current=null;}},[open]);
 function loadMore(){const el=scroller.current;if(open&&!feed.current.error&&el&&el.scrollHeight-el.scrollTop-el.clientHeight<80)loadList('append');}
 useEffect(()=>{
  const fill=()=>{const el=scroller.current;if(open&&!feed.current.loading&&!feed.current.error&&feed.current.notifications.length&&el&&el.scrollHeight<=el.clientHeight)loadList('append');};
  fill();window.addEventListener('resize',fill);return()=>window.removeEventListener('resize',fill);
 },[open,list,loadList]);
 useLayoutEffect(()=>{
  if(open||!present)return;
  let active=true;
  Promise.allSettled(panel.current.getAnimations().map(animation=>animation.finished)).then(()=>{if(active)setPresent(false);});
  return()=>{active=false;};
 },[open,present]);
 useEffect(()=>{
  const outside=e=>{if(!e.composedPath().includes(ref.current))setOpen(false);};
  const escape=e=>{if(e.key==='Escape'){setOpen(false);if(ref.current?.contains(document.activeElement))ref.current.querySelector('button').focus();}};
  document.addEventListener('click',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('click',outside);document.removeEventListener('keydown',escape);};
 },[]);
 useEffect(()=>{
  const refresh=()=>{if(document.visibilityState==='visible'){unread.reload();if(open)loadList();}};
  const timer=setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',refresh);};
 },[open,unread.reload,loadList]);
 async function mark(id){
  if(mutation.current)return;
  const controller=new AbortController();mutation.current=controller;setBusy(true);
  try{if(id)await api.markNotificationRead(id,{signal:controller.signal});else await api.markAllNotificationsRead({signal:controller.signal});if(!controller.signal.aborted){if(panel.current?.dataset.open==='true')loadList();unread.reload();}}
  catch(error){if(!controller.signal.aborted&&error.code!=='SESSION_CHANGED')toast.error(message(error));}
  finally{if(mutation.current===controller){mutation.current=null;if(!controller.signal.aborted)setBusy(false);}}
 }
 const count=unread.data?.unreadCount;
 return <div ref={ref} className="relative inline-flex">
  <button type="button" aria-label={t("Notifications")} aria-expanded={open} aria-controls="notifications-panel" onClick={()=>{if(!open){setPresent(true);loadList('reset');unread.reload();}setOpen(!open);}} className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-primary-500"><BellIcon aria-hidden="true" className="h-6 w-6"/>{count>0&&<span data-unread-count aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-primary-600 px-1 text-[10px] font-semibold text-white">{count>99?'99+':count}</span>}<span className="sr-only" aria-live="polite">{unread.error?t("Unread count unavailable"):count!=null?t('{count} unread notifications',{count}):''}</span></button>
  <div ref={panel} id="notifications-panel" hidden={!present} inert={!open} aria-hidden={!open} data-open={open} className="notification-panel origin-top-right absolute right-0 top-full z-50 mt-1 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700/60 dark:bg-gray-800">
   <div className="flex items-center justify-between gap-3 px-4 pt-1.5 pb-2"><h2 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">{t("Notifications")}</h2><button type="button" disabled={busy||!count} onClick={()=>mark()} className="text-xs text-primary-700 dark:text-primary-300 disabled:opacity-50">{t("Mark all as read")}</button></div>
   <div ref={scroller} data-notification-scroll onScroll={loadMore} tabIndex={0} role="region" aria-label={t("Notifications")} aria-busy={list.loading} className="max-h-[60dvh] overflow-y-auto text-sm">
    {unread.error&&<p className="mx-4 mb-3 text-xs text-red-600 dark:text-red-400">{t("Unread count unavailable.")} <button type="button" onClick={unread.reload} className="underline">{t("Retry count")}</button></p>}
    {list.notifications.length>0&&<ul className="motion-stagger">{list.notifications.map(notification=><li key={notification.id} style={{'--motion-index':[...list.entrances].indexOf(notification.id),animationName:list.entrances.has(notification.id)?undefined:'none'}} className={`border-b border-gray-200 px-4 py-2 last:border-0 hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-700/20 ${notification.readAt?'text-gray-500 dark:text-gray-400':'text-gray-800 dark:text-gray-100'}`}><div className="flex items-start gap-2"><div className="min-w-0 flex-1 space-y-1 break-words"><NotificationText notification={notification}/><p className="mt-2 text-xs font-medium text-gray-500 dark:text-gray-400"><time dateTime={notification.createdAt}>{t(dateTime(notification.createdAt))} WIB</time> · {notification.readAt?t("Read"):t("Unread")}</p></div>{!notification.readAt&&<button type="button" disabled={busy} title={t("Mark as read")} aria-label={t('Mark notification {id} as read',{id:notification.id})} onClick={()=>mark(notification.id)} className="shrink-0 rounded-md p-2 text-primary-700 hover:bg-primary-100 dark:text-primary-300 dark:hover:bg-primary-500/10"><CheckIcon aria-hidden="true" className="h-5 w-5"/></button>}</div></li>)}</ul>}
    {list.loading&&<div className="px-4 py-2"><Skeleton label={t("Loading notifications")} rows={list.notifications.length?1:3}/></div>}
    {list.error&&<div role="alert" className="px-4 py-2"><p>{message(list.error)}</p><button type="button" className={`${secondary} mt-3`} onClick={()=>loadList(list.retry)}>{t("Retry")}</button></div>}
    {!list.loading&&!list.error&&!list.notifications.length&&<div className="px-4 py-6 text-center"><p className="font-medium">{t("No notifications yet")}</p><p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t("Notifications will appear here when available.")}</p></div>}
   </div>
  </div>
 </div>;
}
