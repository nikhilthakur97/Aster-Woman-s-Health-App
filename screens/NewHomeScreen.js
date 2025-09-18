import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  Dimensions
} from 'react-native'
import { supabase } from '../lib/supabase'
import { calculateCyclePhase } from '../utils/cycleCalculations'

const { width } = Dimensions.get('window')

const NewHomeScreen = ({ navigation }) => {
  const [user, setUser] = useState(null)
  const [periods, setPeriods] = useState([])
  const [cycleData, setCycleData] = useState(null)
  const [currentDay, setCurrentDay] = useState(21)
  const [currentPhase, setCurrentPhase] = useState('Luteal Phase')
  const [showSymptomsModal, setShowSymptomsModal] = useState(false)
  const [showSymptomsFlowModal, setShowSymptomsFlowModal] = useState(false)

  // Calendar days for the week view
  const [weekDays] = useState([
    { day: 12, label: 'S' },
    { day: 13, label: 'M' },
    { day: 14, label: 'Today', active: true },
    { day: 15, label: 'W' },
    { day: 16, label: 'T' },
    { day: 17, label: 'F' },
    { day: 18, label: 'S' },
  ])

  useEffect(() => {
    getUser()
    fetchPeriods()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const fetchPeriods = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('periods')
        .select('*')
        .eq('user_id', user.id)
        .order('start_date', { ascending: false })

      if (error) {
        console.error('Error fetching periods:', error)
      } else {
        setPeriods(data || [])
        if (data && data.length > 0) {
          const latestPeriod = data[0]
          const calculatedCycleData = calculateCyclePhase(latestPeriod.start_date)
          setCycleData(calculatedCycleData)
          setCurrentDay(calculatedCycleData?.dayOfCycle || 21)
          setCurrentPhase(calculatedCycleData?.phase || 'Luteal Phase')
        }
      }
    } catch (error) {
      console.error('Error fetching periods:', error)
    }
  }

  const handleLogPeriod = () => {
    navigation.navigate('AddPeriod')
  }

  const handleSymptomsPress = () => {
    setShowSymptomsModal(true)
  }

  const CircleProgress = ({ day, phase }) => {
    const radius = 120
    const strokeWidth = 8
    const normalizedRadius = radius - strokeWidth * 2
    const circumference = normalizedRadius * 2 * Math.PI
    const strokeDasharray = `${circumference} ${circumference}`
    const progress = (day / 28) * 100
    const strokeDashoffset = circumference - (progress / 100) * circumference

    return (
      <View style={styles.circleContainer}>
        <View style={styles.circle}>
          <View style={styles.circleContent}>
            <Text style={styles.dayText}>Day {day}</Text>
            <Text style={styles.phaseText}>{phase}</Text>
            <TouchableOpacity style={styles.logButton} onPress={handleLogPeriod}>
              <Text style={styles.logButtonText}>Log your period</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Add progress circle here if needed */}
      </View>
    )
  }

  const SymptomsModal = () => (
    <Modal
      visible={showSymptomsModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowSymptomsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Symptoms</Text>
            <TouchableOpacity 
              style={styles.modalClose}
              onPress={() => setShowSymptomsModal(false)}
            >
              <Text style={styles.modalCloseText}>×</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.modalQuestion}>How are you feeling?</Text>

          <View style={styles.emotionGrid}>
            {['Happy', 'Calm', 'Frisky', 'Anxious', 'Mood Swings', 'Depressed', 'Sad', 'Energetic', 'Confused', 'Self-Critical', 'Lethargic', 'Other'].map((emotion) => (
              <TouchableOpacity key={emotion} style={styles.emotionButton}>
                <Text style={styles.emotionText}>{emotion}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.modalQuestion}>What would you rate your energy level?</Text>
          <View style={styles.sliderContainer}>
            <View style={styles.slider}>
              <View style={styles.sliderTrack} />
              <View style={styles.sliderThumb} />
            </View>
          </View>

          <Text style={styles.modalQuestion}>Personal Notes</Text>
          <View style={styles.notesInput}>
            <Text style={styles.notesPlaceholder}>Type here...</Text>
          </View>
        </View>
      </View>
    </Modal>
  )

  const SymptomsFlowModal = () => (
    <Modal
      visible={showSymptomsFlowModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowSymptomsFlowModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Symptoms</Text>
            <TouchableOpacity 
              style={styles.modalClose}
              onPress={() => setShowSymptomsFlowModal(false)}
            >
              <Text style={styles.modalCloseText}>×</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.modalQuestion}>How would you describe your flow intensity?</Text>

          <View style={styles.flowButtons}>
            {[1, 2, 3].map((level) => (
              <TouchableOpacity key={level} style={styles.flowButton}>
                <Text style={styles.flowButtonText}>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.modalQuestion}>How are you feeling?</Text>

          <View style={styles.emotionGrid}>
            {['Happy', 'Calm', 'Frisky', 'Anxious', 'Mood Swings', 'Depressed', 'Sad', 'Energetic', 'Confused', 'Self-Critical', 'Lethargic', 'Other'].map((emotion) => (
              <TouchableOpacity key={emotion} style={styles.emotionButton}>
                <Text style={styles.emotionText}>{emotion}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.modalQuestion}>What would you rate your energy level?</Text>
          <View style={styles.sliderContainer}>
            <View style={styles.slider}>
              <View style={styles.sliderTrack} />
              <View style={styles.sliderThumb} />
            </View>
          </View>

          <Text style={styles.modalQuestion}>Personal Notes</Text>
          <View style={styles.notesInput}>
            <Text style={styles.notesPlaceholder}>Type here...</Text>
          </View>
        </View>
      </View>
    </Modal>
  )

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Calendar Week View */}
        <View style={styles.calendarContainer}>
          <View style={styles.weekView}>
            {weekDays.map((item, index) => (
              <TouchableOpacity 
                key={index}
                style={[
                  styles.dayButton, 
                  item.active && styles.dayButtonActive
                ]}
              >
                <Text style={[
                  styles.dayButtonText,
                  item.active && styles.dayButtonTextActive
                ]}>
                  {item.day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Cycle Tracker Circle */}
        <CircleProgress day={currentDay} phase={currentPhase} />

        {/* Symptoms Button */}
        <View style={styles.symptomsContainer}>
          <TouchableOpacity 
            style={styles.symptomsButton}
            onPress={handleSymptomsPress}
          >
            <Text style={styles.symptomsButtonText}>Symptoms</Text>
            <Text style={styles.symptomsButtonIcon}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Empty space for scrolling */}
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Modals */}
      <SymptomsModal />
      <SymptomsFlowModal />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1E8',
  },
  scrollView: {
    flex: 1,
  },
  calendarContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  weekView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  dayButtonActive: {
    backgroundColor: '#000',
  },
  dayButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  dayButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  circleContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  circle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  circleContent: {
    alignItems: 'center',
  },
  dayText: {
    fontSize: 32,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  phaseText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  logButton: {
    backgroundColor: '#000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  logButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  symptomsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  symptomsButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  symptomsButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  symptomsButtonIcon: {
    fontSize: 24,
    fontWeight: '300',
    color: '#000',
  },
  bottomSpace: {
    height: 100,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#F5F1E8',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  modalClose: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 24,
    color: '#666',
  },
  modalQuestion: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginTop: 20,
    marginBottom: 16,
  },
  emotionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  emotionButton: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  emotionText: {
    fontSize: 14,
    color: '#666',
  },
  flowButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  flowButton: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#C8B99C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flowButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  sliderContainer: {
    marginBottom: 20,
  },
  slider: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    left: '60%',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#8B7355',
  },
  notesInput: {
    backgroundColor: '#fff',
    minHeight: 80,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  notesPlaceholder: {
    color: '#999',
    fontSize: 16,
  },
})

export default NewHomeScreen