import { Component } from "react";

// لو فشل WebGL نعرض الصورة بدل المجسّم
export default class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <img src="/avatar-full.png" alt="Ali Bin Shamlan" className="w-full h-full object-contain object-bottom" />;
    }
    return this.props.children;
  }
}
