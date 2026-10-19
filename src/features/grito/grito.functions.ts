import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { surveySchema,contactSchema,eventNames } from './survey';
import type { Database,TablesInsert } from '@/integrations/supabase/types';
function publicClient(){
 const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(!url||!key) throw new Error('Feedback storage is not configured.');
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
}
export const submitFeedback=createServerFn({method:'POST'}).inputValidator((v:unknown)=>surveySchema.parse(v)).handler(async({data})=>{
 const {website,...answers}=data; void website;
 const {error}=await publicClient().from('validation_responses').insert({...answers,prototype_version:'mvp-v1'} as TablesInsert<'validation_responses'>);
 if(error) throw new Error(`Could not save feedback: ${error.message}`); return {saved:true};
});
export const submitContact=createServerFn({method:'POST'}).inputValidator((v:unknown)=>contactSchema.parse(v)).handler(async({data})=>{
 const {error}=await publicClient().from('pilot_interest_contacts').insert({email:data.email||null,whatsapp_number:data.whatsapp_number||null,contact_consent:true,consent_text_version:'pilot-consent-v1'});
 if(error)throw new Error(`Could not save trial interest: ${error.message}`);return {saved:true};
});
export const recordEvent=createServerFn({method:'POST'}).inputValidator((v:unknown)=>z.object({anonymous_session_id:z.string().uuid(),event_name:z.enum(eventNames),product_id:z.enum(['chocolate','vanilla','creatine']).optional()}).parse(v)).handler(async({data})=>{const {error}=await publicClient().from('prototype_events').insert({...data,product_id:data.product_id??null});if(error)throw new Error(error.message);return {saved:true};});
export const getResearch=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:allowed,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(error||!allowed)throw new Error('This account is not authorized as a team administrator.');
 async function all<T extends 'validation_responses'|'prototype_events'|'pilot_interest_contacts'>(table:T){
 const rows=[];for(let offset=0;;offset+=1000){const {data,error}=await context.supabase.from(table).select('*').order('created_at',{ascending:false}).range(offset,offset+999);if(error)throw new Error(error.message);rows.push(...data);if(data.length<1000)break;}return rows;
 }
 const [responses,events,contacts]=await Promise.all([all('validation_responses'),all('prototype_events'),all('pilot_interest_contacts')]);return {responses,events,contacts};
});
