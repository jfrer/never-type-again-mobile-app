import { useNavigation } from "@react-navigation/native"
import { View } from "react-native"
import IPAddressForm from "../components/IPAddressForm"
import { ConnectionStatus } from "../utils/Types"

function ManualConnectionModal(): React.JSX.Element {
  const navigation = useNavigation()
  //watch if change go back
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'

      }}
    >
    <IPAddressForm/>
    </View>
  )
}

export default ManualConnectionModal;