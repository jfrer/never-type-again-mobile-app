import { Keyboard, StyleSheet, View } from 'react-native';
import { RootStackParamList } from '../navigation/RootStackNavigator';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { ParamListBase, useNavigation, usePreventRemove } from '@react-navigation/native';
import SendTextView from '../components/SendTextView';

type Props = NativeStackScreenProps<RootStackParamList, 'Send Text'>;

function SendTextModal({ route }: Props ): React.JSX.Element {
  const { text } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  //close keyboard before navigating back to avoid wrong view size calculation
  usePreventRemove(Keyboard.isVisible(), ({ data }) => {
    Keyboard.dismiss;
    navigation.dispatch(data.action);
  });
  function onMessageSend() {
    navigation.pop(2);
  }
  return (
    <View style={styles.container}>
      <SendTextView defaultText={text} onMessageSend={onMessageSend} />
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
