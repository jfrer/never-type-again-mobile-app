import React, { useState } from 'react';
import OCRCamera from './OCRCamera';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import Styles from '../../utils/Styles';
import { ParamListBase, useIsFocused, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useOCRResultDispatch } from '../../utils/OCRScanContext';
import { PhotoFile } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TextRecognition from '@react-native-ml-kit/text-recognition';

function OCRCameraView() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const OCRDispatch = useOCRResultDispatch();
  const [shouldTakePhoto, setShouldTakePhoto] = useState<boolean>(false);
  const [imageURI, setImageURI] = useState<string>('');
  const [scanning, setScanning] = useState<boolean>(false);
  const isFocused = useIsFocused();

  async function onPhotoResult (photo?: PhotoFile) {
    if (shouldTakePhoto) {
      setShouldTakePhoto(false);
      if (!photo) {return;}
      setScanning(true);
      const _imageURI = photo.path.startsWith('file://') ? photo.path : 'file://' + photo.path;
      setImageURI(_imageURI);
      const result = await TextRecognition.recognize(_imageURI);
      OCRDispatch({ type: 'set', ocrResult: {photo, result} });
      navigation.push('Select the Text Area');
      setScanning(false);
    }
  }
  return(
    <>
      <OCRCamera shouldTakePhoto={shouldTakePhoto} onPhotoCallback={onPhotoResult} />
      { scanning && isFocused ? <ActivityIndicator style={[StyleSheet.absoluteFill, styles.mainActivityIndicator]} size="large" color={Styles.Colors.primary} /> : <></>}
      { !scanning && isFocused ?
       <View style={styles.buttonContainer}>
          <Pressable style={({pressed}) => [
              {
                opacity: pressed ? 0.5 : 1,
              },
              styles.button,
            ]}
            disabled={shouldTakePhoto || scanning || !isFocused}
            onPress={() => setShouldTakePhoto(true)}
            >
            { shouldTakePhoto && isFocused ?
            <ActivityIndicator size="large" />
            :
            <Icon name="scan-helper" color={Styles.Colors.blueGray} size={25}/>
            }
          </Pressable>
        </View>
        :
        <>
          { imageURI ?
          <View style={StyleSheet.absoluteFill}>
            <Image style={styles.image} source={{uri: imageURI}}/>
          </View>
          : <></>
          }
        </>
      }
    </>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: Styles.Colors.primary,
    borderColor: Styles.Colors.blueGray,
    borderWidth: 2,
    width: 55,
    height: 55,
    borderRadius: 27.5,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontWeight: 500,
  },
  image: {
    flex: 1,
    resizeMode: 'cover',
  },
  mainActivityIndicator: {
    zIndex: 1001,
  },
});
export default OCRCameraView;
