import { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { TouchableOpacity, TouchableOpacityProps } from "react-native";
import Styles from "../../utils/Styles";

function TabBarButton(props: BottomTabBarButtonProps): React.JSX.Element {
  const buttonProps = props as TouchableOpacityProps;
  return (
    <TouchableOpacity
      accessibilityRole='tab'
      {...buttonProps}>
    </TouchableOpacity>
  )
}

export default TabBarButton;