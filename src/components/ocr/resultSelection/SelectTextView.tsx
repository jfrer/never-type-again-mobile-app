import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ImageOverlay from './ImageOverlay';
import { AreaSelectionNormalized, OCRResult } from '../../../utils/Types';
import { CornerPoints, TextBlock, TextLine } from '@react-native-ml-kit/text-recognition';
import { View, Image, StyleSheet, Button } from 'react-native';
import Styles from '../../../utils/Styles';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PhotoFile } from 'react-native-vision-camera';

type SelectTextViewProps = {
  ocrResult: OCRResult
}

function SelectTextView ({ocrResult}: SelectTextViewProps): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [selectionResult, setSelectionResult] = useState<TextLine[][]>();
  const [controlledSelection, setControlledSelection] = useState<AreaSelectionNormalized>();
  const [viewSize, setViewSize] = useState({width: 0, height: 0});
  const [imageContainerSizePos, setImageContainerSizePos] = useState({ width: 0, height: 0, left: 0, top: 0});

  /**
  * While the orientation of a photo will be set correctly, the width and height might be switched.
  * This function switches the photo metadata for portrait photos, as height should be bigger that width.
  * As this app is portrait only and the camera matches the locked orientation, this is only done for photos in portrait mode.
  * @param photo A photofile representing a photo taken by the Vision Camera.
  * @returns width, height
  */
  const getPhotoWidthHeight = useCallback((photo: PhotoFile) => {
    let { width, height, orientation } = photo;
    if (width > height && orientation.startsWith('portrait')) {
      [width, height] = [height, width];
    }
    return { width, height };
  }, []);

  const getSelectedText = useMemo((): string => {
    if(!selectionResult) {
      return '';
    }
    return selectionResult.reduce((text, currBlock) => {
      if(text.length > 0) {
        text += '\n';
      }

      text += currBlock.reduce((textBlock, currLine) => {
        if (textBlock.length > 0) {
          if (textBlock[textBlock.length - 1] === '-' && currLine.text.length > 0 && (currLine.text[0] === currLine.text[0].toLowerCase())) {
            textBlock = textBlock.substring(0, textBlock.length - 1); //slice off '-' and combine words
          }
          else {
            textBlock += ' ';
          }
        }
        return textBlock + currLine.text;
      }, '' as string);

      return text;
    }, '' as string);
  }, [selectionResult]);


  useEffect(() => {
    function getLargestBlock({ result }: OCRResult): TextBlock | undefined {
      const blocks = result.blocks;
      let largestBlock: TextBlock | undefined;
      if (blocks.length > 0) {
        largestBlock = blocks[0];
        for (let i = 1; i < blocks.length; i++) {
          const largestSize = (largestBlock.frame?.width ?? 0) * (largestBlock.frame?.height ?? 0);
          const currentSize = (blocks[i].frame?.width ?? 0) * (blocks[i].frame?.height ?? 0);
          if (currentSize > largestSize) {
            largestBlock = blocks[i];
          }
        }
      }
      return largestBlock;
    }
    const calculateLargestSelectionArea = (cornerPoints: CornerPoints[]) => {
      let xMin = Number.POSITIVE_INFINITY;
      let xMax = Number.NEGATIVE_INFINITY;
      let yMin = Number.POSITIVE_INFINITY;
      let yMax = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < cornerPoints.length; i++) {
        for(let j = 0; j < cornerPoints[i].length; j++) {
          const { x, y} = cornerPoints[i][j];
          xMin = Math.min(xMin, x);
          xMax = Math.max(xMax, x);
          yMin = Math.min(yMin, y);
          yMax = Math.max(yMax, y);
        }
      }
      return {left: xMin, top: yMin, width: xMax - xMin, height: yMax - yMin};
    };

    const largestBlock = getLargestBlock(ocrResult);
    if (largestBlock?.frame && largestBlock.cornerPoints && largestBlock.cornerPoints.length > 0 && ocrResult) {
      const largestBlockLineAndBlockCorners = largestBlock.lines.map((line) => line.cornerPoints);
      largestBlockLineAndBlockCorners.push(largestBlock.cornerPoints);
      const largestArea = calculateLargestSelectionArea(largestBlockLineAndBlockCorners.filter((cornerPoints) => !!cornerPoints));
      const { width, height } = getPhotoWidthHeight(ocrResult.photo);
      //minimal padding (+1 in each direction) to account for rounding errors
      setControlledSelection({
        widthFactor: (largestArea.width + 2) / width,
        heightFactor: (largestArea.height + 2) / height,
        left: (largestArea.left - 1) / width,
        top: (largestArea.top - 1) / height,
      });
    }
  }, [ocrResult, getPhotoWidthHeight]);

  useEffect(() => {
    const isViewSizeInitialized = viewSize.width > 0 && viewSize.height > 0;
    if(isViewSizeInitialized) {
      const { width, height } = getPhotoWidthHeight(ocrResult.photo);
      if (width / height > viewSize.width / viewSize.height) {
        setImageContainerSizePos({
          width: viewSize.width,
          height: viewSize.width * (height / width),
          left: 0,
          top: (viewSize.height - viewSize.width * (height / width)) / 2,
        });
      }
      else {
        setImageContainerSizePos({
          width: viewSize.height * (width / height),
          height: viewSize.height,
          left: (viewSize.width - viewSize.height * (width / height)) / 2,
          top: 0,
        });
      }
    }
  }, [ocrResult, viewSize, getPhotoWidthHeight]);

  return (
    <View style={styles.container}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setViewSize({width, height});
    }}>
      <Image
        style={styles.image}
        source={{
          uri: ocrResult.photo.path.startsWith('file://') ? ocrResult.photo.path : 'file://' + ocrResult.photo.path,
        }}
      />
      {
      ocrResult.result.text.length > 0 ?
        <View style={[styles.imageOverlayContainer, {
          width: imageContainerSizePos.width,
          height: imageContainerSizePos.height,
          left: imageContainerSizePos.left,
          top: imageContainerSizePos.top,
          }]}
        >
          <ImageOverlay initialSelectionNormalized={controlledSelection} ocrResult={ocrResult} onTextSelectionResult={setSelectionResult} />
        </View>
        :
        <></>
      }
      <View style={styles.buttonContainer}>
        <Button title="View Text & Edit" color={Styles.Colors.primary} onPress={() => navigation.push('Send Text', { text: getSelectedText})}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    flex: 1,
    resizeMode: 'contain',
  },
  imageOverlayContainer: {
    position: 'absolute',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    width: 150,
    alignSelf: 'center',
  },
});

export default SelectTextView;
