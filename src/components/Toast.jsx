import React, { useEffect } from 'react'

const Toast = ({ show, message, type = 'success', onClose, duration = 5000 }) => {
  useEffect(() => {
    if (show && duration > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)
      
      return () => clearTimeout(timer)
    }
  }, [show, duration, onClose])

  if (!show) return null

  const getToastConfig = (type) => {
    switch (type) {
      case 'error':
        return {
          bgColor: 'bg-red-900/90 border-red-600',
          textColor: 'text-red-100',
          icon: '❌'
        }
      case 'warning':
        return {
          bgColor: 'bg-yellow-900/90 border-yellow-600',
          textColor: 'text-yellow-100',
          icon: '⚠️'
        }
      case 'info':
        return {
          bgColor: 'bg-blue-900/90 border-blue-600',
          textColor: 'text-blue-100',
          icon: 'ℹ️'
        }
      default: // success
        return {
          bgColor: 'bg-green-900/90 border-green-600',
          textColor: 'text-green-100',
          icon: '✅'
        }
    }
  }

  const config = getToastConfig(type)

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className={`
        ${config.bgColor} ${config.textColor}
        border rounded-lg shadow-lg backdrop-blur-sm
        max-w-sm w-full p-4
        transform transition-all duration-300 ease-in-out
      `}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <span className="text-lg">{config.icon}</span>
          </div>
          <div className="ml-3 flex-1">
            <p className="text-sm font-medium">
              {message}
            </p>
          </div>
          <div className="ml-4 flex-shrink-0">
            <button
              onClick={onClose}
              className="inline-flex text-gray-400 hover:text-white transition-colors focus:outline-none"
            >
              <span className="sr-only">Close</span>
              <span className="text-lg">×</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Custom CSS animation for slide-in effect
const style = document.createElement('style')
style.textContent = `
  @keyframes slide-in-right {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  .animate-slide-in-right {
    animation: slide-in-right 0.3s ease-out forwards;
  }
`
if (!document.head.querySelector('style[data-toast-animations]')) {
  style.setAttribute('data-toast-animations', 'true')
  document.head.appendChild(style)
}

export default Toast