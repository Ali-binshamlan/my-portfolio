import { MotionConfig } from "framer-motion";
import Sim from "./sim/Sim";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Sim />
    </MotionConfig>
  );
}
