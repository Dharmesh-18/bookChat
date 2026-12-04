import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedLayout } from "@/components/layout/ProtectedLayout";
import { LoginScreen } from "@/features/auth/LoginScreen";
import { useAuth } from "@/features/auth/AuthContext";
import { GlobalLibraryPage } from "@/pages/GlobalLibraryPage";
import { MyLibraryPage } from "@/pages/MyLibraryPage";
import { BookDetailPage } from "@/pages/BookDetailPage";
import { NeuCard } from "@/components/ui-kit";
import { MyChatsPage } from "./pages/MyChatsPage";
import { ChatRoomPage } from "./pages/ChatRoomPage";
import { AdminPage } from "./pages/AdminPage";

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  if (user === undefined) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginScreen />
            </PublicOnlyRoute>
          }
        />

        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<GlobalLibraryPage />} />
          <Route path="/book/:id" element={<BookDetailPage />} />
          <Route path="/library" element={<MyLibraryPage />} />
          <Route path="/chats" element={<MyChatsPage/>} />
          <Route path="/chat/:threadId" element={<ChatRoomPage/>} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;