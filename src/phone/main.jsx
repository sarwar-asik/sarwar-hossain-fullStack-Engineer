import { start } from '../shared/start'
import App from './App'
import { chatPart, cloudPart, projectPart } from './parts'
import './phone.css'

start(App, 'phone', [chatPart, projectPart, cloudPart])
