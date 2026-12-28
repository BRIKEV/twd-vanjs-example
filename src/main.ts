import van from 'vanjs-core'
import { App } from './app'
import './index.css'

const root = document.getElementById('app')
if (root) van.add(root, App())
