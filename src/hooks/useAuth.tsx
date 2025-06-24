
import { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '@/types/hospital';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Mock users for demonstration
const MOCK_USERS: User[] = [
  { id: '1', name: 'Γιάννης Παπαδόπουλος', role: 'hospital_director', title: 'Διοικητής Νοσοκομείου' },
  { id: '2', name: 'Μαρία Γεωργίου', role: 'department_director', department: 'surgical', title: 'Διευθυντής Χειρουργικού Τομέα' },
  { id: '3', name: 'Νίκος Αντωνίου', role: 'clinic_director', department: 'surgical', clinic: 'axeir', title: 'Διευθυντής Α Χειρουργικής' },
  { id: '4', name: 'Ελένη Δημητρίου', role: 'doctor', department: 'surgical', clinic: 'axeir', title: 'Ιατρός Α Χειρουργικής' },
  { id: '5', name: 'Κώστας Ιωάννου', role: 'receptionist', title: 'Γραμματέας' },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (user: User) => {
    setUser(user);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { MOCK_USERS };
