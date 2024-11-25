import React from 'react';
import { Text } from 'react-native';
import Styles from '../../utils/Styles';

type Props = {
  children: string
}

const LightText = ({children}: Props) => {
  return (
    <Text style={{color: Styles.Colors.gray}}>{children}</Text>
  );
};

export default LightText;
