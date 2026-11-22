import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';

export const CustomerAuthContext = createContext<User | null>(null);

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}