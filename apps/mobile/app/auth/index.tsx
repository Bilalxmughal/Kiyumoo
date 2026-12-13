import { Button } from '../../src/components';
import { supabase } from '../../src/lib/supabase';
import { colors, fontFamily, fontWeight, fontSize, spacing, radius } from '@kiyumoo/tokens';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function PhoneScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatted = phone.startsWith('+92') ? phone : `+92${phone.replace(/^0/, '')}`;

  const handleSendOtp = async () => {
    if (phone.length < 10) { setError('Please enter a valid phone number'); return; }
    setError('');
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithOtp({ phone: formatted });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.push({ pathname: '/auth/otp', params: { phone: formatted } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <View style={styles.root}>

          {/* Logo / Brand */}
          <View style={styles.logoWrap}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>K</Text>
            </View>
            <Text style={styles.brand}>KIYUMOO</Text>
            <Text style={styles.tagline}>Pakistan's curated marketplace</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.heading}>Enter your phone</Text>
            <Text style={styles.sub}>We'll send you a one-time code to verify</Text>

            <View style={styles.inputRow}>
              <View style={styles.prefix}>
                <Text style={styles.prefixText}>🇵🇰 +92</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="3XX XXX XXXX"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
                maxLength={11}
                value={phone}
                onChangeText={t => { setPhone(t.replace(/\D/g, '')); setError(''); }}
                autoFocus
              />
            </View>

            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <View style={{ marginTop: spacing[6] }}>
              <Button variant="accent" onPress={handleSendOtp} loading={loading} fullWidth>
                Send Code
              </Button>
            </View>

            <Text style={styles.terms}>
              By continuing you agree to our{' '}
              <Text style={styles.link}>Terms of Service</Text>
              {' '}and{' '}
              <Text style={styles.link}>Privacy Policy</Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  kav:  { flex: 1 },
  root: { flex: 1, paddingHorizontal: spacing[6], justifyContent: 'center' },

  logoWrap: { alignItems: 'center', marginBottom: spacing[12] },
  logoBox:  { width: 72, height: 72, borderRadius: radius['2xl'], backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: spacing[3] },
  logoText: { fontFamily: fontFamily.heading, fontSize: 36, fontWeight: fontWeight.bold, color: colors.textPrimary },
  brand:    { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary, letterSpacing: 3 },
  tagline:  { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing[1] },

  form:    { gap: spacing[2] },
  heading: { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary, marginBottom: spacing[1] },
  sub:     { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textSecondary, marginBottom: spacing[5] },

  inputRow: { flexDirection: 'row', borderWidth: 1.5, borderColor: colors.borderDefault, borderRadius: radius.lg, backgroundColor: colors.bgSurface, overflow: 'hidden' },
  prefix:   { paddingHorizontal: spacing[4], justifyContent: 'center', borderRightWidth: 1, borderRightColor: colors.borderDefault, backgroundColor: colors.bgSecondary },
  prefixText: { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textPrimary },
  input: { flex: 1, paddingHorizontal: spacing[4], paddingVertical: spacing[4], fontFamily: fontFamily.body, fontSize: fontSize.lg, color: colors.textPrimary },

  errorText: { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.error, marginTop: spacing[2] },

  terms: { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textTertiary, textAlign: 'center', marginTop: spacing[5], lineHeight: 18 },
  link:  { color: colors.textSecondary, textDecorationLine: 'underline' },
});
