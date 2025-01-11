import React, { createContext, Dispatch, useContext, useReducer } from 'react';
import { OCRDispatchAction, OCRState  } from './Types';

const initialState = {
  ocrResult: undefined,
};

const OCRContext = createContext<OCRState>(initialState);

const OCRDispatchContext = createContext<Dispatch<OCRDispatchAction>>({} as Dispatch<OCRDispatchAction>);

type OCRContextProviderProps = {
  children: React.JSX.Element
}

export function OCRContextProvider({children}: OCRContextProviderProps): React.JSX.Element {
  const [ocrState, dispatch] = useReducer(
    ocrResultReducer,
    initialState
  );

  return (
    <OCRContext.Provider value={ocrState}>
       <OCRDispatchContext.Provider value={dispatch}>
          {children}
        </OCRDispatchContext.Provider>
    </OCRContext.Provider>
  );
}

export function useOCRResult() {
  return useContext(OCRContext);
}

export function useOCRResultDispatch() {
  return useContext(OCRDispatchContext);
}

function ocrResultReducer(ocrState: OCRState, action: OCRDispatchAction): OCRState {
  switch (action.type) {
    case 'set': {
      if(action.ocrResult) {
        return {
          ocrResult: {
            photo: action.ocrResult.photo,
            result: action.ocrResult.result,
          },
        };
      }
      else {
        return initialState;
      }
    }
    case 'unset': {
      return initialState;
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
