import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

const COLORS = {
  bg: '#1B5E20',
  bgEnd: '#0D3B13',
  white: '#FFFFFF',
  whiteDim: '#FFFFFFB3',
  accent: '#FFD54F',
};

/**
 * Small "Next Prayer" widget — shows the upcoming prayer name and time.
 * Tapping it opens the app.
 */
export const NextPrayerWidget = ({ nextPrayerLabel, nextPrayerTime12h }) => {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: COLORS.bg,
        borderRadius: 16,
        padding: 14,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
      }}
      clickAction="OPEN_APP"
    >
      <TextWidget
        text="NEXT PRAYER"
        style={{
          fontSize: 11,
          fontWeight: '700',
          color: COLORS.accent,
          letterSpacing: 1,
        }}
      />
      <TextWidget
        text={nextPrayerLabel}
        style={{
          fontSize: 26,
          fontWeight: '900',
          color: COLORS.white,
          marginTop: 4,
        }}
      />
      <TextWidget
        text={nextPrayerTime12h}
        style={{
          fontSize: 18,
          fontWeight: '600',
          color: COLORS.whiteDim,
          marginTop: 2,
        }}
      />
    </FlexWidget>
  );
};
