import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as dbLogin, register as dbRegister, getUserById } from './db';

// 1. Import supabase เข้ามา (สมมติว่าคุณตั้งค่าไฟล์ supabase.js ไว้แล้ว)
import { supabase } from './supabase'; // ปรับ Path ให้ตรงกับที่เพื่อนคุณสร้างไว้

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('userId').then(async (id) => {
      if (id) {
        const u = await getUserById(parseInt(id));
        if (u) setUser(u);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const u = await dbLogin(username, password);
    setUser(u);
    await AsyncStorage.setItem('userId', String(u.id));
    return u;
  };

  const register = async (data) => {
    const result = await dbRegister(data.username, data.password, data.fullName, data.position, data.department, data.phone);
    const u = await getUserById(result.id);
    setUser(u);
    await AsyncStorage.setItem('userId', String(u.id));
    return u;
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('userId');
  };

  const refreshUser = async () => {
    if (user?.id) {
      const u = await getUserById(user.id);
      setUser(u);
    }
  };

  // ==========================================
  // ฟังก์ชันใหม่สำหรับ Supabase OTP & Reset Password
  // ==========================================

  // แปลงเบอร์ 08x เป็น +668x (Supabase บังคับใช้รหัสประเทศ)
  const formatPhoneForSupabase = (phone) => {
    if (phone.startsWith('0')) {
      return '+66' + phone.slice(1);
    }
    return phone;
  };

  // 1. ขอ OTP
  const requestPhoneOTP = async (phone) => {
    const formattedPhone = formatPhoneForSupabase(phone);
    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    });
    
    if (error) throw new Error(error.message);
  };

  // 2. ยืนยัน OTP
  const verifyPhoneOTP = async (phone, otp) => {
    const formattedPhone = formatPhoneForSupabase(phone);
    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp,
      type: 'sms',
    });

    if (error) throw new Error(error.message);
    // ถ้ายืนยันสำเร็จ Supabase จะสร้าง Session ให้เลยอัตโนมัติ
  };

  // 3. ตั้งรหัสผ่านใหม่
  const resetPassword = async (phone, newPassword) => {
    // เนื่องจากเราได้ Session มาจาก verifyPhoneOTP แล้ว เราจึงอัปเดต User ได้เลย
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) throw new Error(error.message);

    // ทำการ Sign Out ของ Supabase ทิ้ง เพื่อให้ผู้ใช้ไป Log in ใหม่ที่หน้าแรก
    await supabase.auth.signOut();
  };

  return (
    // อย่าลืมส่งฟังก์ชันทั้ง 3 ตัวเข้าไปใน Provider ด้วยครับ 👇
    <AuthContext.Provider value={{ 
      user, loading, login, register, logout, refreshUser,
      requestPhoneOTP, verifyPhoneOTP, resetPassword 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth ต้องใช้ภายใน AuthProvider');
  return ctx;
}