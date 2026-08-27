import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

export function BrandGlobeIcon({ size = 30 }: { size?: number }) {
  return (
    <Svg height={size} viewBox="0 0 32 32" width={size}>
      <Defs>
        <LinearGradient id="brand-globe-gradient-admin" x1="3" x2="29" y1="28" y2="4">
          <Stop offset="0" stopColor="#ED2BA6" />
          <Stop offset="1" stopColor="#A477FF" />
        </LinearGradient>
      </Defs>
      <Circle cx="16" cy="16" fill="none" r="13" stroke="url(#brand-globe-gradient-admin)" strokeWidth="2" />
      <Ellipse cx="16" cy="16" fill="none" rx="6" ry="13" stroke="url(#brand-globe-gradient-admin)" strokeWidth="1.6" />
      <Path d="M3.5 16h25M5.5 10.5h21M5.5 21.5h21" fill="none" stroke="url(#brand-globe-gradient-admin)" strokeWidth="1.6" />
    </Svg>
  );
}
