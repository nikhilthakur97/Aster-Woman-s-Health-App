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

const CycleDetailsScreen = ({ navigation }) => {
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [cycleLength, setCycleLength] = useState('28')
  const [periodLength, setPeriodLength] = useState('5')
  const [loading, setLoading] = useState(false)

  const formatDateInput = (text) => {
    // Remove all non-numeric characters
    const numbers = text.replace(/\D/g, '')
    
    // Format as DD/MM/YYYY
    if (numbers.length <= 2) {
      return numbers
    } else if (numbers.length <= 4) {
      return numbers.slice(0, 2) + '/' + numbers.slice(2)
    } else {
      return numbers.slice(0, 2) + '/' + numbers.slice(2, 4) + '/' + numbers.slice(4, 8)
    }
  }

  const handleDateChange = (text) => {
    const formatted = formatDateInput(text)
    if (formatted.length <= 10) {
      setLastPeriodDate(formatted)
    }
  }

  const validateDate = (dateString) => {
    if (!dateString) return false
    
    const parts = dateString.split('/')
    if (parts.length !== 3) return false
    
    const day = parseInt(parts[0])
    const month = parseInt(parts[1])
    const year = parseInt(parts[2])
    
    if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > 2030) {
      return false
    }
    
    return true
  }

  const convertToISODate = (dateString) => {
    const parts = dateString.split('/')
    const day = parts[0].padStart(2, '0')
    const month = parts[1].padStart(2, '0')
    const year = parts[2]
    return `${year}-${month}-${day}`
  }

  const handleContinue = async () => {
    if (lastPeriodDate && !validateDate(lastPeriodDate)) {
      Alert.alert('Error', 'Please enter a valid date (DD/MM/YYYY)')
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

      // Update user profile with cycle info
      const { error: profileError } = await supabase
        .from('users')
        .upsert([
          {
            id: user.id,
            email: user.email,
            average_cycle_length: parseInt(cycleLength) || 28,
            average_period_length: parseInt(periodLength) || 5,
          }
        ])

      if (profileError) {
        console.error('Error updating profile:', profileError)
      }

      // If last period date is provided, create a period entry
      if (lastPeriodDate && validateDate(lastPeriodDate)) {
        const isoDate = convertToISODate(lastPeriodDate)
        const { error: periodError } = await supabase
          .from('periods')
          .insert([
            {
              user_id: user.id,
              start_date: isoDate,
              flow_level: 3, // Default medium flow
            }
          ])

        if (periodError) {
          console.error('Error creating period entry:', periodError)
        }
      }

      // Navigate to home screen
      navigation.navigate('Home')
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
          <Text style={styles.label}>When was your last period?</Text>
          <Text style={styles.sublabel}>
            This is the{' '}
            <Text style={styles.boldText}>number of days between the first day of one period to the first day of the next</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/YYYY"
            value={lastPeriodDate}
            onChangeText={handleDateChange}
            keyboardType="numeric"
            maxLength={10}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>How long is your typical cycle?</Text>
          <Text style={styles.sublabel}>
            This is the{' '}
            <Text style={styles.boldText}>number of days your actual period lasts for</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 28 days"
            value={cycleLength}
            onChangeText={setCycleLength}
            keyboardType="numeric"
            maxLength={3}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>How long is your typical period?</Text>
          <Text style={styles.sublabel}>
            This is the{' '}
            <Text style={styles.boldText}>number of days your actual period lasts for</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 5 days"
            value={periodLength}
            onChangeText={setPeriodLength}
            keyboardType="numeric"
            maxLength={2}
          />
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
    marginBottom: 32,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 4,
  },
  sublabel: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    marginBottom: 12,
  },
  boldText: {
    fontWeight: '600',
    color: '#000',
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

export default CycleDetailsScreen