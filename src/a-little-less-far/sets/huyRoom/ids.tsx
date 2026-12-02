/**
 * Instance-unique SVG ids for HuyRoom. Several rooms can be on screen at once (the variant strip), so every
 * gradient / clip / filter / light / life id goes through sid('name') → `hr-<uid>-name`.
 */
import React, { createContext, useContext } from 'react';

const SetIdCtx = createContext('main');

export const SetIdProvider: React.FC<{ uid: string; children: React.ReactNode }> = ({ uid, children }) => <SetIdCtx.Provider value={uid}>{children}</SetIdCtx.Provider>;

export const useSid = () => {
  const uid = useContext(SetIdCtx);
  return (name: string) => `hr-${uid}-${name}`;
};
