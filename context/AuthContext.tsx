import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, tenantsCollection } from '../lib/firebase';
import { query, where, getDocs } from 'firebase/firestore';

export type TenantData = {
  id: string;
  name: string;
  phone: string;
  room: string;
  roomCode: string;
  monthlyRent: number;
  balance: number;
  propertyId: string;
  landlordId: string;   // ✅ changed from userId
  status: string;
};

type AuthContextType = {
  tenant: TenantData | null;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredTenant();
  }, []);

  const loadStoredTenant = async () => {
    try {
      const stored = await AsyncStorage.getItem('tenantData');
      if (stored) setTenant(JSON.parse(stored));
    } catch (error) {
      console.error('Error loading stored tenant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phone: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // password is the roomCode (e.g., "SR-12")
      const q = query(
        tenantsCollection,
        where('phone', '==', phone),
        where('roomCode', '==', password.toUpperCase()),
        where('status', '==', 'active')
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const docRef = snapshot.docs[0];
        const data = docRef.data();
        const tenantInfo: TenantData = {
          id: docRef.id,
          name: data.name,
          phone: data.phone,
          room: data.room,
          roomCode: data.roomCode,
          monthlyRent: data.monthlyRent,
          balance: data.balance || 0,
          propertyId: data.propertyId,
          landlordId: data.landlordId,   // ✅ store landlordId
          status: data.status,
        };
        setTenant(tenantInfo);
        await AsyncStorage.setItem('tenantData', JSON.stringify(tenantInfo));
        return { success: true };
      } else {
        return { success: false, error: 'No active tenant found. Check phone and room code (password).' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error, please try again' };
    }
  };

  const logout = async () => {
    setTenant(null);
    await AsyncStorage.removeItem('tenantData');
  };

  return (
    <AuthContext.Provider value={{ tenant, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
