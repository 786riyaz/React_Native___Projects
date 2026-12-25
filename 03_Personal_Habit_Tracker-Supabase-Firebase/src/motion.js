import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

// CHANGE ANIMATION SPEED HERE (milliseconds). Every transition in the app uses this.
export const MOTION_MS = 300;

const run = (value, native) => Animated.timing(value, { toValue: 1, duration: MOTION_MS, easing: Easing.inOut(Easing.ease), useNativeDriver: native });

// returns the colour, fading from the previous one whenever it changes
export function useColor(color) {
  const [pair, setPair] = useState([color, color]);
  const t = useRef(new Animated.Value(1)).current;
  if (pair[1] !== color) {
    t.setValue(0);
    setPair([pair[1], color]);
  }
  useEffect(() => { run(t, false).start(); }, [pair]);
  return t.interpolate({ inputRange: [0, 1], outputRange: pair });
}
// fades its content in again whenever `on` changes
export function Fade({ on, style, children }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => { t.setValue(0); run(t, true).start(); }, [on]);
  return <Animated.View style={[style, { opacity: t }]}>{children}</Animated.View>;
}
