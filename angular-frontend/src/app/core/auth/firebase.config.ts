import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { environment } from '../../../environments/environment';

export const app = getApps().length === 0 ? initializeApp(environment.firebase) : getApps()[0];
export const auth = getAuth(app);
