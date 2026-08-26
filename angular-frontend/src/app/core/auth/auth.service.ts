import { Injectable, signal, computed } from '@angular/core';
import { auth } from './firebase.config';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSignal = signal<User | null>(null);
  private loadingSignal = signal<boolean>(true);

  readonly currentUser = computed(() => this.userSignal());
  readonly isLoading = computed(() => this.loadingSignal());

  constructor() {
    onAuthStateChanged(auth, (user) => {
      this.userSignal.set(user);
      this.loadingSignal.set(false);
    });
  }

  async signUp(email: string, password: string): Promise<any> {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async signIn(email: string, password: string): Promise<any> {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(auth);
  }

  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  async signInWithGoogle(): Promise<any> {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  }

  isEmailVerified(): boolean {
    return this.userSignal()?.emailVerified ?? false;
  }

  async getToken(): Promise<string | null> {
    const user = this.userSignal();
    if (user) {
      return await user.getIdToken();
    }
    return null;
  }
}
