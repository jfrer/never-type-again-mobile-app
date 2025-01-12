import { StyleSheet, View } from 'react-native';
import SendMsgForm from '../components/SendMsgForm';
import { RootStackParamList } from '../navigation/RootStackNavigator';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase, useNavigation } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'Send Text'>;

function SendTextModal({ route }: Props ): React.JSX.Element {
  const { text } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  function onMessageSend() {
    navigation.pop(2);
  }
  return (
    <View style={styles.container}>
      <SendMsgForm defaultText={text} onMessageSend={onMessageSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: 10,
  },
});

export default SendTextModal;
