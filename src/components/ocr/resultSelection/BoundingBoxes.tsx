import { useCallback, useEffect, useState } from 'react';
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
  ocrResult: OCRResult,
  screenDims: {
    width: number,
    height: number,
  },
  selectionResult: AreaSelectionResult,
  onSelection: (filteredResult: TextLine[][]) => void
}

function BoundingBoxes({ ocrResult, screenDims, selectionResult, onSelection }: BoundingBoxesProps): React.JSX.Element {
  const [lineBoxes, setLineBoxes] = useState<BoundingBox[]>();
  const fromPhotoToScreenDims = useCallback((point: Point, photo : PhotoFile): Point => {
    let [ width, height ] = [photo.width, photo.height];
    if (width > height && photo.orientation.startsWith('portrait')) {
      [ width, height ] = [ height, width ];
    }
    return ({
      x: point.x * (screenDims.width / width),
      y: point.y * (screenDims.height / height),
    });
  }, [screenDims]);

  const isPointInRectArea = useCallback((point: Point): boolean => {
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
    const screenSizeInitialized = screenDims.width > 0 && screenDims.height > 0;
    if(ocrResult && screenSizeInitialized) {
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
    /**
     * Sorts the blocks returned by {@link getFilteredResult} along the dominant axis.
     * The dominant axis is calculated by the widths and heights of lines.
     * This is needed because the default order isn't always sorted.
     * @param blocks The blocks to sort.
     * @param photo The photo to calculate the local coordinates.
     * @returns Sorted blocks.
     */
    function getSortedResult(blocks: TextLine[][], photo: PhotoFile) {
      /**
       * Calculate the dominant direction of text and return if the blocks should be sorted top-down or left-right.
       * @returns True if there are more (or larger) horizontal lines than vertical lines, else false.
       */
      const getShouldSortTopDown = (): boolean => {
        let totalLineWidth = 0;
        let totalLineHeight = 0;
        let horizontalLineCount = 0;
        let verticalLineCount = 0;
        blocks.forEach((block) => {
          block.forEach((line) => {
            const localPoints = line.cornerPoints?.map((cornerpoint: Point) => {
              return fromPhotoToScreenDims(cornerpoint, photo);
            });
            if (localPoints) {
              const localXCoords = localPoints.map((point) => point.x);
              const localYCoords = localPoints.map((point) => point.y);
              const xMin = Math.min(...localXCoords);
              const xMax = Math.max(...localXCoords);
              const yMin = Math.min(...localYCoords);
              const yMax = Math.max(...localYCoords);
              const lineWidth = xMax - xMin;
              const lineHeight = yMax - yMin;
              totalLineWidth += lineWidth;
              totalLineHeight += lineHeight;
              if(lineWidth !== lineHeight) {
                if(lineWidth > lineHeight) {
                  verticalLineCount++;
                }
                else {
                  horizontalLineCount++;
                }
              }
            }
          });
        });
        if (verticalLineCount === horizontalLineCount) {
          return totalLineWidth > totalLineHeight;
        }
        return verticalLineCount > horizontalLineCount;
      };
      const compareBlocks = (blockA: TextLine[], blockB: TextLine[], shouldSortTopDown: boolean) => {
        const getLocalMins = (block: TextLine[]): Point | undefined => {
          const localCornerPoints = block[0]?.cornerPoints?.map((cornerPoint) => fromPhotoToScreenDims(cornerPoint, photo));
          if(!localCornerPoints) {
            return undefined;
          }
          const localXCoords = localCornerPoints.map((point) => point.x);
          const localYCoords = localCornerPoints.map((point) => point.y);
          return { x: Math.min(...localXCoords), y: Math.min(...localYCoords) };

        };
        const localMinsA = getLocalMins(blockA);
        const localMinsB = getLocalMins(blockB);
        if (!localMinsA || !localMinsB) { return 0; }
        if(shouldSortTopDown) { return localMinsA?.y - localMinsB.y; }
        return localMinsA.x - localMinsB.x; //sort left to right
      };
      const shouldSortTopDown = getShouldSortTopDown();
      return [...blocks].sort((blockA, blockB) => compareBlocks(blockA, blockB, shouldSortTopDown));

    }
    if(ocrResult && lineBoxes) {
      onSelection(getSortedResult(getFilteredResult(ocrResult.result, lineBoxes), ocrResult.photo));
    }
  }, [ocrResult, lineBoxes, onSelection, fromPhotoToScreenDims]);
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
