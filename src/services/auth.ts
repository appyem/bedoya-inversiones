import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";

/**
 * Registra un nuevo usuario (solo para admins internos si fuera necesario).
 */
export async function registerUser(email: string, password: string, displayName: string) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await updateProfile(user, { displayName });
    
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      displayName,
      role: "admin",
      createdAt: new Date().toISOString(),
    });

    return { success: true, user };
  } catch (error: unknown) {
    console.error("[auth] Error al registrar:", error);
    return { success: false, error: error instanceof Error ? error.message : "Error desconocido" };
  }
}

/**
 * Inicia sesión y verifica AUTOMÁTICAMENTE si es admin.
 * Retorna isAdmin=true solo si existe documento en colección 'admins'.
 */
export async function loginUser(email: string, password: string) {
  try {
    // 1. Autenticar primero
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 2. Verificar rol contra Firestore INMEDIATAMENTE después de login exitoso
    const adminDocRef = doc(db, "admins", user.uid);
    const adminSnap = await getDoc(adminDocRef);
    
    const isAdmin = adminSnap.exists();
    
    console.log(`[auth] Login exitoso para ${user.email}. Es admin: ${isAdmin}`);

    // 3. Retornar flag claro para que el componente de login redirija inmediatamente
    return { 
      success: true, 
      user, 
      isAdmin 
    };
  } catch (error: unknown) {
    console.error("[auth] Error al iniciar sesión:", error);
    return { 
      success: false, 
      error: "Credenciales incorrectas o usuario no autorizado como administrador." 
    };
  }
}

/**
 * Cierra sesión limpiamente.
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error: unknown) {
    console.error("[auth] Error al cerrar sesión:", error);
    return { success: false, error: "No se pudo cerrar sesión" };
  }
}

/**
 * Escucha cambios de estado de autenticación.
 */
export function listenToAuthState(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}