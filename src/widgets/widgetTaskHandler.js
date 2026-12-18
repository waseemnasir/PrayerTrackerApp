/**
 * Widget task handler — runs in a headless JS context whenever Android
 * delivers a widget event. Renders the right widget based on widgetName.
 */
import React from 'react';
import { NextPrayerWidget } from './NextPrayerWidget';
import { TodayPrayersWidget } from './TodayPrayersWidget';
import { loadWidgetData } from './widgetData';

const widgetMap = {
  NextPrayer: NextPrayerWidget,
  TodayPrayers: TodayPrayersWidget,
};

export const widgetTaskHandler = async (props) => {
  const widgetName = props.widgetInfo.widgetName;
  const Widget = widgetMap[widgetName];
  if (!Widget) return;

  // For both ADDED and UPDATE we re-fetch fresh data and redraw.
  // CLICK is handled by clickAction="OPEN_APP" in the widget itself.
  if (
    props.widgetAction === 'WIDGET_ADDED' ||
    props.widgetAction === 'WIDGET_UPDATE' ||
    props.widgetAction === 'WIDGET_RESIZED'
  ) {
    const data = await loadWidgetData();
    props.renderWidget(<Widget {...data} />);
  }
};
