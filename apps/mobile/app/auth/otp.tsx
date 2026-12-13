import { Button } from '../../src/components';
import { supabase } from '../../src/lib/supabase';
import { colors, fontFamily, fontWeight, fontSize, spacing, radius } from '@kiyumoo/tokens';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const router = useRouter();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleChange = (val: string, idx: number) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    setError('');
    if (digit && idx < OTP_LENGTH - 1) inputs.current[idx + 1]?.focus();
    if (!digit && idx > 0) inputs.current[idx - 1]?.focus();
  };

  const handleKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const token = otp.join('');
    if (token.length < OTP_LENGTH) { setError('Enter the full 6-digit code'); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.verifyOtp({ phone: phone!, token, type: 'sms' });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.replace('/');
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    await supabase.auth.signInWithOtp({ phone: phone! });
    setResendTimer(30);
    setOtp(Array(OTP_LENGTH).fill(''));
    inputs.current[0]?.focus();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <View style={styles.root}>

          {/* Back */}
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <Text style={styles.heading}>Verify your number</Text>
          <Text style={styles.sub}>
            Enter the 6-digit code sent to{'\n'}
            <Text style={{ color: colors.textPrimary, fontWeight: fontWeight.bold }}>{phone}</Text>
          </Text>

          {/* OTP Boxes */}
          <View style={styles.otpRow}>
            {otp.map((digit, i) => (
              <TextInput
                key={i}
                ref={el => { inputs.current[i] = el; }}
                style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
                value={digit}
                onChangeText={v => handleChange(v, i)}
                onKeyPress={e => handleKeyPress(e, i)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                autoFocus={i === 0}
              />
            ))}
          </View>

          {!!error && <Text style={styles.errorText}>{error}</Text>}

          <View style={{ marginTop: spacing[8] }}>
            <Button variant="accent" onPress={handleVerify} loading={loading} fullWidth>
              Verify
            </Button>
          </View>

          {/* Resend */}
          <Pressable onPress={handleResend} disabled={resendTimer > 0} style={{ marginTop: spacing[5], alignItems: 'center' }}>
            <Text style={[styles.resend, resendTimer > 0 && styles.resendDisabled]}>
              {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend code'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  kav:  { flex: 1 },
  root: { flex: 1, paddingHorizontal: spacing[6], paddingTop: spacing[6] },

  back:     { marginBottom: spacing[8] },
  backText: { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textSecondary },

  heading: { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary, marginBottom: spacing[2] },
  sub:     { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textSecondary, lineHeight: 24, marginBottom: spacing[8] },

  otpRow: { flexDirection: 'row', gap: spacing[3], justifyContent: 'center' },
  otpBox: { width: 48, height: 56, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.borderDefault, backgroundColor: colors.bgSurface, textAlign: 'center', fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary },
  otpBoxFilled: { borderColor: colors.textPrimary, backgroundColor: colors.bgPrimary },

  errorText: { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.error, textAlign: 'center', marginTop: spacing[3] },

  resend: { fontFamily: fontFamily.body, fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary },
  resendDisabled: { color: colors.textTertiary },
});
