/**
 * Instance-unique SVG ids for ArchOffice (several offices/stairwells can be on screen at once in the strip):
 * sid('name') → `ao-<uid>-name`.
 */
import React, { createContext, useContext } from 'react';

const ArchOfficeIdCtx = createContext('main');

export const ArchOfficeIdProvider: React.FC<{ uid: string; children: React.ReactNode }> = ({ uid, children }) => (
  <ArchOfficeIdCtx.Provider value={uid}>{children}</ArchOfficeIdCtx.Provider>
);

export const useSid = () => {
  const uid = useContext(ArchOfficeIdCtx);
  return (name: string) => `ao-${uid}-${name}`;
};
