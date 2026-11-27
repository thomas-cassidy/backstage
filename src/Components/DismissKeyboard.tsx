import { TouchableWithoutFeedback, Keyboard, TouchableWithoutFeedbackProps } from "react-native";

const DismissKeyboard = ({ children, style }: TouchableWithoutFeedbackProps) => {
  return (
    <TouchableWithoutFeedback onPress={() => Keyboard.dismiss()} style={style}>
      {children}
    </TouchableWithoutFeedback>
  );
};

export default DismissKeyboard;
