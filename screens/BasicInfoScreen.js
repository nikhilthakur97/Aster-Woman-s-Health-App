import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator
} from 'react-native'
import { supabase } from '../lib/supabase'

const BasicInfoScreen = ({ navigation }) => {
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [unitSystem, setUnitSystem] = useState('Metric') // 'Metric' or 'Imperial'
  const [loading, setLoading] = useState(false)

  const handleContinue = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name')
      return
    }

    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        Alert.alert('Error', 'Please sign up first')
        navigation.navigate('SignUp')
        return
      }

      // Update user profile with basic info
      const { error } = await supabase
        .from('users')
        .upsert([
          {
            id: user.id,
            email: user.email,
            name: name.trim(),
            age: age ? parseInt(age) : null,
            weight: weight ? parseFloat(weight) : null,
            height: height ? parseFloat(height) : null,
            unit_system: unitSystem.toLowerCase(),
            average_cycle_length: 28,
            average_period_length: 5
          }
        ])

      if (error) {
        console.error('Error updating profile:', error)
        Alert.alert('Error', 'Failed to save your information')
      } else {
        navigation.navigate('CycleDetails')
      }
    } catch (error) {
      console.error('Error:', error)
      Alert.alert('Error', 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Tell us about you</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>What's your name?</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>How old are you?</Text>
          <TextInput
            style={styles.input}
            placeholder="Age"
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
            maxLength={3}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Weight:</Text>
          <TextInput
            style={styles.input}
            placeholder={unitSystem === 'Metric' ? 'kg (e.g. 65.5)' : 'lbs (e.g. 144)'}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Height:</Text>
          <TextInput
            style={styles.input}
            placeholder={unitSystem === 'Metric' ? 'cm (e.g. 165)' : 'ft (e.g. 5.4)'}
            value={height}
            onChangeText={setHeight}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Unit System Toggle */}
        <View style={styles.unitToggleContainer}>
          <TouchableOpacity 
            style={[
              styles.unitToggle, 
              unitSystem === 'Metric' && styles.unitToggleActive
            ]}
            onPress={() => setUnitSystem('Metric')}
          >
            <Text style={[
              styles.unitToggleText,
              unitSystem === 'Metric' && styles.unitToggleTextActive
            ]}>
              Metric
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.unitToggle, 
              unitSystem === 'Imperial' && styles.unitToggleActive
            ]}
            onPress={() => setUnitSystem('Imperial')}
          >
            <Text style={[
              styles.unitToggleText,
              unitSystem === 'Imperial' && styles.unitToggleTextActive
            ]}>
              Imperial
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.continueButton, loading && styles.continueButtonDisabled]} 
          onPress={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueText}>Continue →</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1E8',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    fontSize: 24,
    color: '#000',
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: 40,
    paddingBottom: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#000',
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 16,
    color: '#000',
  },
  unitToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    padding: 4,
    marginBottom: 40,
  },
  unitToggle: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  unitToggleActive: {
    backgroundColor: '#000',
  },
  unitToggleText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  unitToggleTextActive: {
    color: '#fff',
  },
  continueButton: {
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
  },
  continueButtonDisabled: {
    opacity: 0.7,
  },
  continueText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})

export default BasicInfoScreen