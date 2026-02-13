import React, { useMemo, useState, useEffect, useContext, createContext } from 'react';

interface FieldEditContextType {
  activeField: string | null;
  setActiveField: (name: string | null) => void;
}

const FieldEditContext = createContext<FieldEditContextType | undefined>(undefined);

// Simple module-level manager so multiple providers subscribe to the same global state
const GlobalFieldEdit = (() => {
  let activeField: string | null = null;
  const listeners = new Set<(v: string | null) => void>();

  return {
    get: () => activeField,
    set: (name: string | null) => {
      activeField = name;
      listeners.forEach((fn) => fn(activeField));
    },
    subscribe: (fn: (v: string | null) => void) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
})();

export const FieldEditProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeField, setActiveFieldState] = useState<string | null>(GlobalFieldEdit.get());

  useEffect(() => {
    const unsub = GlobalFieldEdit.subscribe(setActiveFieldState);
    return unsub;
  }, []);

  const setActiveField = (name: string | null) => GlobalFieldEdit.set(name);

  const value = useMemo(() => ({ activeField, setActiveField }), [activeField]);

  return <FieldEditContext.Provider value={value}>{children}</FieldEditContext.Provider>;
};

export const useFieldEditContext = () => {
  const context = useContext(FieldEditContext);
  return context; // It's okay if it's undefined (not all fields might be wrapped)
};
