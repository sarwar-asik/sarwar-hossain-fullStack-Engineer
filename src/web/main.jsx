import { start } from '../shared/start'
import App from './App'
import { chatPart, cloudPart, matchPart, projectPart } from './parts'
import './web.css'

start(App, 'web', [chatPart, matchPart, projectPart, cloudPart])
