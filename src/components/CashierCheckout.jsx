import {showModalFrom} from '../utils/motion';
import {useLanguage} from '../context/LanguageContext';
import {useEffect,useId,useRef,useState} from 'react';
import toast from 'react-hot-toast';
import QRCode from 'qrcode';
import {useCashier} from '../context/CashierContext';
import {useAuth} from '../context/AuthContext';
import {cashierApi} from '../api/cashier';
import {adminApi} from '../api/admin';
import {paymentEstimate,reviewPaymentHistory,safeQrUrl} from '../lib/pos';
import {dateTime,downloadBlob,printReceipt,formatMoney} from '../lib/admin';
import {Card,Field,FormError,ConfirmDialog,Badge,primary,secondary} from './AdminUI';

function Money({amounts}){const {t}=useLanguage();
 return <dl className="space-y-2 text-sm">{[['Captured subtotal','subtotalAmount'],['Captured tax','taxAmount'],['Captured total','orderTotalAmount'],['Rounding adjustment','roundingAdjustment'],['Payable','amount'],['Cash received','cashReceived'],['Change','changeAmount']].filter(([,key])=>amounts[key]!=null).map(([label,key])=><div key={key} className="flex flex-wrap justify-between gap-3" data-testid={key==='changeAmount'?'payment-change':undefined}><dt>{t(label)}</dt><dd className="font-medium">{t(formatMoney(amounts[key]))}</dd></div>)}</dl>;
}
function Qr({payment}){const {t}=useLanguage();
 const url=safeQrUrl(payment.qrisQrUrl),[failed,setFailed]=useState(false),[local,setLocal]=useState(null);
 const payload=typeof payment.qrisPayload==='string'&&payment.qrisPayload.length<=10000?payment.qrisPayload:null;
 useEffect(()=>{setFailed(false);},[url]);
 useEffect(()=>{
  let active=true;setLocal(null);
  if(payload&&(!url||failed))QRCode.toDataURL(payload,{errorCorrectionLevel:'M',margin:4,width:480}).then(value=>{if(active)setLocal(value);}).catch(()=>{});
  return()=>{active=false;};
 },[url,payload,failed]);
 const source=(!failed&&url)||local;
 return <div className="space-y-3">{source?<img src={source} alt={t("QRIS payment code")} referrerPolicy="no-referrer" className="w-full max-w-100 mx-auto h-auto bg-white rounded-lg" onError={()=>{setFailed(true);setLocal(null);}}/>:<p role="alert">{t("No usable QR is available. Do not create another charge. Check status or ask an administrator to investigate.")}</p>}{payment.expiresAt&&<p className="text-sm">{t("Provider expiry:")} {t(dateTime(payment.expiresAt))}{t(". Time alone does not confirm expiry; only server status can release this attempt.")}</p>}</div>;
}
function QrModal({payment,order,onClose,trigger}){const {t}=useLanguage();
 const dialog=useRef(),title=useId();
 useEffect(()=>{const element=dialog.current; showModalFrom(element,trigger.current);return()=>{element.close();if(trigger.current?.isConnected)trigger.current.focus();};},[]);
 return <dialog ref={dialog} aria-labelledby={title} onCancel={e=>{e.preventDefault();onClose();}} className="modal bg-card-light dark:bg-card-dark text-gray-800 dark:text-gray-100 rounded-xl shadow-xl m-auto w-[calc(100%-2rem)] max-w-lg backdrop:bg-gray-950/60"><header className="modal-header"><h2 id={title} className="text-lg font-semibold">{t("QRIS payment")}</h2></header><div className="modal-content"><p className="text-center text-sm mb-1">{order.orderNumber}</p><p className="text-center text-2xl font-semibold mb-4">{t(formatMoney(payment.amount))}</p><Qr payment={payment}/><p className="text-sm mt-4">{t("Scan with a QRIS-supported app. Payment completes only after server verification.")}</p></div><footer className="modal-footer"><button type="button" className={secondary} onClick={onClose}>{t("Close QR code")}</button></footer></dialog>;
}
export default function CashierCheckout({data,disabled=false,onRefresh}){const {t,message,language}=useLanguage();
 const pos=useCashier(),auth=useAuth(),id=data.order.id,saved=pos.paymentIntents[id];
 const [method,setMethod]=useState('CASH'),[cash,setCash]=useState(''),[confirmation,setConfirmation]=useState(null),[receipt,setReceipt]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[snapshot,setSnapshot]=useState(null),[invalidEvidence,setInvalidEvidence]=useState('');
 const [qr,setQr]=useState({paymentId:null,open:false}),qrTrigger=useRef();
 const guard=useRef(false),mounted=useRef(true),controllers=useRef(new Set()),latest=useRef(null),budget=useRef(0);
 const history=saved?.history||snapshot?.history||data.history;
 let reviewed,issue='';
 try{reviewed=reviewPaymentHistory(history,id,auth.user.id);issue=reviewed.issue;}catch(e){issue=e.message;}
 try{issue=reviewPaymentHistory(data.history,id,auth.user.id).issue||issue;}catch(e){issue=e.message;}
 issue=saved?.verificationIssue||invalidEvidence||issue;
 const order=reviewed?.order||data.order;
 // Saved attempts retain old facts; summary uses the current paired order.
 let payable=null;if(!issue&&data.order.status==='PENDING'&&order.status==='PENDING')try{payable=paymentEstimate(data.order.totalAmount);}catch{}
 useEffect(()=>{if(!issue&&data.order.status==='PENDING'&&order.status!=='PENDING')onRefresh();},[issue,order.status,data.order.status,onRefresh]);
 const payment=reviewed&&!issue
  ? (saved?history.payments.find(p=>p.requestId===saved.intent.requestId):history.payments.find(p=>['PENDING','PAID'].includes(p.status)))
  : null;
 const state=saved?.status||payment?.status.toLowerCase();
 const active=payment?.method==='QRIS'&&payment.status==='PENDING'&&!issue;
 useEffect(()=>{setQr({paymentId:active?payment.id:null,open:!!active});},[active,payment?.id]);
 const retryBlocked=disabled||!!pos.orderChanges[id]||!!issue||!!data.blocked||data.order.checkoutVersion!==saved?.intent.checkoutVersion;
 const blocked=disabled||!!pos.orderChanges[id]||!!issue||!!data.blocked||!!saved||order.status!=='PENDING';
 let amounts=null,inputError='';
 try{amounts=paymentEstimate(order.totalAmount,method==='CASH'?cash:undefined);if(method==='QRIS'&&!amounts.qrisAllowed)inputError='QRIS amount must be IDR 1–10000000';}catch(e){inputError=e.message;}
 const completion=payment?.status==='PAID'&&order.status==='COMPLETED'&&!issue;
 latest.current={active,saved,payment,pos};
 useEffect(()=>{
  mounted.current=true;
  const timer=setInterval(()=>{
   if(document.visibilityState!=='visible'||!latest.current.active||guard.current||budget.current>=12)return;
   budget.current++;checkStatus(true);
  },10000);
  return()=>{mounted.current=false;clearInterval(timer);for(const controller of controllers.current)controller.abort();controllers.current.clear();};
 },[id]);
 function report(e,notify=true){if(mounted.current&&e.code!=='SESSION_CHANGED'&&e.name!=='AbortError'){setError(e);if(notify)toast.error(message(e));}}
 async function checkStatus(automatic=false){
  if(guard.current)return;
  guard.current=true;setBusy(true);setError('');
  const controller=new AbortController();controllers.current.add(controller);
  try{
   const current=latest.current;
   if(current.saved){const history=await current.pos.verifyPayment(id,{signal:controller.signal,reconcile:current.saved.intent.method==='QRIS'});if(mounted.current&&history.order.status!==data.order.status)onRefresh();}
   else{
    let providerError;
    if(current.payment?.method==='QRIS')try{await cashierApi.reconcilePayment(id,current.payment.id,{signal:controller.signal});}catch(e){providerError=e;}
    controller.signal.throwIfAborted();
    const fresh=await current.pos.readOrder(id,{signal:controller.signal});
    controller.signal.throwIfAborted();
    const review=reviewPaymentHistory(fresh.history,id,auth.user.id);
    if(mounted.current){setSnapshot(fresh);setInvalidEvidence(review.issue);if(!review.issue&&fresh.order.status!==data.order.status)onRefresh();}
    if(providerError)throw providerError;
   }
  }catch(e){
   if(mounted.current&&e.code==='INVALID_PAYMENT_EVIDENCE')setInvalidEvidence(e.message);
   if(!automatic||e.name!=='AbortError')report(e);
  }
  finally{controllers.current.delete(controller);guard.current=false;if(mounted.current)setBusy(false);}
 }
 async function review(){
  if(guard.current||blocked||inputError)return;
  const trigger=document.activeElement;guard.current=true;setBusy(true);setError('');
  try{
   const fresh=await pos.readOrder(id);
   if(fresh.blocked||pos.orderChanges[id])throw Error(fresh.blocked||'Resolve order change before payment');
   if(fresh.order.checkoutVersion!==data.order.checkoutVersion)throw Error('Order changed. Refresh details before paying.');
   const preview=paymentEstimate(fresh.order.totalAmount,method==='CASH'?cash:undefined);
   if(method==='QRIS'&&!preview.qrisAllowed)throw Error('QRIS amount must be IDR 1–10000000');
   const intent=pos.preparePayment(id,{method,checkoutVersion:fresh.order.checkoutVersion,...(method==='CASH'?{cashReceived:preview.cashReceived}:{})});
   if(mounted.current)setConfirmation({intent,amounts:preview,trigger});
  }catch(e){report(e);}finally{guard.current=false;if(mounted.current)setBusy(false);}
 }
 async function reviewSaved(){
  if(guard.current)return;
  const trigger=document.activeElement;guard.current=true;setBusy(true);setError('');
  try{
   const fresh=await pos.readOrder(id);
   if(fresh.blocked||fresh.order.checkoutVersion!==saved.intent.checkoutVersion||pos.orderChanges[id])throw Error(fresh.blocked||'Order changed. Review details before paying.');
   if(mounted.current)setConfirmation({intent:saved.intent,amounts:paymentEstimate(fresh.order.totalAmount,saved.intent.method==='CASH'?saved.intent.cashReceived:undefined),trigger});
  }catch(e){report(e);}finally{guard.current=false;if(mounted.current)setBusy(false);}
 }
 async function pay(){
  if(guard.current)return;
  guard.current=true;setBusy(true);setError('');
  try{
   const result=await pos.submitPayment(id);
   if(mounted.current&&result.order.status!==data.order.status)onRefresh();
  }catch(e){report(e);}finally{guard.current=false;if(mounted.current){setBusy(false);setConfirmation(null);}}
 }
 function discard(){
  try{pos.discardPaymentIntent(id);setConfirmation(null);setSnapshot(null);setError('');onRefresh();}catch(e){report(e);}
 }
 async function download(){
  if(guard.current)return;
  guard.current=true;setBusy(true);setError('');
  try{
   const load=async()=>{
    const fresh=await pos.readOrder(id),review=reviewPaymentHistory(fresh.history,id,auth.user.id);
    if(review.issue||review.order.status!=='COMPLETED')throw Error(review.issue||'Receipt requires verified completion');
    if(!mounted.current)return null;
    if(receipt==='generate'){await adminApi.generateReceipt(id);if(mounted.current)toast.success(t('Receipt generated or existing receipt retained.'));}
    if(!mounted.current)return null;
    const blob=await adminApi.downloadReceipt(id);
    return mounted.current?blob:null;
   };
   if(receipt==='print')await printReceipt(load,{language,t});
   else{const blob=await load();if(blob)downloadBlob(blob,{filename:`order_${id}_receipt.pdf`,mime:'application/pdf'});}
  }catch(e){report(e,false);}finally{guard.current=false;if(mounted.current){setBusy(false);setReceipt(null);}}
 }
 return <>{payable&&<Card title={t('Total to pay')}><Money amounts={{subtotalAmount:data.order.subtotalAmount,taxAmount:data.order.taxAmount,...payable}}/></Card>}<Card title={t("Checkout")} className="[&>header]:flex-wrap" actions={payment&&<p role="status" className="ml-auto text-right text-sm">{t("Server payment status:")} <Badge tone={completion?'good':'warn'}>{t(payment.status)}</Badge></p>}><div className="space-y-4"><FormError error={error}/>{issue&&<p role="alert">{message(issue)}</p>}
  {order.status==='CANCELLED'&&!issue&&<div className="space-y-3"><p role="status">{t("Order cancelled. Create a new order from Point Of Sale to continue.")}</p></div>}
  {completion&&<><p role="status">{t("Payment completion verified.")}</p><Money amounts={payment}/><div className="flex flex-wrap gap-3"><button className={primary} disabled={busy} onClick={()=>setReceipt('download')}>{t("Download receipt")}</button><button className={secondary} disabled={busy} title={t("Generate if missing; existing receipt retained.")} onClick={()=>setReceipt('generate')}>{t("Regenerate receipt")}</button><button className={secondary} disabled={busy} onClick={()=>setReceipt('print')}>{t("Print receipt")}</button></div></>}
  {payment&&<>{active&&<button type="button" ref={qrTrigger} className={secondary} onClick={()=>setQr({paymentId:payment.id,open:true})}>{t("Show QR code")}</button>}</>}
  {saved&&!payment&&<p role="status">{t("Saved payment:")} {t(state)}{t(". Do not create a replacement charge. Check payment history first.")}</p>}
  {saved?.error&&<FormError error={saved.error}/>}
  {saved?.status==='ready'&&!confirmation&&<button className={secondary} disabled={busy} onClick={reviewSaved}>{t("Review saved payment")}</button>}
  {saved?.status==='ready'&&!confirmation&&<button className={secondary} disabled={busy} onClick={discard}>{t("Discard unsent payment")}</button>}
  {(active||(!saved&&!!issue)||(saved&&!['ready','rejected'].includes(state)))&&<button className={secondary} disabled={busy||['checking','submitting'].includes(state)} onClick={()=>checkStatus()}>{t("Check payment status")}</button>}
  {saved?.status==='uncertain'&&saved.retryAllowed&&<button className={primary} disabled={busy||retryBlocked} onClick={pay}>{t("Retry identical payment")}</button>}
  {order.status==='PENDING'&&saved&&!saved.verificationIssue&&['rejected','failed','expired'].includes(state)&&<button className={secondary} disabled={busy} onClick={discard}>{t("Review new attempt")}</button>}
  {order.status==='PENDING'&&!saved&&!payment&&<><Field label={t("Payment method")}>{fieldId=><select id={fieldId} className="form-select w-full" value={method} disabled={busy||blocked} onChange={e=>setMethod(e.target.value)}><option value="CASH">{t("CASH")}</option><option value="QRIS">QRIS</option></select>}</Field>{method==='CASH'&&<Field label={t("Cash received")} value={cash} inputMode="decimal" disabled={busy||blocked} onChange={e=>setCash(e.target.value)}/>}{amounts&&<Money amounts={amounts}/>}<FormError error={inputError}/><button className={primary} disabled={busy||blocked||!!inputError} onClick={review}>{t("Review payment")}</button></>}
  {confirmation&&<ConfirmDialog trigger={confirmation.trigger} title={t("Confirm payment?")} confirmLabel={t("Confirm payment")} busy={busy} onConfirm={pay} onClose={()=>{if(!busy){pos.discardPaymentIntent(id);setConfirmation(null);}}}><p>{t("Order")} {order.orderNumber} · {t(confirmation.intent.method)}{t(". Confirm the captured total and tender before paying.")}</p><Money amounts={confirmation.amounts}/></ConfirmDialog>}
  {receipt&&<ConfirmDialog title={receipt==='print'?t("Print private receipt?"):t("Download private receipt?")} confirmLabel={receipt==='print'?t("Print receipt"):t("Download receipt")} busy={busy} onConfirm={download} onClose={()=>setReceipt(null)}><p>{t("Receipt includes cafe, customer, cashier and transaction details. Use only a trusted device or printer and share only with authorized recipients.")}</p></ConfirmDialog>}
 </div></Card>{active&&qr.open&&qr.paymentId===payment.id&&!confirmation&&<QrModal key={payment.id} payment={payment} order={order} trigger={qrTrigger} onClose={()=>setQr({paymentId:payment.id,open:false})}/>}</>;
}
