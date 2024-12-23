import { StyleSheet, View } from 'react-native';
import OCRCameraView from '../components/camera/OCRCameraView';

function HomeScreen(): React.JSX.Element {

  return (
    <View
      style={styles.container}
    >
    <OCRCameraView></OCRCameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1

  },
});

export default HomeScreen;
