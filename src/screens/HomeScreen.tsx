import { StyleSheet, View } from 'react-native';
import SendMsgForm from '../components/SendMsgForm';

function HomeScreen(): React.JSX.Element {

  return (
    <View
      style={styles.container}
    >
    <SendMsgForm />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',

  },
});

export default HomeScreen;
