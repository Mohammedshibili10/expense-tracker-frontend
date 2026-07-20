import { createContext, useContext } from 'react';

export const UIContext = createContext({
  openAdd: () => {},
  openScanner: () => {},
});

export const useUI = () => useContext(UIContext);
