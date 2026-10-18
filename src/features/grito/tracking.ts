import { recordEvent } from './grito.functions';
import type { eventNames } from './survey';
export function track(event:typeof eventNames[number],product_id?:'chocolate'|'vanilla'|'creatine'){
 let id=sessionStorage.getItem('grito-session');if(!id){id=crypto.randomUUID();sessionStorage.setItem('grito-session',id);}
 const once=['landing_view','feedback_form_started','feedback_form_submitted','pilot_contact_form_started','pilot_contact_submitted'].includes(event);
 if(once&&sessionStorage.getItem(`grito-${event}`))return;
 if(once)sessionStorage.setItem(`grito-${event}`,'pending');
 void recordEvent({data:{anonymous_session_id:id,event_name:event,product_id}}).then(()=>{if(once)sessionStorage.setItem(`grito-${event}`,'saved');}).catch(error=>{if(once)sessionStorage.removeItem(`grito-${event}`);console.warn('Anonymous event could not be saved',error);});
}
