import { Component } from "react";

// لو فشل WebGL يبقى الموقع مقروءاً مع صورة ثابتة لعلي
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
    return <img src="/flight/ali.webp" alt="" className="absolute right-[8%] top-1/2 h-[62%] -translate-y-1/2 object-contain narrow:left-1/2 narrow:right-auto narrow:top-[4%] narrow:h-[46%] narrow:-translate-x-1/2 narrow:translate-y-0" />;
  }
}
