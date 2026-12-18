import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Deck from "./deck/Deck";
import ProjectPage from "./pages/ProjectPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<Deck />} />
        <Route path="/projects" element={<Navigate to="/#projects" replace />} />
        <Route path="/Contact" element={<Navigate to="/#contact" replace />} />
        <Route path="/projects/:projectId" element={<ProjectPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  );
}
