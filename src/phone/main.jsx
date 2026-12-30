import { start } from '../shared/start'
import App from './App'
import { chatPart, cloudPart, matchPart, projectPart } from './parts'
import './phone.css'

start(App, 'phone', [chatPart, matchPart, projectPart, cloudPart])
