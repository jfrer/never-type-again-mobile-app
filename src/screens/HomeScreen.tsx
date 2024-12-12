import { StyleSheet, View } from 'react-native';
import SendMsgForm from '../components/SendMsgForm';
import OCRCamera from '../components/OCRCamera';

function HomeScreen(): React.JSX.Element {

  return (
    <View
      style={styles.container}
    >
    <OCRCamera></OCRCamera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //justifyContent: 'center',
    //alignItems: 'center',

  },
});

export default HomeScreen;
