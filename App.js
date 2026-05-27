import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView,
  TextInput, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#0F0F14',
  card: '#1A1A24',
  cardBorder: '#2A2A3A',
  accent: '#FF6B35',
  blue: '#4A90E2',
  green: '#4CAF50',
  purple: '#9C6FFF',
  yellow: '#FFD93D',
  text: '#FFFFFF',
  textSub: '#8A8A9A',
  textMuted: '#4A4A5A',
};

const EXERCISES = {
  Chest:     ['Bench Press', 'Incline Press', 'Push-ups', 'Cable Fly', 'Dips'],
  Back:      ['Pull-ups', 'Barbell Row', 'Lat Pulldown', 'Cable Row', 'Deadlift'],
  Legs:      ['Squat', 'Leg Press', 'Lunges', 'Romanian Deadlift', 'Calf Raises'],
  Shoulders: ['OHP', 'Lateral Raise', 'Front Raise', 'Face Pull', 'Shrugs'],
  Arms:      ['Bicep Curl', 'Tricep Pushdown', 'Hammer Curl', 'Skull Crusher', 'Preacher Curl'],
  Core:      ['Plank', 'Crunches', 'Leg Raise', 'Russian Twist', 'Cable Crunch'],
  Cardio:    ['Running', 'Cycling', 'Jump Rope', 'Rowing', 'Stairmaster'],
};

const CATEGORY_COLORS = ['#FF6B35','#4A90E2','#9C6FFF','#4CAF50','#FF6B6B','#FFD93D','#6BCB77'];

const SAMPLE_HISTORY = [
  {
    id: '1',
    date: 'Mon, May 20',
    name: 'Chest & Triceps',
    duration: 52,
    exercises: [
      { name: 'Bench Press',      sets: [{ reps: '8', weight: '135' }, { reps: '8', weight: '145' }, { reps: '6', weight: '155' }] },
      { name: 'Incline Press',    sets: [{ reps: '10', weight: '115' }, { reps: '10', weight: '115' }] },
      { name: 'Tricep Pushdown',  sets: [{ reps: '12', weight: '50' }, { reps: '12', weight: '55' }, { reps: '10', weight: '60' }] },
    ],
  },
  {
    id: '2',
    date: 'Wed, May 22',
    name: 'Back Day',
    duration: 48,
    exercises: [
      { name: 'Pull-ups',      sets: [{ reps: '8', weight: '0' }, { reps: '7', weight: '0' }, { reps: '6', weight: '0' }] },
      { name: 'Barbell Row',   sets: [{ reps: '8', weight: '135' }, { reps: '8', weight: '145' }] },
      { name: 'Lat Pulldown',  sets: [{ reps: '12', weight: '100' }, { reps: '12', weight: '110' }] },
    ],
  },
  {
    id: '3',
    date: 'Fri, May 24',
    name: 'Leg Day',
    duration: 60,
    exercises: [
      { name: 'Squat',              sets: [{ reps: '5', weight: '185' }, { reps: '5', weight: '205' }, { reps: '5', weight: '225' }] },
      { name: 'Leg Press',          sets: [{ reps: '10', weight: '270' }, { reps: '10', weight: '310' }] },
      { name: 'Romanian Deadlift',  sets: [{ reps: '10', weight: '135' }, { reps: '10', weight: '155' }] },
    ],
  },
];

export default function App() {
  const [tab, setTab] = useState('home');
  const [workouts, setWorkouts] = useState(SAMPLE_HISTORY);

  // Active workout
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerCat, setPickerCat] = useState('Chest');

  function addExercise(name) {
    if (!startTime) setStartTime(Date.now());
    setExercises(prev => [...prev, { name, sets: [{ reps: '', weight: '' }] }]);
    setShowPicker(false);
  }

  function addSet(ei) {
    setExercises(prev => prev.map((ex, i) =>
      i === ei ? { ...ex, sets: [...ex.sets, { reps: '', weight: '' }] } : ex
    ));
  }

  function updateSet(ei, si, field, val) {
    setExercises(prev => prev.map((ex, i) =>
      i === ei ? { ...ex, sets: ex.sets.map((s, j) => j === si ? { ...s, [field]: val } : s) } : ex
    ));
  }

  function removeExercise(ei) {
    setExercises(prev => prev.filter((_, i) => i !== ei));
  }

  function finishWorkout() {
    if (exercises.length === 0) { Alert.alert('Add at least one exercise first.'); return; }
    const name = workoutName.trim() || 'My Workout';
    const duration = startTime ? Math.max(1, Math.round((Date.now() - startTime) / 60000)) : 0;
    const date = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    setWorkouts(prev => [{ id: Date.now().toString(), date, name, duration, exercises }, ...prev]);
    setExercises([]);
    setWorkoutName('');
    setStartTime(null);
    Alert.alert('Workout saved! 🎉', `${name} logged.`, [
      { text: 'See History', onPress: () => setTab('history') },
      { text: 'OK' },
    ]);
  }

  const totalSets = workouts.reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0), 0);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />

      {tab === 'home' && (
        <HomeScreen workouts={workouts} totalSets={totalSets} onTab={setTab} />
      )}
      {tab === 'log' && (
        <LogScreen
          workoutName={workoutName}
          setWorkoutName={setWorkoutName}
          exercises={exercises}
          startTime={startTime}
          onAddSet={addSet}
          onUpdateSet={updateSet}
          onRemoveExercise={removeExercise}
          onPickExercise={() => setShowPicker(true)}
          onFinish={finishWorkout}
        />
      )}
      {tab === 'history' && (
        <HistoryScreen
          workouts={workouts}
          onDelete={id => Alert.alert('Delete?', 'Remove this workout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => setWorkouts(p => p.filter(w => w.id !== id)) },
          ])}
        />
      )}

      {/* Tab Bar */}
      <View style={s.tabBar}>
        {[
          { key: 'home',    icon: '🏠', label: 'Home' },
          { key: 'log',     icon: '💪', label: 'Log' },
          { key: 'history', icon: '📊', label: 'History' },
        ].map(t => (
          <TouchableOpacity key={t.key} style={s.tabBtn} onPress={() => setTab(t.key)}>
            <Text style={s.tabIcon}>{t.icon}</Text>
            <Text style={[s.tabLabel, tab === t.key && s.tabLabelOn]}>{t.label}</Text>
            {tab === t.key && <View style={s.tabDot} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Exercise Picker Modal */}
      <Modal visible={showPicker} animationType="slide" transparent>
        <View style={s.overlay}>
          <View style={s.sheet}>
            <View style={s.sheetHandle} />
            <View style={s.sheetHeader}>
              <Text style={s.sheetTitle}>Add Exercise</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Text style={s.sheetClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
              {Object.keys(EXERCISES).map((cat, i) => (
                <TouchableOpacity
                  key={cat}
                  style={[s.catChip, pickerCat === cat && { backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }]}
                  onPress={() => setPickerCat(cat)}
                >
                  <Text style={[s.catChipText, pickerCat === cat && { color: '#fff' }]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView style={{ maxHeight: 320 }}>
              {EXERCISES[pickerCat].map(ex => (
                <TouchableOpacity key={ex} style={s.exItem} onPress={() => addExercise(ex)}>
                  <Text style={s.exItemText}>{ex}</Text>
                  <Text style={s.exItemPlus}>＋</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ── Home Screen ──────────────────────────────────────────────
function HomeScreen({ workouts, totalSets, onTab }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const recent = workouts[0];
  const weekSets = workouts.slice(0, 5).reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0), 0);

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 16 }}>
      {/* Header */}
      <View style={s.homeHead}>
        <View>
          <Text style={s.greeting}>{greeting} 👋</Text>
          <Text style={s.dateText}>{today}</Text>
        </View>
        <View style={s.badgeCircle}>
          <Text style={s.badgeNum}>{workouts.length}</Text>
          <Text style={s.badgeLbl}>sessions</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={s.statsRow}>
        <StatCard icon="🏋️" value={workouts.length} label="Workouts"   color={C.accent}  />
        <StatCard icon="⚡"  value={totalSets}      label="Total Sets" color={C.blue}    />
        <StatCard icon="🔥"  value={weekSets}       label="Week Sets"  color={C.purple}  />
      </View>

      {/* CTA */}
      <TouchableOpacity style={s.cta} onPress={() => onTab('log')} activeOpacity={0.85}>
        <View>
          <Text style={s.ctaTitle}>Start Workout</Text>
          <Text style={s.ctaSub}>Log your training session</Text>
        </View>
        <Text style={s.ctaArrow}>→</Text>
      </TouchableOpacity>

      {/* Recent workout */}
      {recent && (
        <>
          <Text style={s.secTitle}>Last Workout</Text>
          <View style={s.recentCard}>
            <View style={s.recentTop}>
              <Text style={s.recentName}>{recent.name}</Text>
              <Text style={s.recentDate}>{recent.date}</Text>
            </View>
            <View style={s.recentChips}>
              <Chip text={`⏱ ${recent.duration} min`} />
              <Chip text={`💪 ${recent.exercises.length} exercises`} />
              <Chip text={`⚡ ${recent.exercises.reduce((a, e) => a + e.sets.length, 0)} sets`} />
            </View>
          </View>
        </>
      )}

      {/* Categories */}
      <Text style={s.secTitle}>Categories</Text>
      <View style={s.muscleGrid}>
        {Object.keys(EXERCISES).map((cat, i) => (
          <View key={cat} style={[s.muscleChip, { borderColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }]}>
            <Text style={[s.muscleChipText, { color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }]}>{cat}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function StatCard({ icon, value, label, color }) {
  return (
    <View style={[s.statCard, { borderTopColor: color }]}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={[s.statVal, { color }]}>{value}</Text>
      <Text style={s.statLbl}>{label}</Text>
    </View>
  );
}

function Chip({ text }) {
  return <View style={s.chip}><Text style={s.chipText}>{text}</Text></View>;
}

// ── Log Screen ───────────────────────────────────────────────
function LogScreen({ workoutName, setWorkoutName, exercises, startTime, onAddSet, onUpdateSet, onRemoveExercise, onPickExercise, onFinish }) {
  const elapsed = startTime ? Math.max(1, Math.round((Date.now() - startTime) / 60000)) : null;

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
      <View style={s.logHead}>
        <Text style={s.logTitle}>Log Workout</Text>
        {elapsed && <Text style={s.timer}>⏱ {elapsed} min</Text>}
      </View>

      <TextInput
        style={s.nameInput}
        placeholder="Workout name (e.g. Chest Day)"
        placeholderTextColor={C.textMuted}
        value={workoutName}
        onChangeText={setWorkoutName}
      />

      {exercises.map((ex, ei) => (
        <View key={ei} style={s.exCard}>
          <View style={s.exCardHead}>
            <Text style={s.exCardName}>{ex.name}</Text>
            <TouchableOpacity onPress={() => onRemoveExercise(ei)}>
              <Text style={s.removeX}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={s.setHeadRow}>
            <Text style={[s.setHead, { width: 32 }]}>Set</Text>
            <Text style={[s.setHead, { flex: 1, textAlign: 'center' }]}>Weight (lbs)</Text>
            <Text style={[s.setHead, { flex: 1, textAlign: 'center' }]}>Reps</Text>
          </View>

          {ex.sets.map((set, si) => (
            <View key={si} style={s.setRow}>
              <View style={s.setNumBadge}><Text style={s.setNumText}>{si + 1}</Text></View>
              <TextInput
                style={s.setInput}
                placeholder="0"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                value={set.weight}
                onChangeText={v => onUpdateSet(ei, si, 'weight', v)}
              />
              <TextInput
                style={s.setInput}
                placeholder="0"
                placeholderTextColor={C.textMuted}
                keyboardType="numeric"
                value={set.reps}
                onChangeText={v => onUpdateSet(ei, si, 'reps', v)}
              />
            </View>
          ))}

          <TouchableOpacity style={s.addSetBtn} onPress={() => onAddSet(ei)}>
            <Text style={s.addSetText}>+ Add Set</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={s.addExBtn} onPress={onPickExercise}>
        <Text style={s.addExText}>+ Add Exercise</Text>
      </TouchableOpacity>

      {exercises.length > 0 && (
        <TouchableOpacity style={s.finishBtn} onPress={onFinish}>
          <Text style={s.finishText}>Finish Workout</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

// ── History Screen ───────────────────────────────────────────
function HistoryScreen({ workouts, onDelete }) {
  const [expanded, setExpanded] = useState(null);

  if (workouts.length === 0) {
    return (
      <View style={[s.screen, s.empty]}>
        <Text style={{ fontSize: 48, marginBottom: 12 }}>📋</Text>
        <Text style={s.emptyTitle}>No workouts yet</Text>
        <Text style={s.emptySub}>Log your first workout to see it here</Text>
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 20 }}>
      <Text style={s.histTitle}>Workout History</Text>
      {workouts.map(w => {
        const totalSets = w.exercises.reduce((a, e) => a + e.sets.length, 0);
        const isOpen = expanded === w.id;
        return (
          <TouchableOpacity
            key={w.id}
            style={s.histCard}
            onPress={() => setExpanded(isOpen ? null : w.id)}
            onLongPress={() => onDelete(w.id)}
            activeOpacity={0.8}
          >
            <View style={s.histCardTop}>
              <View style={{ flex: 1 }}>
                <Text style={s.histName}>{w.name}</Text>
                <Text style={s.histDate}>{w.date}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.histDur}>{w.duration} min</Text>
                <Text style={s.histArrow}>{isOpen ? '▲' : '▼'}</Text>
              </View>
            </View>

            <View style={s.histChips}>
              <Chip text={`💪 ${w.exercises.length} exercises`} />
              <Chip text={`⚡ ${totalSets} sets`} />
            </View>

            {isOpen && (
              <View style={s.detail}>
                {w.exercises.map((ex, i) => (
                  <View key={i} style={s.detailEx}>
                    <Text style={s.detailExName}>{ex.name}</Text>
                    {ex.sets.map((set, j) => (
                      <Text key={j} style={s.detailSet}>
                        Set {j + 1}:{'  '}
                        {Number(set.weight) > 0 ? `${set.weight} lbs × ` : ''}{set.reps} reps
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
      <Text style={s.hint}>Long press a workout to delete</Text>
    </ScrollView>
  );
}

// ── Styles ───────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: C.bg },
  screen: { flex: 1, paddingHorizontal: 16 },

  // Tab bar
  tabBar: {
    flexDirection: 'row',
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderTopColor: C.cardBorder,
    paddingBottom: 4,
  },
  tabBtn:      { flex: 1, alignItems: 'center', paddingVertical: 10 },
  tabIcon:     { fontSize: 20 },
  tabLabel:    { fontSize: 11, color: C.textMuted, marginTop: 2 },
  tabLabelOn:  { color: C.accent, fontWeight: '700' },
  tabDot:      { width: 4, height: 4, borderRadius: 2, backgroundColor: C.accent, marginTop: 3 },

  // Home
  homeHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, paddingBottom: 20 },
  greeting:  { fontSize: 26, fontWeight: '700', color: C.text },
  dateText:  { fontSize: 13, color: C.textSub, marginTop: 2 },
  badgeCircle: { backgroundColor: C.card, borderRadius: 36, width: 62, height: 62, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.cardBorder },
  badgeNum:  { fontSize: 20, fontWeight: '800', color: C.accent },
  badgeLbl:  { fontSize: 9, color: C.textSub },

  statsRow:  { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard:  { flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 14, alignItems: 'center', borderTopWidth: 2, borderColor: C.cardBorder },
  statIcon:  { fontSize: 20, marginBottom: 6 },
  statVal:   { fontSize: 22, fontWeight: '800' },
  statLbl:   { fontSize: 11, color: C.textSub, marginTop: 2 },

  cta: {
    backgroundColor: C.accent, borderRadius: 16, padding: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20,
  },
  ctaTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  ctaSub:   { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  ctaArrow: { fontSize: 28, color: '#fff', fontWeight: '700' },

  secTitle: { fontSize: 15, fontWeight: '700', color: C.textSub, marginBottom: 10, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.8 },

  recentCard: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: C.cardBorder },
  recentTop:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  recentName: { fontSize: 16, fontWeight: '700', color: C.text },
  recentDate: { fontSize: 12, color: C.textSub },
  recentChips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },

  chip:     { backgroundColor: '#ffffff12', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontSize: 12, color: C.textSub },

  muscleGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  muscleChip:     { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  muscleChipText: { fontSize: 13, fontWeight: '600' },

  // Log screen
  logHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 20, paddingBottom: 16 },
  logTitle: { fontSize: 26, fontWeight: '700', color: C.text },
  timer:    { fontSize: 14, color: C.accent, fontWeight: '600', backgroundColor: '#FF6B3520', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },

  nameInput: {
    backgroundColor: C.card, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: C.text, marginBottom: 16, borderWidth: 1, borderColor: C.cardBorder,
  },

  exCard:     { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.cardBorder },
  exCardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  exCardName: { fontSize: 16, fontWeight: '700', color: C.text },
  removeX:    { fontSize: 16, color: C.textMuted, paddingLeft: 8 },

  setHeadRow: { flexDirection: 'row', marginBottom: 6 },
  setHead:    { fontSize: 11, color: C.textMuted, fontWeight: '600', textTransform: 'uppercase' },

  setRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  setNumBadge:{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#ffffff12', alignItems: 'center', justifyContent: 'center' },
  setNumText: { fontSize: 12, color: C.textSub, fontWeight: '700' },
  setInput:   { flex: 1, backgroundColor: '#ffffff08', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: C.text, textAlign: 'center', borderWidth: 1, borderColor: C.cardBorder },

  addSetBtn:  { marginTop: 4, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 2 },
  addSetText: { color: C.blue, fontSize: 13, fontWeight: '600' },

  addExBtn:   { backgroundColor: C.card, borderRadius: 14, padding: 18, alignItems: 'center', borderWidth: 2, borderColor: C.cardBorder, borderStyle: 'dashed', marginBottom: 12 },
  addExText:  { color: C.textSub, fontSize: 15, fontWeight: '600' },

  finishBtn:  { backgroundColor: C.green, borderRadius: 14, padding: 18, alignItems: 'center' },
  finishText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  // History
  histTitle: { fontSize: 26, fontWeight: '700', color: C.text, paddingTop: 20, paddingBottom: 16 },
  histCard:  { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.cardBorder },
  histCardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  histName:  { fontSize: 16, fontWeight: '700', color: C.text },
  histDate:  { fontSize: 12, color: C.textSub, marginTop: 2 },
  histDur:   { fontSize: 13, color: C.accent, fontWeight: '600' },
  histArrow: { fontSize: 11, color: C.textMuted, marginTop: 4 },
  histChips: { flexDirection: 'row', gap: 8 },

  detail:       { marginTop: 14, borderTopWidth: 1, borderTopColor: C.cardBorder, paddingTop: 12 },
  detailEx:     { marginBottom: 10 },
  detailExName: { fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 4 },
  detailSet:    { fontSize: 13, color: C.textSub, marginLeft: 12, marginBottom: 2 },

  // Empty state
  empty:      { justifyContent: 'center', alignItems: 'center', paddingBottom: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 6 },
  emptySub:   { fontSize: 14, color: C.textSub },

  hint: { textAlign: 'center', color: C.textMuted, fontSize: 12, marginTop: 16 },

  // Modal
  overlay: { flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' },
  sheet:   { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 32 },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.cardBorder, borderRadius: 2, alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  sheetTitle:  { fontSize: 18, fontWeight: '700', color: C.text },
  sheetClose:  { fontSize: 18, color: C.textSub, paddingLeft: 12 },
  catScroll:   { paddingLeft: 16, marginBottom: 12 },
  catChip:     { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#ffffff10', marginRight: 8 },
  catChipText: { fontSize: 13, fontWeight: '600', color: C.textSub },
  exItem:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.cardBorder },
  exItemText:  { fontSize: 15, color: C.text },
  exItemPlus:  { fontSize: 20, color: C.accent, fontWeight: '300' },
});
