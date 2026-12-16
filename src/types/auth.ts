export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthContextType {
  user: import('firebase/auth').User | null;
  loading: boolean;
}
