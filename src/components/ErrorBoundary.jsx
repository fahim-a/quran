import React from 'react';
import { clearAppStorage } from '../utils/storage';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    clearAppStorage();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-screen" role="alert">
          <div className="error-boundary-card">
            <div className="error-boundary-badge">mushaf.ca</div>
            <h1>Something went wrong</h1>
            <p>
              The reader hit an unexpected error while displaying this view. Your bookmarks and
              notes are safe in your browser.
            </p>
            {this.state.message && <pre className="error-boundary-detail">{this.state.message}</pre>}
            <div className="error-boundary-actions">
              <button type="button" className="pill-btn active" onClick={this.handleReload}>
                Reload Page
              </button>
              <button type="button" className="pill-btn" onClick={this.handleResetAndReload}>
                Reset Settings &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
