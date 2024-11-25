import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

function TabBarButton(props: BottomTabBarButtonProps): React.JSX.Element {
  const buttonProps = props as TouchableOpacityProps;
  return (
    <TouchableOpacity
      accessibilityRole="tab"
      {...buttonProps} />
  );
}

export default TabBarButton;
