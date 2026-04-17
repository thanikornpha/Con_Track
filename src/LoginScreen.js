import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './AuthContext';

const THEME = {
  primary: '#1D4B98',
  bg: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#333333',
  textSec: '#888888',
  border: '#E0E0E0',
};

export function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) return Alert.alert('แจ้งเตือน', 'กรุณากรอกให้ครบ');
    setLoading(true);
    try { await login(username, password); }
    catch (e) { Alert.alert('ผิดพลาด', e.message); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: THEME.surface }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }} keyboardShouldPersistTaps="handled">
        
        {/* Logo Section */}
        <View style={{ alignItems: 'center', marginBottom: 48 }}>
          <View style={styles.logoCircle}>
            <Text style={{ fontSize: 32 }}>🏗️</Text>
          </View>
          <Text style={styles.title}>OTS MANAGER</Text>
          <Text style={styles.subtitle}>Construction Management</Text>
        </View>

        {/* Form Section */}
        <View>
          <Text style={styles.label}>Username</Text>
          <TextInput 
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="engineer@company.com"
            placeholderTextColor="#BDBDBD"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput 
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor="#BDBDBD"
            secureTextEntry
          />

          {/* Login Button (เพิ่งเพิ่มกลับเข้ามา) */}
          <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
            <Text style={styles.primaryButtonText}>{loading ? 'กำลังเข้าสู่ระบบ...' : 'LOGIN'}</Text>
          </TouchableOpacity>

          {/* Links */}
          <View style={styles.linksRow}>
            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={styles.linkText}>Forgot Password?</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ username: '', password: '', confirm: '', fullName: '', position: '', department: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const u = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleRegister = async () => {
    if (!form.username.trim() || !form.password || !form.fullName.trim()) return Alert.alert('แจ้งเตือน', 'กรุณากรอกให้ครบ');
    if (form.password.length < 4) return Alert.alert('แจ้งเตือน', 'รหัสผ่านอย่างน้อย 4 ตัว');
    if (form.password !== form.confirm) return Alert.alert('แจ้งเตือน', 'รหัสผ่านไม่ตรงกัน');
    setLoading(true);
    try { await register(form); }
    catch (e) { Alert.alert('ผิดพลาด', e.message); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: THEME.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>สมัครสมาชิก</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.label}>ชื่อผู้ใช้ *</Text>
          <TextInput style={styles.input} value={form.username} onChangeText={v => u('username', v)} placeholder="username" />
          
          <Text style={styles.label}>รหัสผ่าน *</Text>
          <TextInput style={styles.input} value={form.password} onChangeText={v => u('password', v)} placeholder="อย่างน้อย 4 ตัว" secureTextEntry />
          
          <Text style={styles.label}>ยืนยันรหัสผ่าน *</Text>
          <TextInput style={styles.input} value={form.confirm} onChangeText={v => u('confirm', v)} placeholder="กรอกอีกครั้ง" secureTextEntry />
          
          <View style={styles.divider} />
          
          <Text style={styles.label}>ชื่อ-นามสกุล *</Text>
          <TextInput style={styles.input} value={form.fullName} onChangeText={v => u('fullName', v)} placeholder="ชื่อจริง นามสกุล" />
          
          <Text style={styles.label}>ตำแหน่ง</Text>
          <TextInput style={styles.input} value={form.position} onChangeText={v => u('position', v)} placeholder="เช่น ผู้จัดการ" />
          
          <Text style={styles.label}>เบอร์โทร</Text>
          <TextInput style={styles.input} value={form.phone} onChangeText={v => u('phone', v)} placeholder="08x-xxx-xxxx" keyboardType="phone-pad" />
          
          <TouchableOpacity style={[styles.primaryButton, { marginTop: 16 }]} onPress={handleRegister} disabled={loading}>
            <Text style={styles.primaryButtonText}>{loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: THEME.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: THEME.primary, letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: THEME.textSec, marginTop: 4 },
  label: { fontSize: 12, color: THEME.textSec, marginBottom: 8, fontWeight: '500' },
  input: { height: 50, borderWidth: 1, borderColor: THEME.border, borderRadius: 8, paddingHorizontal: 16, marginBottom: 20, fontSize: 16, backgroundColor: '#fff', color: THEME.text },
  primaryButton: { backgroundColor: THEME.primary, height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, paddingHorizontal: 4 },
  linkText: { color: THEME.primary, fontSize: 14, fontWeight: '600' },
  header: { backgroundColor: THEME.primary, paddingTop: 50, paddingBottom: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  card: { backgroundColor: THEME.surface, borderRadius: 12, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  divider: { height: 1, backgroundColor: THEME.border, marginVertical: 16 }
});