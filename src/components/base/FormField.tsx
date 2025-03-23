import React, { useEffect, useState } from 'react';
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
  defaultText?: string,
  validationPattern?: RegExp
  invalidLabel?: string
  allowedCharsPattern?: RegExp
  inputStyles?: any
  onValidChange: (e: any) => void
}

function FormField({label, defaultText, validationPattern, invalidLabel, allowedCharsPattern, inputStyles, onValidChange, ...textInputProps}: FormFieldProps): React.JSX.Element {
  const [text, setText] = useState(defaultText ?? '');

  const [isValid, setIsValid] = useState(validate(text));

  const updateText = (newText: string) => {
    setIsValid(newText.length === 0 || validate(newText));
    setText(clearUnallowedChars(newText));
  };

  function validate(textInput: string): boolean {
    return validationPattern ? validationPattern.test(textInput) : true;
  }

  function clearUnallowedChars(input: string): string {
    if(allowedCharsPattern) {
      return input.replace(allowedCharsPattern, '');
    }
    return input;
  }

  useEffect(() => {
    if (isValid) {
      onValidChange(text);
    }
  }, [isValid, text, onValidChange]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{ label }</Text>

        <TextInput
          style={[styles.input, inputStyles]}
          onChangeText={updateText}
          value={text}
          {...textInputProps}
          selectionColor={Styles.Colors.darkGray}
        />

      {!isValid && text.length > 0 && invalidLabel &&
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
    borderWidth: 2.5,
    borderRadius: 2,
    borderColor: Styles.Colors.primary,
    borderStyle: 'solid',
    minWidth: 150,
    height: 40,
    color: Styles.Colors.darkGray,
  },
  inputContainer: {
    justifyContent: 'center',
    borderWidth: 2.5,
    borderRadius: 2,
    height: 40,
    borderColor: Styles.Colors.primary,
    borderStyle: 'solid',
  },
  label: {
    marginBottom: 2,
    color: Styles.Colors.darkGray,
  },
  invalidLabel: {
    color: Styles.Colors.secondary,
  },
});

export default FormField;
