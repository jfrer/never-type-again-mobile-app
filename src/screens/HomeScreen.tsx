import { View } from "react-native";
import SendMsgForm from "../components/SendMsgForm";

function HomeScreen(): React.JSX.Element {
  
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'

      }}
    >
    <SendMsgForm></SendMsgForm>
    </View>
  )
}

export default HomeScreen;