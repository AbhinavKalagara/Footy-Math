import { createContext, useContext, useState, useEffect } from 'react'
import {
  collection, doc, onSnapshot,
  addDoc, deleteDoc, setDoc,
  serverTimestamp, query, orderBy,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from './AuthContext'

const AppContext = createContext(null)

const DEFAULT_PROFILE = {
  name: '',
  age: '',
  position: 'Midfielder',
  club: '',
  height: '',
  weight: '',
  targetCalories: 3000,
  targetSleep: 8,
}

export function AppProvider({ children }) {
  const { user } = useAuth()

  const [profile, setProfileState] = useState(DEFAULT_PROFILE)
  const [matches, setMatches] = useState([])
  const [trainings, setTrainings] = useState([])
  const [nutrition, setNutrition] = useState([])
  const [sleep, setSleep] = useState([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setProfileState(DEFAULT_PROFILE)
      setMatches([])
      setTrainings([])
      setNutrition([])
      setSleep([])
      setDataLoading(false)
      return
    }

    const uid = user.uid
    let loaded = 0
    const markLoaded = () => { if (++loaded === 4) setDataLoading(false) }

    const makeQ = (col) =>
      query(collection(db, 'users', uid, col), orderBy('date', 'desc'))

    const makeListener = (col, setter) => {
      let first = true
      return onSnapshot(
        makeQ(col),
        (snap) => {
          setter(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
          if (first) { first = false; markLoaded() }
        },
        () => { if (first) { first = false; markLoaded() } },
      )
    }

    const profileUnsub = onSnapshot(doc(db, 'users', uid), (snap) => {
      if (snap.exists()) {
        setProfileState({ ...DEFAULT_PROFILE, ...snap.data() })
      } else {
        const initial = { ...DEFAULT_PROFILE, name: user.displayName || '' }
        setProfileState(initial)
        setDoc(doc(db, 'users', uid), initial)
      }
    })

    const unsubs = [
      profileUnsub,
      makeListener('matches', setMatches),
      makeListener('trainings', setTrainings),
      makeListener('nutrition', setNutrition),
      makeListener('sleep', setSleep),
    ]

    return () => unsubs.forEach((u) => u())
  }, [user])

  const uid = user?.uid

  const setProfile = async (updates) => {
    const data = typeof updates === 'function' ? updates(profile) : updates
    setProfileState(data)
    if (uid) await setDoc(doc(db, 'users', uid), data, { merge: true })
  }

  const addEntry = (col) => async (entry) => {
    if (!uid) return
    await addDoc(collection(db, 'users', uid, col), {
      ...entry,
      createdAt: serverTimestamp(),
    })
  }

  const deleteEntry = (col) => async (id) => {
    if (!uid) return
    await deleteDoc(doc(db, 'users', uid, col, id))
  }

  return (
    <AppContext.Provider value={{
      profile, setProfile,
      matches,
      addMatch: addEntry('matches'),
      deleteMatch: deleteEntry('matches'),
      trainings,
      addTraining: addEntry('trainings'),
      deleteTraining: deleteEntry('trainings'),
      nutrition,
      addNutrition: addEntry('nutrition'),
      deleteNutrition: deleteEntry('nutrition'),
      sleep,
      addSleep: addEntry('sleep'),
      deleteSleep: deleteEntry('sleep'),
      dataLoading,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
