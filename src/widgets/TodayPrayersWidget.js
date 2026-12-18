import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { PRAYERS } from '../features/prayer/constants';
import { formatTime12h } from '../shared/utils/dateUtils';

const COLORS = {
  bg: '#1B5E20',
  white: '#FFFFFF',
  whiteDim: '#FFFFFFCC',
  accent: '#FFD54F',
  prayed: '#4CAF50',
  missed: '#E53935',
  pending: '#FFFFFF55',
  nextHighlight: '#FFD54F',
};

const statusColor = (status) => {
  if (status === 'prayed') return COLORS.prayed;
  if (status === 'missed') return COLORS.missed;
  return COLORS.pending;
};

/**
 * Medium widget — header + 5 prayer rows (name | dot | time).
 * The "next" prayer is highlighted in yellow.
 */
export const TodayPrayersWidget = ({
  prayerTimes,
  todayStatus,
  nextPrayerId,
}) => {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: COLORS.bg,
        borderRadius: 16,
        padding: 12,
        flexDirection: 'column',
      }}
      clickAction="OPEN_APP"
    >
      <FlexWidget
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <TextWidget
          text="Today's Prayers"
          style={{
            fontSize: 13,
            fontWeight: '700',
            color: COLORS.accent,
            letterSpacing: 0.5,
          }}
        />
      </FlexWidget>

      {PRAYERS.map((prayer) => {
        const t = prayerTimes ? prayerTimes[prayer.id] : null;
        const isNext = prayer.id === nextPrayerId;
        const status = todayStatus ? todayStatus[prayer.id] : 'pending';
        const nameColor = isNext ? COLORS.nextHighlight : COLORS.white;
        const timeColor = isNext ? COLORS.nextHighlight : COLORS.whiteDim;

        return (
          <FlexWidget
            key={prayer.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: 4,
            }}
          >
            <FlexWidget
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flex: 1,
              }}
            >
              <FlexWidget
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: statusColor(status),
                  marginRight: 8,
                }}
              />
              <TextWidget
                text={prayer.name}
                style={{
                  fontSize: 14,
                  fontWeight: isNext ? '700' : '500',
                  color: nameColor,
                }}
              />
            </FlexWidget>
            <TextWidget
              text={t ? formatTime12h(t.time) : '—'}
              style={{
                fontSize: 13,
                fontWeight: isNext ? '700' : '500',
                color: timeColor,
              }}
            />
          </FlexWidget>
        );
      })}
    </FlexWidget>
  );
};
