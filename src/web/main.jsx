import { start } from '../shared/start'
import App from './App'
import { chatPart, cloudPart, projectPart } from './parts'
import './web.css'

start(App, 'web', [chatPart, projectPart, cloudPart])
