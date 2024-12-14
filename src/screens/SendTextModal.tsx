import { StyleSheet, View } from "react-native";
import SendMsgForm from "../components/SendMsgForm";
import { RootStackParamList } from '../navigation/RootStackNavigator';
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";

type Props = NativeStackScreenProps<RootStackParamList, 'Send Text'>;

function SendTextModal({ route }: Props ): React.JSX.Element {
  const { text } = route.params;
  const navigation = useNavigation();
  function onMessageSend() {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }
  return (
    <View style={styles.container}>
      <SendMsgForm defaultText={text} onMessageSend={onMessageSend}></SendMsgForm>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: 10
  },
});

export default SendTextModal;