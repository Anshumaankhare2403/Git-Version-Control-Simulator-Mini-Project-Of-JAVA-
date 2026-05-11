import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application Render Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-[#0d1117] text-white p-6 flex-col font-sans">
          <div className="bg-[#161b22] border border-[#f85149] p-8 rounded-xl max-w-2xl w-full shadow-2xl">
            <h1 className="text-2xl font-bold text-[#f85149] mb-4 flex items-center gap-2">⚠️ UI Render Error</h1>
            <p className="text-[#c9d1d9] mb-4">The application encountered a critical rendering error and was prevented from showing a blank screen.</p>
            <div className="bg-[#0d1117] border border-[#30363d] rounded p-4 mb-6 overflow-x-auto">
              <pre className="text-[#f85149] text-xs font-mono whitespace-pre-wrap">
                {this.state.error?.toString()}
              </pre>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-[#2ea043] hover:bg-[#238636] text-white px-6 py-2 rounded-lg font-bold transition-colors w-full"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
