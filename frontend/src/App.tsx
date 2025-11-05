import { Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "./components/MainLayout";
import { PostDetailPage } from "./pages/PostDetailPage";
import { PostListPage } from "./pages/PostListPage";

const App = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<PostListPage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
};

export default App;
