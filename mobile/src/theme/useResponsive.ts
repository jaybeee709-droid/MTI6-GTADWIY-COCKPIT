import { useWindowDimensions } from 'react-native';
import { layoutFor, type ResponsiveLayout } from './responsive';

/** Live responsive layout — re-renders on rotation / resize, so
 *  phone, phone-landscape and tablet share one setup. */
export function useResponsive(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  return layoutFor(width, height);
}
