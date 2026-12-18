/**
 * Triggers an immediate redraw of all installed Prayer Tracker widgets.
 * Safe to call on platforms without the native module — it just no-ops.
 */
import React from 'react';
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { NextPrayerWidget } from './NextPrayerWidget';
import { TodayPrayersWidget } from './TodayPrayersWidget';
import { loadWidgetData } from './widgetData';

const WIDGETS = [
  { name: 'NextPrayer', Component: NextPrayerWidget },
  { name: 'TodayPrayers', Component: TodayPrayersWidget },
];

export const refreshAllWidgets = async () => {
  if (Platform.OS !== 'android') return;
  try {
    const data = await loadWidgetData();
    await Promise.all(
      WIDGETS.map(({ name, Component }) =>
        requestWidgetUpdate({
          widgetName: name,
          renderWidget: () => <Component {...data} />,
          widgetNotFound: () => {},
        })
      )
    );
  } catch (e) {
    console.warn('Widget refresh failed:', e?.message);
  }
};
