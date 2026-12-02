/**
 * Instance-unique SVG ids for HuyKitchen (several kitchens can be on screen at once in the variant strip):
 * sid('name') → `hk-<uid>-name`.
 */
import React, { createContext, useContext } from 'react';

const KitchenIdCtx = createContext('main');

export const KitchenIdProvider: React.FC<{ uid: string; children: React.ReactNode }> = ({ uid, children }) => <KitchenIdCtx.Provider value={uid}>{children}</KitchenIdCtx.Provider>;

export const useSid = () => {
  const uid = useContext(KitchenIdCtx);
  return (name: string) => `hk-${uid}-${name}`;
};
