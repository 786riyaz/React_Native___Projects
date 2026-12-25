import Svg, { Circle, Path } from 'react-native-svg'
import { useTheme } from './theme'

/** The app mark: a day's progress ring, a completed task and the "My Day" sun */
export function Logo({ size = 64 }: { size?: number }) {
  const { c } = useTheme()
  return (
    <Svg width={size} height={size} viewBox="128 128 768 768" accessibilityLabel="Personal Task Manager logo">
      <Path d="M800.4 429.3 A300 300 0 1 1 594.7 223.6" stroke={c.brand} strokeWidth={76} strokeLinecap="round" fill="none" />
      <Path d="M368 524 L474 630 L650 436" stroke={c.ink} strokeWidth={92} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx="727.7" cy="296.3" r="74" fill={c.now} />
    </Svg>
  )
}
