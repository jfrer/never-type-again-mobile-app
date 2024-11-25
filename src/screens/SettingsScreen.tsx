import { Button, View } from "react-native";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Styles from "../utils/Styles";

function SettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>()
  return (
    <View>
      <Button title="Connect Manually" color={Styles.Colors.primary} onPress={() => navigation.navigate('Manual Connection')}></Button>
    </View>
  )
}

export default SettingsScreen;