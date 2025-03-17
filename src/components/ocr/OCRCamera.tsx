import { useAppState } from '@react-native-community/hooks';
import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, Pressable } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, runOnJS, withSequence, withTiming } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Camera, PhotoFile, Point, TakePhotoOptions, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera';
import Styles from '../../utils/Styles';
import { useSharedValue } from 'react-native-reanimated';

type OCRCameraProps = {
  shouldTakePhoto: boolean
  onPhotoCallback: (photo?: PhotoFile) => void
}

function OCRCamera({ shouldTakePhoto, onPhotoCallback }: OCRCameraProps): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [ isInitialized, setIsInitialized ] = useState(false);
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === 'active';
  const { height, width } = useWindowDimensions();
  const format = useCameraFormat(device, [
    { photoAspectRatio: height / width },
    { photoResolution: 'max' },
    { videoResolution: 'max' },
    { videoAspectRatio: height / width},
  ]);
  const flashOptions = [
    {
      option: 'auto' as TakePhotoOptions['flash'],
      iconName: 'flash-auto',
    },
    {
      option: 'on' as TakePhotoOptions['flash'],
      iconName: 'flash',
    },
    {
      option: 'off' as TakePhotoOptions['flash'],
      iconName: 'flash-off',
    },
  ];
  const [flashOptionIndex, setFlashOptionIndex] = useState<number>(0);

  const focusHighlightOpacity = useSharedValue<number>(0);
  const focusHighlightLeft = useSharedValue<number>(0);
  const focusHighlightTop = useSharedValue<number>(0);

  const cameraRef = useRef<Camera>(null);

  if(shouldTakePhoto) {
    takePhoto();
  }

  const highlightTap = useCallback((point: Point) => {
    focusHighlightLeft.value = point.x;
    focusHighlightTop.value = point.y;
    const easing = Easing.inOut(Easing.sin);
    const time = 200;
    focusHighlightOpacity.value = withSequence(
      withTiming(1, {
        duration: time * 1 / 4,
        easing,
        reduceMotion: ReduceMotion.System,
      }),
      withTiming(0, {
        duration: time * 3 / 4,
        easing,
        reduceMotion: ReduceMotion.System,
      })
    );
  }, [focusHighlightLeft, focusHighlightTop, focusHighlightOpacity]);

  const focus = useCallback((point: Point) => {
    if (!device?.supportsFocus) {return;}
    if (!cameraRef.current) {return;}
    highlightTap(point);
    cameraRef.current.focus(point);
  }, [device, highlightTap]);

  const focusGesture = Gesture.Tap()
    .onEnd(({x, y}) => {
      runOnJS(focus)({x, y});
    });

  function updateFlash() {
    setFlashOptionIndex((flashOptionIndex + 1) % flashOptions.length);
  }

  function getFlashIcon() {
    return flashOptions[flashOptionIndex].iconName;
  }

  async function takePhoto() {
    if (cameraRef.current) {
      const flash = device?.hasFlash ? flashOptions[flashOptionIndex].option : undefined;
      const photo = await cameraRef.current.takePhoto({
        flash: flash,
      });
      onPhotoCallback(photo);
    }
    else {
      onPhotoCallback(undefined);
    }
  }

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  return(
    <View style={styles.cameraContainer}>{
      device ?
      <><GestureDetector gesture={focusGesture}>
        <View style={styles.cameraContainer}>
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            photo
            video
            device={device}
            format={format}
            photoQualityBalance={'quality'}
            isActive={isActive && isInitialized}
            outputOrientation="device"
            onInitialized={ () => {
              setIsInitialized(true);
            }}/>
          <Animated.View style={[
            styles.tapHighlight, {
              opacity: focusHighlightOpacity,
              top: focusHighlightTop,
              left: focusHighlightLeft,
            },
          ]} />
        </View>
      </GestureDetector>
      { device.hasFlash ?
        <View style={styles.flashButtonContainer}>
        <Pressable style={({pressed}) => [
          {
            opacity: pressed ? 0.4 : 0.9,
          },
          styles.flashButton,
        ]} onPress={updateFlash}>
          <Icon name={getFlashIcon()} size={20} color="white" />
        </Pressable>
      </View>
      :
      <></>
      }
      </>
    :
      <Text>No camera device found.</Text>
    }</View>
  );
}

const styles = StyleSheet.create({
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  cameraContainer: {
    flex: 1,
  },
  flashButtonContainer: {
    position: 'absolute',
    right: 20,
    top: 20,
  },
  flashButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Styles.Colors.darkGray,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  tapHighlight: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderColor: Styles.Colors.blueGray,
    borderWidth: 2,
    borderStyle: 'solid',
  },
});

export default OCRCamera;
