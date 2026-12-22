import { MotionConfig } from "framer-motion";
import Flight from "./flight/Flight";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Flight />
    </MotionConfig>
  );
}
