import { Component } from 'react'

// Keeps the page alive if WebGL is unavailable: render the fallback instead.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('3D scene disabled:', error?.message)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
