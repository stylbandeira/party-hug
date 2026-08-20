import { Redirect, type Href } from 'expo-router';

export default function LegacySaleRoute() {
  return <Redirect href={'/events' as Href} />;
}
