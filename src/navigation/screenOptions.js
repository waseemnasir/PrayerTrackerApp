/**
 * Navigation screen options (DRY - centralized navigation styling)
 */
import { COLORS, TYPOGRAPHY } from '../shared/theme';

export const defaultStackOptions = {
  headerShown: false,
};

export const tabBarOptions = {
  tabBarActiveTintColor: COLORS.primary,
  tabBarInactiveTintColor: COLORS.textLight,
  tabBarStyle: {
    backgroundColor: COLORS.white,
    borderTopColor: COLORS.divider,
    height: 60,
    paddingBottom: 8,
    paddingTop: 4,
  },
  tabBarLabelStyle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  headerShown: false,
};
