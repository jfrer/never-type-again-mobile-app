import React, { useState } from 'react';
import {
  Text,
  TextInput,
  View,
  TextInputProps,
  StyleSheet,
} from 'react-native';
import Styles from '../../utils/Styles';

interface FormFieldProps extends TextInputProps {
  label: string
  validationPattern?: RegExp
  invalidLabel?: string
  allowedCharsPattern?: RegExp
  onValidChange: (e: any) => void
}

function FormField({label, validationPattern, invalidLabel, allowedCharsPattern, onValidChange, ...textInputProps}: FormFieldProps): React.JSX.Element {
  const [text, setText] = useState('');

  const updateText = (newText: string) => {
    if(isValid(newText) || newText.length === 0) {
      onValidChange(newText);
    }
    setText(clearUnallowedChars(newText));
  };

  function isValid(input: string): boolean {
    return validationPattern ? validationPattern.test(input) : true;
  }
  function clearUnallowedChars(input: string): string {
    if(allowedCharsPattern) {
      return input.replace(allowedCharsPattern, '');
    }
    return input;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{ label }</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          onChangeText={updateText}
          value={text}
          {...textInputProps}
          selectionColor={Styles.Colors.darkGray}
        />
      </View>
      {!isValid(text) && text.length > 0 && invalidLabel &&
        <Text style={styles.invalidLabel}>
          { invalidLabel }
        </Text>
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  input: {
    width: 150,
    height: 40,
    color: Styles.Colors.darkGray,
  },
  inputContainer: {
    justifyContent: 'center',
    borderWidth: 2.5,
    borderRadius: 10,
    height: 40,
    borderColor: Styles.Colors.primary,
    borderStyle: 'solid',
  },
  label: {
    color: Styles.Colors.darkGray,
  },
  invalidLabel: {
    color: Styles.Colors.secondary,
  },
});

export default FormField;
