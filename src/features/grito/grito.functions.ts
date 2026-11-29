import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';
import { surveySchema, contactSchema, eventNames } from './survey';
import type { TablesInsert } from '@/integrations/supabase/types';

export async function submitFeedback(input: unknown) {
  const { website, ...answers } = surveySchema.parse(input);
  void website;

  const { error } = await supabase
    .from('validation_responses')
    .insert({ ...answers, prototype_version: 'mvp-v1' } as TablesInsert<'validation_responses'>);

  if (error) throw new Error(`Could not save feedback: ${error.message}`);
  return { saved: true };
}

export async function submitContact(input: unknown) {
  const data = contactSchema.parse(input);
  const { error } = await supabase.from('pilot_interest_contacts').insert({
    email: data.email || null,
    whatsapp_number: data.whatsapp_number || null,
    contact_consent: true,
    consent_text_version: 'pilot-consent-v1',
  });

  if (error) throw new Error(`Could not save trial interest: ${error.message}`);
  return { saved: true };
}

export async function recordEvent(input: unknown) {
  const data = z
    .object({
      anonymous_session_id: z.string().uuid(),
      event_name: z.enum(eventNames),
      product_id: z.enum(['chocolate', 'vanilla', 'creatine']).optional(),
    })
    .parse(input);
  const { error } = await supabase
    .from('prototype_events')
    .insert({ ...data, product_id: data.product_id ?? null });

  if (error) throw new Error(error.message);
  return { saved: true };
}

export async function getResearch() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('Unauthorized: No valid user session.');

  const { data: allowed, error } = await supabase.rpc('has_role', {
    _user_id: user.id,
    _role: 'admin',
  });
  if (error || !allowed) throw new Error('This account is not authorized as a team administrator.');

  async function all<T extends 'validation_responses' | 'prototype_events' | 'pilot_interest_contacts'>(table: T) {
    const rows = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + 999);
      if (error) throw new Error(error.message);
      rows.push(...data);
      if (data.length < 1000) break;
    }
    return rows;
  }

  const [responses, events, contacts] = await Promise.all([
    all('validation_responses'),
    all('prototype_events'),
    all('pilot_interest_contacts'),
  ]);
  return { responses, events, contacts };
}
