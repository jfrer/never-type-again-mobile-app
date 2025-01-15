import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Circle, Points, SkPoint, vec } from '@shopify/react-native-skia';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, useDerivedValue, clamp, useAnimatedReaction, runOnJS } from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Styles from '../../../utils/Styles';
import { AreaSelectionNormalized, AreaSelectionResult } from '../../../utils/Types';
import BoundingBoxes from './BoundingBoxes';
import { useOCRResult } from '../../../utils/OCRScanContext';
import { TextLine } from '@react-native-ml-kit/text-recognition';

const cornerPointRadius = 15;

type ImageOverlayProps = {
  initialSelectionNormalized?: AreaSelectionNormalized,
  onSelectionResult: (selectionResult: TextLine[][]) => void
}

function ImageOverlay({ initialSelectionNormalized, onSelectionResult }: ImageOverlayProps): React.JSX.Element {
  const [screenDims, setScreenDims] = useState({width: 0, height: 0});
  const [selectedOCRResult, setSelectedOCRResult] = useState<TextLine[][]>([]);
  const [selectionResult, setSelectionResult] = useState<AreaSelectionResult>({width: 0, height: 0, x0: 0, y0: 0, screenWidth: 0, screenHeight: 0});
  const { ocrResult } = useOCRResult();
  const sharedScreenWidth = useSharedValue<number>(0);
  const sharedScreenHeight = useSharedValue<number>(0);
  const x0 = useSharedValue<number>(0);
  const y0 = useSharedValue<number>(0);
  const x1 = useSharedValue<number>(0);
  const y1 = useSharedValue<number>(0);
  const x2 = useSharedValue<number>(0);
  const y2 = useSharedValue<number>(0);
  const x3 = useSharedValue<number>(0);
  const y3 = useSharedValue<number>(0);
  const pressed0 = useSharedValue<boolean>(false);
  const pressed1 = useSharedValue<boolean>(false);
  const pressed2 = useSharedValue<boolean>(false);
  const pressed3 = useSharedValue<boolean>(false);
  const points = useDerivedValue<SkPoint[]>(() => {
    return [
      vec(x0.get(), y0.get()),
      vec(x1.get(), y1.get()),
      vec(x2.get(), y2.get()),
      vec(x3.get(), y3.get()),
      vec(x0.get(), y0.get()),
    ];
  });

  const rectDims = useDerivedValue(() => {
    const xMin = Math.min(x0.value, x1.value, x2.value, x3.value);
    const yMin = Math.min(y0.value, y1.value, y2.value, y3.value);
    const xMax = Math.max(x0.value, x1.value, x2.value, x3.value);
    const yMax = Math.max(y0.value, y1.value, y2.value, y3.value);
    return {
      width: xMax - xMin,
      height: yMax - yMin,
      left: xMin,
      top: yMin,
    };
  });

  const pressed = useDerivedValue(() => {
    return (pressed0.value || pressed1.value || pressed2.value || pressed3.value);
  });
  useAnimatedReaction(() => {
    return pressed.value && rectDims.value;
  },
  () => {
    if (!pressed.value) {
      runOnJS(setSelectionResult)({
        width: rectDims.value.width,
        height: rectDims.value.height,
        x0: rectDims.value.left,
        y0: rectDims.value.top,
        screenWidth: screenDims.width,
        screenHeight: screenDims.height,
      });
    }
  }
  );

  useEffect(() => {
    onSelectionResult(selectedOCRResult);
  }, [selectedOCRResult, onSelectionResult]);

  useEffect(() => {
    const rectFactors: AreaSelectionNormalized = initialSelectionNormalized ?? {
      widthFactor: 3 / 4,
      heightFactor: 1 / 3,
      left: 1 / 8,
      top: 1 / 3,
    };
    const topLeft = {x: screenDims.width * rectFactors.left, y: screenDims.height * rectFactors.top};
    //set coords
    x0.set(topLeft.x);
    y0.set(topLeft.y);
    x1.set(topLeft.x + screenDims.width * rectFactors.widthFactor);
    y1.set(topLeft.y);
    x2.set(topLeft.x + screenDims.width * rectFactors.widthFactor);
    y2.set(topLeft.y + screenDims.height * rectFactors.heightFactor);
    x3.set(topLeft.x);
    y3.set(topLeft.y + screenDims.height * rectFactors.heightFactor);
    sharedScreenWidth.set(screenDims.width);
    sharedScreenHeight.set(screenDims.height);
  }, [screenDims, initialSelectionNormalized]);

  const clampX = (value: number) => {
    'worklet';
    return clamp(value, 0, sharedScreenWidth.value); //need to use the shared value here
  };

  const clampY = (value: number) => {
    'worklet';
    return clamp(value, 0, sharedScreenHeight.value);
  };

  const gesture0 = useMemo(() => {
    return Gesture.Pan()
      .onBegin(() => {
        pressed0.value = true;
      })
      .onChange((e) => {
        x0.value = clampX(x0.value + e.changeX);
        y0.value = clampY(y0.value + e.changeY);
        y1.value = clampY(y1.value + e.changeY);
        x3.value = clampX(x3.value + e.changeX);
      })
      .onFinalize(() => {
        pressed0.value = false;
      });
  }, []);

  const gesture1 = useMemo(() => {
    return Gesture.Pan()
      .onBegin(() => {
        pressed1.value = true;
      })
      .onChange((e) => {
        x1.value = clampX(x1.value + e.changeX);
        y1.value = clampY(y1.value + e.changeY);
        y0.value = clampY(y0.value + e.changeY);
        x2.value = clampX(x2.value + e.changeX);
      })
      .onFinalize(() => {
        pressed1.value = false;
      });
  }, []);

  const gesture2 = useMemo(() => {
    return Gesture.Pan()
      .onBegin(() => {
        pressed2.value = true;
      })
      .onChange((e) => {
        x2.value = clampX(x2.value + e.changeX);
        y2.value = clampY(y2.value + e.changeY);
        x1.value = clampX(x1.value + e.changeX);
        y3.value = clampY(y3.value + e.changeY);
      })
      .onFinalize(() => {
        pressed2.value = false;
      });
  }, []);

  const gesture3 = useMemo(() => {
    return Gesture.Pan()
      .onBegin(() => {
        pressed3.value = true;
      })
      .onChange((e) => {
        x3.value = clampX(x3.value + e.changeX);
        y3.value = clampY(y3.value + e.changeY);
        x0.value = clampX(x0.value + e.changeX);
        y2.value = clampY(y2.value + e.changeY);
      })
      .onFinalize(() => {
        pressed3.value = false;
      });
  }, []);

  const animatedStyle0 = useAnimatedStyle(() => ({
    transform: [
      { translateX: withTiming(x0.value) },
      { translateY: withTiming(y0.value) },
    ],
  }));
  const animatedStyle1 = useAnimatedStyle(() => ({
    transform: [
      { translateX: withTiming(x1.value) },
      { translateY: withTiming(y1.value) }],
  }));
  const animatedStyle2 = useAnimatedStyle(() => ({
    transform: [
      { translateX: withTiming(x2.value) },
      { translateY: withTiming(y2.value) },
    ],
  }));
  const animatedStyle3 = useAnimatedStyle(() => ({
    transform: [
      { translateX: withTiming(x3.value) },
      { translateY: withTiming(y3.value) },
    ],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Canvas
        onLayout={(event: any) => {
          const { width, height } = event.nativeEvent.layout;
          setScreenDims({ width, height });
        }}
        style={styles.canvas}
        opaque>
        <BoundingBoxes ocrResult={ocrResult} screenDims={screenDims} selectionResult={selectionResult} onSelection={setSelectedOCRResult} />
        <Points
          points={points}
          mode="polygon"
          color={Styles.Colors.primary}
          style="stroke"
          strokeWidth={4}
         />
        <Circle cx={x0} cy={y0} r={cornerPointRadius} color={Styles.Colors.primary} />
        <Circle cx={x1} cy={y1} r={cornerPointRadius} color={Styles.Colors.primary} />
        <Circle cx={x2} cy={y2} r={cornerPointRadius} color={Styles.Colors.primary} />
        <Circle cx={x3} cy={y3} r={cornerPointRadius} color={Styles.Colors.primary} />
      </Canvas>
      <GestureDetector gesture={gesture0}>
        <Animated.View style={[styles.circle, animatedStyle0]} />
      </GestureDetector>
      <GestureDetector gesture={gesture1}>
        <Animated.View style={[styles.circle, animatedStyle1]} />
      </GestureDetector>
      <GestureDetector gesture={gesture2}>
        <Animated.View style={[styles.circle, animatedStyle2]} />
      </GestureDetector>
      <GestureDetector gesture={gesture3}>
        <Animated.View style={[styles.circle, animatedStyle3]} />
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
  },
  circle: {
		position: 'absolute',
		top: -cornerPointRadius,
		left: -cornerPointRadius,
		width: cornerPointRadius * 2,
		height: cornerPointRadius * 2,
	},
});

export default ImageOverlay;
