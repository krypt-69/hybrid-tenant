import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen({ navigation }) {
  const { tenant, logout } = useAuth();
  const [balance, setBalance] = useState(tenant?.balance || 0);
  const [propertyName, setPropertyName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenant?.id) return;

    const fetchPropertyName = async () => {
      if (tenant?.propertyId) {
        const propRef = doc(db, 'properties', tenant.propertyId);
        const propSnap = await getDoc(propRef);
        if (propSnap.exists()) setPropertyName(propSnap.data().name || 'Property');
      }
    };
    fetchPropertyName();

    const unsubscribe = onSnapshot(doc(db, 'tenants', tenant.id), (docSnap) => {
      if (docSnap.exists()) setBalance(docSnap.data().balance || 0);
      setLoading(false);
    }, (error) => {
      console.error('Balance listener error:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenant?.id]);

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  // Determine balance status
  const isOverpaid = balance < 0;
  const isArrears = balance > 0;
  const absoluteBalance = Math.abs(balance);
  const balanceColor = isOverpaid ? '#00FFC4' : (isArrears ? '#CC001B' : '#27ae60');
  const balanceStatusText = isOverpaid ? 'Overpaid / Credit' : (isArrears ? 'Arrears Due' : 'Fully Paid');

  return (
    <ScrollView style={styles.container}>
      {/* Green header with tenant info */}
      <View style={styles.header}>
        <Text style={styles.welcome}>Hello, {tenant?.name}!</Text>
        <Text style={styles.property}>{propertyName || 'Loading...'} • {tenant?.roomCode}</Text>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        {loading ? (
          <ActivityIndicator size="large" color="#27ae60" />
        ) : (
          <>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={[styles.balanceAmount, { color: balanceColor }]}>
              KES {absoluteBalance.toLocaleString()}
            </Text>
            <Text style={[styles.balanceStatus, { color: balanceColor }]}>
              {balanceStatusText}
            </Text>
            {isArrears && <Text style={styles.overdueHint}>❗ Please clear arrears by 1st of next month</Text>}
            {isOverpaid && <Text style={styles.creditHint}>✅ You have credit – next rent will be reduced</Text>}
          </>
        )}
      </View>

      {/* Info Row: Monthly Rent & Next Due Date */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>📅 Monthly Rent</Text>
          <Text style={styles.infoValue}>KES {tenant?.monthlyRent?.toLocaleString()}</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>📆 Next Due</Text>
          <Text style={styles.infoValue}>1st of next month</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('History')}>
            <Ionicons name="receipt-outline" size={24} color="#27ae60" />
            <Text style={styles.actionText}>Payment History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Complaints')}>
            <Ionicons name="chatbubble-outline" size={24} color="#27ae60" />
            <Text style={styles.actionText}>Submit Complaint</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#e74c3c" />
            <Text style={[styles.actionText, { color: '#e74c3c' }]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#27ae60',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  welcome: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  property: { fontSize: 14, color: '#fff', opacity: 0.9 },
  balanceCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceLabel: { fontSize: 14, color: '#7f8c8d', marginBottom: 8 },
  balanceAmount: { fontSize: 40, fontWeight: 'bold', marginBottom: 4 },
  balanceStatus: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  overdueHint: { fontSize: 12, color: '#CC001B', marginTop: 8 },
  creditHint: { fontSize: 12, color: '#00FFC4', marginTop: 8 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 20,
    gap: 12,
  },
  infoItem: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    elevation: 2,
  },
  infoLabel: { fontSize: 12, color: '#7f8c8d', marginBottom: 4 },
  infoValue: { fontSize: 16, fontWeight: '600', color: '#2c3e50' },
  actionsSection: { marginHorizontal: 16, marginTop: 24, marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#2c3e50', marginBottom: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    elevation: 2,
  },
  actionText: { fontSize: 12, marginTop: 6, color: '#2c3e50', fontWeight: '500' },
});