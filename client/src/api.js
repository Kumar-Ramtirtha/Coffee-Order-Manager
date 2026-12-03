const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const token = () => localStorage.getItem('javashipped_token');
async function request(path, options={}) {
  const headers={'Content-Type':'application/json',...(options.headers||{})};
  if(token()) headers.Authorization=`Bearer ${token()}`;
  const response=await fetch(`${BASE}${path}`,{...options,headers});
  const data=await response.json().catch(()=>({message:'Unexpected server response'}));
  if(!response.ok) throw new Error(data.message||'Request failed');
  return data;
}
export const api={
  drinks:()=>request('/drinks'),
  orders:()=>request('/orders'),
  customerOrders:mobile=>request(`/orders/customer/${encodeURIComponent(mobile)}`),
  createOrder:body=>request('/orders',{method:'POST',body:JSON.stringify(body)}),
  cancelOrder:id=>request(`/orders/${id}`,{method:'DELETE'}),
  updateStatus:(id,status)=>request(`/orders/${id}/status`,{method:'PATCH',body:JSON.stringify({status})}),
  kitchenOrders:()=>request('/admin/orders'),
  analytics:()=>request('/analytics'),
  register:body=>request('/auth/register',{method:'POST',body:JSON.stringify(body)}),
  login:body=>request('/auth/login',{method:'POST',body:JSON.stringify(body)}),
  me:()=>request('/auth/me')
};
