import {useLanguage} from '../context/LanguageContext';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {cashierApi as api} from '../api/cashier';
import {useResource} from '../hooks/useResource';
import {formatMoney,dateTime} from '../lib/admin';
import {Card,Field,PageState,Pagination,Table,Cell,Badge,primary} from '../components/AdminUI';
export default function CashierOrders(){const {t}=useLanguage();
 const [page,setPage]=useState(1),[draft,setDraft]=useState({status:'ALL',orderNumber:''}),[filters,setFilters]=useState({status:'ALL'});
 const orders=useResource(signal=>api.listOrders({...filters,page,limit:20},{signal}),[filters,page]);
 return <div className="space-y-6"><Card title={t("Find my orders")}><form className="grid sm:grid-cols-3 items-end gap-4" onSubmit={e=>{e.preventDefault();setFilters({status:draft.status,...(draft.orderNumber.trim()?{orderNumber:draft.orderNumber.trim()}:{})});setPage(1);}}><Field label={t("Order status")}>{id=><select id={id} className="form-select w-full" value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value})}>{['ALL','PENDING','COMPLETED','CANCELLED'].map(s=><option key={s} value={s}>{t(s)}</option>)}</select>}</Field><Field label={t("Exact order number")} value={draft.orderNumber} maxLength={50} onChange={e=>setDraft({...draft,orderNumber:e.target.value})}/><button type="submit" className={primary}>{t("Apply filters")}</button></form></Card><Card footer={<Pagination page={page} total={orders.data?.total} onChange={setPage}/>} title={t("Own order history")}><PageState resource={orders} empty={orders.data?.orders.length===0}><Table label={t("My orders")} headers={[t("Order"),t("Created"),t("Items"),t("Total"),t("Status")]}>{orders.data?.orders.map(o=><tr key={o.id}><Cell><Link className="text-primary-600 dark:text-primary-300" to={`/my-orders/${o.id}`}>{o.orderNumber}</Link></Cell><Cell className="whitespace-nowrap">{t(dateTime(o.createdAt))}</Cell><Cell>{o._count?.items??t("Unavailable")}</Cell><Cell className="whitespace-nowrap">{t(formatMoney(o.totalAmount))}</Cell><Cell><Badge tone={o.status==='PENDING'?'warn':o.status==='COMPLETED'?'good':'neutral'}>{t(o.status)}</Badge></Cell></tr>)}</Table></PageState></Card></div>;
}
