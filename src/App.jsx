import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Laptop from "./laptop/Laptop";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/projects" element={<Navigate to="/#projects" replace />} />
        <Route path="/Contact" element={<Navigate to="/#contact" replace />} />
        {/* مسار واحد لكل شيء حتى لا يُعاد تشغيل اللابتوب عند فتح مشروع */}
        <Route path="*" element={<Laptop />} />
      </Routes>
    </MotionConfig>
  );
}
