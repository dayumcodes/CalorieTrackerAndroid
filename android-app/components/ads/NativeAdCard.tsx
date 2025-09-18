// android-app/components/ads/NativeAdCard.tsx
import React from 'react';
import { View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

export default function NativeAdCard() {
  return (
    <View style={{ width: '100%', alignItems: 'center', paddingVertical: 8 }}>
      <BannerAd
        unitId="ca-app-pub-4555788771065391/6806515992"
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      />
    </View>
  );
}