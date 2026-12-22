import { Component } from "react";

// لو فشل WebGL يبقى الموقع مقروءاً مع صورة ثابتة
export default class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return <img src="/avatar-full.png" alt="" className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[55%] object-contain" />;
  }
}
