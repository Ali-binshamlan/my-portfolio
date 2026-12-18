import { useEffect } from "react";
import { useProgress } from "@react-three/drei";
import HeroScene from "../components/three/HeroScene";

// مجسّم التحميل: يقرأ تقدّم تحميل الملفات الحقيقي ويرسله للشاشة
function Reporter({ onProgress }) {
  const { progress } = useProgress();
  useEffect(() => onProgress(progress), [progress, onProgress]);
  return null;
}

export default function LoaderScene({ onProgress }) {
  return (
    <>
      <Reporter onProgress={onProgress} />
      <HeroScene />
    </>
  );
}
