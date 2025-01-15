import { useEffect, useMemo, useState } from 'react';
import { Points, SkPoint, vec } from '@shopify/react-native-skia';
import { AreaSelectionResult, OCRResult } from '../../../utils/Types';
import { Point, TextLine, TextRecognitionResult } from '@react-native-ml-kit/text-recognition';
import Styles from '../../../utils/Styles';
import React from 'react';
import { PhotoFile } from 'react-native-vision-camera';

type BoundingBox = {
  points: SkPoint[],
  isInRect: boolean,
}

type BoundingBoxesProps = {
  ocrResult?: OCRResult,
  screenDims: {
    width: number,
    height: number,
  },
  selectionResult: AreaSelectionResult,
  onSelection: (filteredResult: TextLine[][]) => void
}

function BoundingBoxes({ ocrResult, screenDims, selectionResult, onSelection }: BoundingBoxesProps): React.JSX.Element {
  const [lineBoxes, setLineBoxes] = useState<BoundingBox[]>();

  const fromPhotoToScreenDims = useMemo(() => (point: Point, photo : PhotoFile): Point => {
    let [ width, height ] = [photo.width, photo.height];
    if (width > height && photo.orientation.startsWith('portrait')) {
      [ width, height ] = [ height, width ];
    }
    return ({
      x: point.x * (screenDims.width / width),
      y: point.y * (screenDims.height / height),
    });
  }, [screenDims]);

  const isPointInRectArea = useMemo(() => (point: Point): boolean => {
    if (!selectionResult) {
      return false;
    }
    return (
      selectionResult.x0 <= point.x && point.x <= selectionResult.x0 + selectionResult.width
      && selectionResult.y0 <= point.y && point.y <= selectionResult.y0 + selectionResult.height
    );
  }, [selectionResult]);

  useEffect(() => {
    function transformLineBoxes({ result, photo }: OCRResult): BoundingBox[] | undefined {
      if (result.blocks.length === 0) {
        return undefined;
      }
      return result.blocks.reduce((acc, curr) => {
        acc.push(...curr.lines.map((line) => {
          const corners = line.cornerPoints;
          if (!corners) {
            return { points: [], isInRect: false};
          }
          const transformPoint = (point: Point): SkPoint => {
            return vec(
              point.x,
              point.y
            );
          };
          const localCornerPoints = corners.map((cornerPoint) => {
            return fromPhotoToScreenDims(cornerPoint, photo);
          });
          const isInRect = localCornerPoints.every((cornerPoint) => {
            return isPointInRectArea(cornerPoint);
          });
          const pointVecs = localCornerPoints.map((cornerPoint) => {
            return transformPoint(cornerPoint);
          });
          pointVecs.push(transformPoint(localCornerPoints[0])); //to draw a line between last and first point
          return { points: pointVecs, isInRect };
        }));
        return acc;
      }, [] as BoundingBox[]);
    }
    if(ocrResult) {
      setLineBoxes(transformLineBoxes(ocrResult));
    }
  }, [ocrResult, screenDims, selectionResult, fromPhotoToScreenDims, isPointInRectArea]);

  useEffect(()=> {
    function getFilteredResult(textResult: TextRecognitionResult, boundingBoxesLines: BoundingBox[]): TextLine[][] {
      const filteredBlocks = textResult.blocks.reduce((acc, currBlock) => {
        const linesLen = currBlock.lines.length;
        const selectedLines = currBlock.lines.filter((line, lineIndex) => {
          return boundingBoxesLines[acc.index + lineIndex].isInRect;
        });
        acc.index += linesLen;
        if (selectedLines.length > 0) {
          acc.blocks.push(selectedLines);
        }
        return acc;
      }, {blocks: [], index: 0} as { blocks: TextLine[][], index: number });
      return filteredBlocks.blocks;
    }
    if(ocrResult && lineBoxes) {
      onSelection(getFilteredResult(ocrResult.result, lineBoxes));
    }
  }, [ocrResult, lineBoxes, onSelection]);
  return(
    <>{
      lineBoxes?.map((lineBoxPoints, i) => {
        return(
          <Points
            points={lineBoxPoints.points}
            mode="polygon"
            color={lineBoxPoints.isInRect ? Styles.Colors.primary : Styles.Colors.secondary}
            style="stroke"
            strokeWidth={2}
            key={i}
          />
        );
      })
    }</>
  );
}

export default BoundingBoxes;
