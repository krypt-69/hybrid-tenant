import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db, complaintsCollection } from '../lib/firebase';
import { addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function ComplaintsScreen() {
  const [complaints, setComplaints] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { tenant } = useAuth();

  const fetchComplaints = async () => {
    if (!tenant?.id) return;
    try {
      const q = query(complaintsCollection, where('tenantId', '==', tenant.id));
      const snapshot = await getDocs(q);
      let complaintsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      complaintsList.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });
      setComplaints(complaintsList);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [tenant]);

  const submitComplaint = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter your complaint message');
      return;
    }
    if (message.length > 500) {
      Alert.alert('Error', 'Complaint cannot exceed 500 characters');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(complaintsCollection, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        roomCode: tenant.roomCode,
        message: message.trim(),
        status: 'open',
        createdAt: Timestamp.now(),
        landlordId: tenant.landlordId,
        propertyId: tenant.propertyId,
      });
      setMessage('');
      Alert.alert('Success', 'Complaint submitted');
      fetchComplaints();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaints();
  };

  const getStatusBadge = (status) => {
    if (status === 'open') {
      return <View style={[styles.statusBadge, styles.statusOpen]}><Text style={styles.statusText}>Open</Text></View>;
    }
    return <View style={[styles.statusBadge, styles.statusResolved]}><Text style={styles.statusText}>Resolved</Text></View>;
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const renderComplaint = ({ item }) => (
    <View style={styles.complaintCard}>
      <View style={styles.complaintHeader}>
        {getStatusBadge(item.status)}
        <Text style={styles.complaintDate}>{formatDate(item.createdAt)}</Text>
      </View>
      <Text style={styles.complaintMessage}>{item.message}</Text>
      {item.status === 'resolved' && item.resolvedAt && (
        <Text style={styles.resolvedText}>✓ Resolved on {formatDate(item.resolvedAt)}</Text>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#27ae60" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.container}>
        {/* Green header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Complaints</Text>
          <Text style={styles.headerSubtitle}>Submit and track issues</Text>
        </View>

        <FlatList
          data={complaints}
          renderItem={renderComplaint}
          keyExtractor={item => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.submitSection}>
              <Text style={styles.sectionTitle}>New Complaint</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Describe your issue here..."
                multiline
                numberOfLines={4}
                value={message}
                onChangeText={setMessage}
                maxLength={500}
              />
              <View style={styles.charCounter}>
                <Text style={styles.charCountText}>{message.length}/500</Text>
              </View>
              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={submitComplaint}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Complaint</Text>
                )}
              </TouchableOpacity>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubble-outline" size={60} color="#bdc3c7" />
              <Text style={styles.emptyText}>No complaints yet</Text>
              <Text style={styles.emptySubtext}>Your submitted complaints will appear here</Text>
            </View>
          }
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#27ae60',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  submitSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 100,
    backgroundColor: '#f9f9f9',
  },
  charCounter: {
    alignItems: 'flex-end',
    marginTop: 6,
  },
  charCountText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  submitButton: {
    backgroundColor: '#27ae60',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#95a5a6',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  complaintCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusOpen: {
    backgroundColor: '#fff3e0',
  },
  statusResolved: {
    backgroundColor: '#e8f5e9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c3e50',
  },
  complaintDate: {
    fontSize: 12,
    color: '#95a5a6',
  },
  complaintMessage: {
    fontSize: 15,
    color: '#2c3e50',
    lineHeight: 22,
  },
  resolvedText: {
    fontSize: 12,
    color: '#27ae60',
    marginTop: 10,
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#95a5a6',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bdc3c7',
    marginTop: 8,
    textAlign: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
});