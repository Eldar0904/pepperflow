/// <reference types="vite/client" />

import type { PepperflowAPI } from '../electron/preload'

declare global {
  interface Window {
    pepperflow: PepperflowAPI
  }
}
