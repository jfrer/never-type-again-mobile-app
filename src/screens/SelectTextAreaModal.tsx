import React from 'react';
import SelectTextView from '../components/ocr/resultSelection/SelectTextView';
import { useOCRResult } from '../utils/OCRScanContext';

function SelectTextAreaModal(): React.JSX.Element {
  const { ocrResult } = useOCRResult();
  return(
    <>
      {
        ocrResult ?
          <SelectTextView ocrResult={ocrResult}/>
          :
          <></>
      }
    </>
  );
}

export default SelectTextAreaModal;
