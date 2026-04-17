import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './AuthContext'; 

const THEME = {
  primary: '#1D4B98',
  success: '#28A745',
  bg: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#333333',
  textSec: '#888888',
  border: '#E0E0E0',
  infoBg: '#E1F5FE', 
  infoText: '#0277BD',
};

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(1); 
  
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [timeLeft, setTimeLeft] = useState(300); 
  const otpInputRef = useRef(null);

  const { requestPhoneOTP, verifyPhoneOTP, resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (step === 2 && timeLeft > 0) {
      const timerId = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [step, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: 1, label: 'เบอร์โทร' },
      { id: 2, label: 'OTP' },
      { id: 3, label: 'รหัสใหม่' },
    ];

    return (
      <View style={styles.stepContainer}>
        {steps.map((s, index) => {
          const isActive = step === s.id;
          const isPassed = step > s.id;
          return (
            <View key={s.id} style={styles.stepItemContainer}>
              <View style={[
                styles.stepCircle, 
                isActive ? styles.stepCircleActive : isPassed ? styles.stepCirclePassed : styles.stepCircleInactive
              ]}>
                {isPassed ? (
                  <Ionicons name="checkmark" size={24} color="#FFF" />
                ) : (
                  <Text style={[styles.stepNumber, (isActive || isPassed) ? {color: '#FFF'} : {color: THEME.textSec}]}>
                    {s.id}
                  </Text>
                )}
              </View>
              <Text style={styles.stepLabel}>{s.label}</Text>
              {index < steps.length - 1 ? (
                <View style={[styles.stepLine, isPassed && { backgroundColor: THEME.success }]} />
              ) : null}
            </View>
          );
        })}
      </View>
    );
  };

  const handleSendOTP = async () => {
    if (!phone.trim() || phone.length < 9) return Alert.alert('แจ้งเตือน', 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง');
    setLoading(true);
    try {
      if (requestPhoneOTP) await requestPhoneOTP(phone);
      Alert.alert('สำเร็จ', 'ส่งรหัส OTP ผ่าน SMS ไปยังเบอร์ของคุณแล้ว');
      setTimeLeft(300); 
      setStep(2);
    } catch (e) {
      Alert.alert('ผิดพลาด', e.message || 'ไม่สามารถส่ง SMS ได้');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async () => {
    if (otp.length < 6) return Alert.alert('แจ้งเตือน', 'กรุณากรอก OTP 6 หลัก');
    setLoading(true);
    try {
      if (verifyPhoneOTP) await verifyPhoneOTP(phone, otp);
      setStep(3);
    } catch (e) {
      Alert.alert('รหัสไม่ถูกต้อง', 'รหัส OTP ไม่ถูกต้องหรือหมดอายุแล้ว');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async () => {
    if (newPassword.length < 4) return Alert.alert('แจ้งเตือน', 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
    if (newPassword !== confirmPassword) return Alert.alert('แจ้งเตือน', 'รหัสผ่านไม่ตรงกัน');
    setLoading(true);
    try {
      if (resetPassword) await resetPassword(phone, newPassword);
      setStep(4);
    } catch (e) {
      Alert.alert('ผิดพลาด', e.message || 'ไม่สามารถเปลี่ยนรหัสผ่านได้');
    } finally { setLoading(false); }
  };

  const renderStep1 = () => (
    <View style={styles.content}>
      <View style={styles.iconCircle}>
        <Ionicons name="call-outline" size={32} color={THEME.primary} />
      </View>
      <Text style={styles.title}>ลืมรหัสผ่าน?</Text>
      <Text style={styles.subtitle}>กรอกเบอร์โทรศัพท์ที่ลงทะเบียนไว้{'\n'}เราจะส่ง SMS OTP เพื่อยืนยันตัวตน</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>เบอร์โทรศัพท์</Text>
        <TextInput 
          style={styles.input}
          placeholder="08x-xxx-xxxx"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10}
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoBoxText}>ระบบจะส่งรหัส OTP 6 หลักไปยังเบอร์โทรศัพท์ มีอายุ 5 นาที</Text>
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleSendOTP} disabled={loading}>
        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>ส่ง SMS OTP</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.outlineBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.outlineBtnText}>ยกเลิก</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.content}>
      <View style={styles.iconCircle}>
        <Ionicons name="chatbubble-ellipses-outline" size={32} color={THEME.primary} />
      </View>
      <Text style={styles.title}>ยืนยัน OTP</Text>
      <Text style={styles.subtitle}>กรอกรหัส 6 ตัวหลักที่ส่งไปยัง{'\n'}<Text style={{fontWeight: 'bold', color: THEME.primary}}>{phone}</Text></Text>

      <TextInput
        ref={otpInputRef}
        value={otp}
        onChangeText={setOtp}
        maxLength={6}
        keyboardType="number-pad"
        style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
      />
      
      <TouchableOpacity style={styles.otpContainer} activeOpacity={1} onPress={() => otpInputRef.current?.focus()}>
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <View key={index} style={[styles.otpBox, otp.length === index && styles.otpBoxActive]}>
            <Text style={styles.otpText}>{otp[index] || ''}</Text>
          </View>
        ))}
      </TouchableOpacity>

      <Text style={styles.timerText}>รหัสหมดอายุใน <Text style={{color: '#F57C00'}}>{formatTime(timeLeft)}</Text></Text>
      <TouchableOpacity onPress={handleSendOTP} disabled={loading}>
        <Text style={styles.resendText}>ไม่ได้รหัส? <Text style={{textDecorationLine: 'underline'}}>ส่งใหม่อีกครั้ง</Text></Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyOTP} disabled={loading}>
        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>ยืนยัน OTP ➔</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.outlineBtn} onPress={() => setStep(1)}>
        <Text style={styles.outlineBtnText}>ยกเลิก</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.content}>
      <View style={styles.iconCircle}>
        <Ionicons name="lock-closed-outline" size={32} color={THEME.primary} />
      </View>
      <Text style={styles.title}>ตั้งรหัสผ่านใหม่</Text>
      <Text style={styles.subtitle}>รหัสต้องมีอย่างน้อย 4 อักษร{'\n'}ตามเงื่อนไขการสมัครสมาชิก</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>รหัสผ่านใหม่</Text>
        <View style={styles.passwordContainer}>
          <Ionicons name="lock-closed-outline" size={20} color={THEME.textSec} style={{marginRight: 8}} />
          <TextInput 
            style={styles.passwordInput}
            placeholder="อย่างน้อย 4 ตัว"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={THEME.textSec} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>ยืนยันรหัสผ่านใหม่</Text>
        <View style={styles.passwordContainer}>
          <Ionicons name="lock-closed-outline" size={20} color={THEME.textSec} style={{marginRight: 8}} />
          <TextInput 
            style={styles.passwordInput}
            placeholder="กรอกอีกครั้ง"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true}
          />
          {/* แก้ไขบั๊ก Rendering 0 ตรงนี้ครับ */}
          {confirmPassword.length > 0 && confirmPassword === newPassword ? (
            <Ionicons name="checkmark" size={20} color={THEME.success} />
          ) : null}
        </View>
      </View>

      <TouchableOpacity style={[styles.primaryBtn, {marginTop: 20}]} onPress={handleResetPassword} disabled={loading}>
        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryBtnText}>บันทึกรหัสผ่านใหม่ ➔</Text>}
      </TouchableOpacity>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.content}>
      <View style={[styles.iconCircle, { backgroundColor: '#A5D6A7', width: 100, height: 100, borderRadius: 50 }]}>
        <Ionicons name="checkmark" size={60} color={THEME.success} />
      </View>
      <Text style={styles.title}>เปลี่ยนรหัสผ่านสำเร็จ!</Text>
      <Text style={styles.subtitle}>รหัสผ่านของคุณได้รับการอัปเดตแล้ว{'\n'}สามารถเข้าสู่ระบบด้วยรหัสใหม่ได้ทันที</Text>

      <View style={[styles.infoBox, { alignItems: 'center', backgroundColor: '#E0F2F1' }]}>
        <Text style={{color: THEME.success, fontWeight: 'bold'}}>เข้าสู่ระบบด้วยชื่อผู้ใช้ที่ผูกกับเบอร์ :</Text>
        <Text style={{color: THEME.primary, fontSize: 18, marginTop: 4, fontWeight: 'bold'}}>{phone}</Text>
      </View>

      <TouchableOpacity style={[styles.primaryBtn, {marginTop: 40}]} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.primaryBtnText}>กลับไปหน้า Login ➔</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.headerBlue}>
          {step < 4 && (
            <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
              <Text style={styles.backText}>กลับ</Text>
            </TouchableOpacity>
          )}
        </View>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.indicatorWrapper}>{renderStepIndicator()}</View>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  headerBlue: { backgroundColor: THEME.primary, height: 100, justifyContent: 'center', paddingHorizontal: 20 },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  backText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 4 },
  scrollContent: { paddingBottom: 40 },
  indicatorWrapper: { backgroundColor: THEME.surface, paddingVertical: 24, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -20 },
  stepContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  stepItemContainer: { alignItems: 'center', flexDirection: 'row' },
  stepCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  stepCircleActive: { backgroundColor: THEME.primary },
  stepCirclePassed: { backgroundColor: THEME.success },
  stepCircleInactive: { backgroundColor: '#E0E0E0' },
  stepNumber: { fontSize: 20, fontWeight: 'bold' },
  stepLabel: { position: 'absolute', top: 55, fontSize: 12, color: THEME.textSec, width: 60, textAlign: 'center', left: -5 },
  stepLine: { width: 40, height: 2, backgroundColor: '#E0E0E0', zIndex: 1, marginHorizontal: -5 },
  content: { padding: 24, alignItems: 'center', backgroundColor: THEME.bg, flex: 1 },
  iconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center', marginBottom: 20, marginTop: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: THEME.primary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: THEME.textSec, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  formGroup: { width: '100%', marginBottom: 20 },
  label: { fontSize: 12, color: THEME.textSec, marginBottom: 8, fontWeight: '500' },
  input: { height: 50, borderWidth: 1, borderColor: THEME.border, borderRadius: 8, paddingHorizontal: 16, fontSize: 16, backgroundColor: '#fff', color: THEME.text },
  infoBox: { width: '100%', backgroundColor: THEME.infoBg, padding: 16, borderRadius: 8, marginBottom: 24 },
  infoBoxText: { color: THEME.infoText, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  primaryBtn: { width: '100%', backgroundColor: THEME.primary, height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  outlineBtn: { width: '100%', backgroundColor: 'transparent', borderWidth: 1, borderColor: THEME.primary, height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  outlineBtnText: { color: THEME.primary, fontSize: 16, fontWeight: 'bold' },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 24 },
  otpBox: { width: 45, height: 55, borderWidth: 1, borderColor: THEME.border, borderRadius: 8, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' },
  otpBoxActive: { borderColor: THEME.primary, borderWidth: 2 },
  otpText: { fontSize: 24, fontWeight: 'bold', color: THEME.text },
  timerText: { fontSize: 14, color: THEME.textSec, marginBottom: 12 },
  resendText: { fontSize: 14, color: THEME.textSec, marginBottom: 32 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', height: 50, borderWidth: 1, borderColor: THEME.border, borderRadius: 8, paddingHorizontal: 16, backgroundColor: '#fff' },
  passwordInput: { flex: 1, fontSize: 16, color: THEME.text }
});