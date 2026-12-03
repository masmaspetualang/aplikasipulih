import React from 'react';
import { StyleSheet, View } from 'react-native';

export function AuthAmbientBackground() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.orb, styles.mintOrb]} />
      <View style={[styles.orb, styles.champagneOrb]} />
      <View style={[styles.orb, styles.sageOrb]} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { position: 'absolute', borderRadius: 999 },
  mintOrb: { width: 440, height: 440, top: -250, right: -150, backgroundColor: '#B9DDC9', opacity: 0.72 },
  champagneOrb: { width: 390, height: 390, bottom: -245, left: -175, backgroundColor: '#EBD5B5', opacity: 0.68 },
  sageOrb: { width: 210, height: 210, top: '42%', right: -150, backgroundColor: '#C8DCD0', opacity: 0.54 },
});
